import { roomApi } from './room.js';
import { avatarApi } from './avatar.js';
// BYREX server (Cloudflare Worker).
// - /api/activate, /api/check: Pro codes, each code works on at most 2 devices.
// - /api/content: the app's data.json; Pro parts (sealed in the public repo, see tools/seal.py) only for a valid Pro code.
// - /api/admin/*: code management for the owner, protected by the ADMIN_PASS secret.
// - /api/quotes: live world prices (quotes.js), cached 30 seconds.
// - /api/push/*: notifications (push.js): daily quote 09:00, new analysis, 30 minutes before big news.
// - /api/acct/*, /api/tg: accounts, sign in with Telegram (acct.js).
// - cron every 5 minutes: private gold signal forward test (signals.js), visible only on the admin page.
// Everything else is served from the static files.

import { PASS_HASH, BUILD_PRO_KEY } from './pass.gen.js';
import { tick, adminSignals, tdKey } from './signals.js';
import { liveQuotes } from './quotes.js';
import { pushTick, pushApi, pushStats, pushTo, addMessage, pushDel } from './push.js';
import { acctApi, tgHook, tgSetup, acctOf, withTok } from './acct.js';
import { chatApi, chatAdmin } from './chat.js';

const MAX_DEVICES = 2;
const enc = new TextEncoder();

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

// Iraq time (UTC+3, no daylight saving)
const iqNow = () => new Date(Date.now() + 3 * 3600e3);
const curMonth = () => { const d = iqNow(); return String(d.getUTCFullYear()).slice(2) + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const monthEnd = yymm => Date.UTC(2000 + +yymm.slice(0, 2), +yymm.slice(2), 1) - 3 * 3600e3; // first moment of next month, Iraq time

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

async function hmacKey(env) {
  let secret = await env.KV.get('sys:secret');
  if (!secret) {
    secret = b64u(crypto.getRandomValues(new Uint8Array(32)));
    await env.KV.put('sys:secret', secret);
  }
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function makeToken(env, payload) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(body));
  return body + '.' + b64u(sig);
}

async function readToken(env, token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  let ok = false;
  try { ok = await crypto.subtle.verify('HMAC', await hmacKey(env), unb64u(sig), enc.encode(body)); } catch { return null; } // broken token: treat as no token
  if (!ok) return null;
  try { return JSON.parse(new TextDecoder().decode(unb64u(body))); } catch { return null; }
}

const normCode = c => String(c || '').trim().toUpperCase().replace(/\s+/g, '');
const validDev = d => typeof d === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(d);
const getRec = async (env, code) => { const r = await env.KV.get('c:' + code); return r ? JSON.parse(r) : null; };
const putRec = (env, code, rec) => env.KV.put('c:' + code, JSON.stringify(rec));

// How long a token stays valid before the app must check again
function expiryFor(rec) {
  const soon = Date.now() + 7 * 864e5;
  if (rec.t === 'month') return Math.min(monthEnd(rec.m), soon);
  if (rec.t === 'days' && rec.until) return Math.min(rec.until, soon);
  return soon;
}

function codeProblem(rec) {
  if (!rec) return 'not_found';
  if (rec.off) return 'off';
  if (rec.t === 'month' && rec.m !== curMonth()) return rec.m < curMonth() ? 'expired' : 'not_yet';
  if (rec.t === 'days' && rec.until && Date.now() > rec.until) return 'expired';
  return '';
}

// ---------- referrals: bring a friend who buys Pro, get one month of Pro free ----------
// rd:<device> = the device's invite code (R + 5 letters); rc:<invite code> = {dev, friends:[{code,at}], months (earned), used (applied)}
// pd:<device> = the Pro code last activated on that device (to add the free month to it)
const getJ = async (env, k) => JSON.parse((await env.KV.get(k)) || 'null');
const addDays = (rec, d) => { if (rec.t !== 'days') return false; if (!rec.until) rec.days = (rec.days || 30) + d; else rec.until = Math.max(rec.until, Date.now()) + d * 864e5; return true; };

async function refApi(env, req) {
  const { dev } = await req.json().catch(() => ({}));
  if (!validDev(dev)) return json({ ok: false, err: 'bad' });
  let code = await env.KV.get('rd:' + dev);
  if (!code) {
    do { code = 'R' + randPart(); } while (await env.KV.get('rc:' + code));
    await env.KV.put('rd:' + dev, code);
    await env.KV.put('rc:' + code, JSON.stringify({ dev, at: Date.now(), friends: [], months: 0, used: 0 }));
  }
  const r = await getJ(env, 'rc:' + code) || { friends: [], months: 0, used: 0 };
  return json({ ok: true, code, friends: r.friends.length, months: r.months, pending: r.months - r.used });
}

// gives the inviter their earned free months: added to their current day code, or kept until they activate one
async function payInviter(env, rc, refCode) {
  if (rc.months <= rc.used) return;
  const pc = await env.KV.get('pd:' + rc.dev);
  const prec = pc ? await getRec(env, pc) : null;
  if (prec && !prec.off && addDays(prec, (rc.months - rc.used) * 30)) { await putRec(env, pc, prec); rc.used = rc.months; }
  await env.KV.put('rc:' + refCode, JSON.stringify(rc));
}

// a paid code (30-day or month) counts once, for the first inviter named; nobody can invite themselves
async function applyRef(env, code, rec, ref, dev) {
  ref = String(ref || '').trim().toUpperCase();
  if (rec.ref || !['days', 'month'].includes(rec.t) || !/^R[A-Z0-9]{5}$/.test(ref)) return;
  const rc = await getJ(env, 'rc:' + ref);
  if (!rc || (dev && rc.dev === dev) || (rec.devs || []).includes(rc.dev)) return;
  rec.ref = ref;
  rc.friends.push({ code, at: Date.now() });
  rc.months += 1;
  await payInviter(env, rc, ref);
}

// ---------- Pro consent: the customer agrees to the terms before paying; kept on the server, signed, shown on the admin page ----------
const TERMS_V = '1';
const TERMS = [
  'شیکاری و پێشبینییەکانمان بۆچوونی ئێمەن و هەمیشە ڕاست دەرناچن.',
  'ترەید مەترسی لەدەستدانی پارەی تێدایە. هەر بڕیارێک و هەر زەرەرێک لە ئەستۆی خۆتە.',
  'ئێمە ئامۆژگاری دارایی نادەین و بەرپرسیار نین لە هیچ زەرەرێک.',
  'پارەی بەشداربوون ناگەڕێتەوە.',
  'هەمووم خوێندەوە و ڕازیم بە مەرج و ڕێنماییەکان'
];
const agSign = async (env, rec) => { const { sig, ...r } = rec; return b64u(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(JSON.stringify(r)))); };
const getAg = async (env, id) => (/^AGR-[A-Z0-9]{8}$/.test(String(id || '')) ? JSON.parse((await env.KV.get('ag:' + id)) || 'null') : null);

async function agreeApi(env, req) {
  const { dev } = await req.json().catch(() => ({}));
  if (!validDev(dev)) return json({ ok: false, err: 'bad' });
  let id;
  do { id = 'AGR-' + randPart() + randPart().slice(0, 3); } while (await env.KV.get('ag:' + id));
  const cf = req.cf || {};
  const rec = { id, dev, at: Date.now(), v: TERMS_V, text: TERMS, country: cf.country || '', city: cf.city || '', ua: (req.headers.get('user-agent') || '').slice(0, 200) };
  rec.sig = await agSign(env, rec);
  await env.KV.put('ag:' + id, JSON.stringify(rec));
  return json({ ok: true, id, at: rec.at });
}

async function activate(env, req) {
  const { code: raw, dev, agree, ref, sess } = await req.json().catch(() => ({}));
  const code = normCode(raw);
  if (!/^BYX-(VIP|PRO|\d{4})-[A-Z0-9]{5}$/.test(code) || !validDev(dev)) return json({ ok: false, err: 'not_found' });
  const rec = await getRec(env, code);
  const bad = codeProblem(rec);
  if (bad) return json({ ok: false, err: bad });
  // accounts are required once the Telegram bot is set: a code belongs to one account
  if (env.TG_BOT_TOKEN) {
    const u = await acctOf(env, sess, dev, readToken);
    if (!u) return json({ ok: false, err: 'login' });
    if (rec.acct && rec.acct !== u.id) return json({ ok: false, err: 'acct' });
    if (!rec.acct) { rec.acct = u.id; rec.acctName = u.name; rec.acctPhone = u.phone; await putRec(env, code, rec); }
    if (!rec.owner) await env.KV.put('ua:' + u.id, code);
    // the code belongs to this account only, so a new phone of the same account takes the place of the oldest one
    rec.devs = rec.devs || [];
    if (!rec.devs.includes(dev)) while (rec.devs.length >= MAX_DEVICES) rec.devs.shift();
  }
  rec.devs = rec.devs || [];
  if (!rec.devs.includes(dev)) {
    if (rec.devs.length >= MAX_DEVICES) return json({ ok: false, err: 'used' });
    const ag = await getAg(env, agree);
    if (!ag || ag.dev !== dev) return json({ ok: false, err: 'agree' });
    rec.agree = Object.assign(rec.agree || {}, { [dev]: ag.id });
    rec.devs.push(dev);
    rec.first = rec.first || Date.now();
    // day codes (30 days) start counting when the customer first enters the code
    if (rec.t === 'days' && !rec.until) rec.until = Date.now() + (rec.days || 30) * 864e5;
    await env.KV.put('pd:' + dev, code);
    await applyRef(env, code, rec, ref, dev);
    // free months this device earned by inviting friends, waiting for a code to land on
    const mine = await env.KV.get('rd:' + dev), rc = mine ? await getJ(env, 'rc:' + mine) : null;
    if (rc && rc.months > rc.used && addDays(rec, (rc.months - rc.used) * 30)) { rc.used = rc.months; await env.KV.put('rc:' + mine, JSON.stringify(rc)); }
    await putRec(env, code, rec);
  }
  const exp = expiryFor(rec);
  return json({ ok: true, token: await makeToken(env, { c: code, d: dev, e: exp }), exp, type: rec.t, month: rec.m || null, until: rec.until || null });
}

// ---------- owner: Pro forever, without a code ----------
async function ownerPro(env, req) {
  const { sess, dev } = await req.json().catch(() => ({}));
  if (!validDev(dev)) return json({ ok: false, err: 'login' });
  const u = await acctOf(env, sess, dev, readToken);
  if (!u || !u.owner || u.id !== await env.KV.get('sys:owner')) return json({ ok: false, err: 'not_owner' });
  let code = u.ownerCode, rec = code && await getRec(env, code);
  if (!rec) {
    do { code = `BYX-VIP-${randPart()}`; } while (await env.KV.get('c:' + code));
    rec = { t: 'vip', m: null, days: null, until: null, note: 'خاوەن', owner: true, devs: [], off: false, created: Date.now(), acct: u.id, acctName: u.name, acctPhone: u.phone };
    u.ownerCode = code; await env.KV.put('u:' + u.id, JSON.stringify(u));
  }
  rec.off = false;
  if (!rec.devs.includes(dev)) rec.devs = [dev];
  await putRec(env, code, rec);
  const exp = expiryFor(rec);
  return json({ ok: true, token: await makeToken(env, { c: code, d: dev, e: exp }), exp, type: rec.t });
}

// ---------- free 3-day trial: once per account, phone and device ----------
const TRIAL_DAYS = 3;
async function trialApi(env, req) {
  const { sess, dev, agree, peek } = await req.json().catch(() => ({}));
  if (!env.TG_BOT_TOKEN) return json({ ok: false, err: 'not_ready' });
  if (!validDev(dev)) return json({ ok: false, err: 'login' });
  const u = await acctOf(env, sess, dev, readToken);
  if (!u) return json({ ok: false, err: 'login' });
  if (u.trial || await env.KV.get('tr:' + u.phone) || await env.KV.get('trd:' + dev)) return json({ ok: false, err: 'trial_used' });
  if (await env.KV.get('pd:' + dev)) return json({ ok: false, err: 'trial_used' }); // this phone had Pro before
  if (peek) return json({ ok: true, can: true }); // only asking whether the free days are still there
  const ag = await getAg(env, agree);
  if (!ag || ag.dev !== dev) return json({ ok: false, err: 'agree' });
  let code;
  do { code = `BYX-PRO-${randPart()}`; } while (await env.KV.get('c:' + code));
  const now = Date.now();
  const rec = { t: 'days', m: null, days: TRIAL_DAYS, until: now + TRIAL_DAYS * 864e5, note: 'تاقیکردنەوە ' + u.name, trial: true, devs: [dev], agree: { [dev]: ag.id }, first: now, off: false, created: now, acct: u.id, acctName: u.name, acctPhone: u.phone };
  await putRec(env, code, rec);
  u.trial = code;
  await Promise.all([env.KV.put('u:' + u.id, JSON.stringify(u)), env.KV.put('tr:' + u.phone, code), env.KV.put('trd:' + dev, code), env.KV.put('pd:' + dev, code), env.KV.put('ua:' + u.id, code)]);
  const exp = expiryFor(rec);
  return json({ ok: true, token: await makeToken(env, { c: code, d: dev, e: exp }), exp, type: rec.t, until: rec.until });
}

// ---------- Pro follows the account: signing in on a new phone, or after the app was deleted, brings the account's code back ----------
// ua:<account id> = the account's latest Pro code ('-' once we looked and found none)
async function restorePro(env, req) {
  const { sess, dev } = await req.json().catch(() => ({}));
  if (!env.TG_BOT_TOKEN || !validDev(dev)) return json({ ok: false, err: 'login' });
  const u = await acctOf(env, sess, dev, readToken);
  if (!u) return json({ ok: false, err: 'login' });
  let code = await env.KV.get('ua:' + u.id);
  if (!code) { // codes from before this index: look through them once for this account
    let cur, best = null;
    do {
      const l = await env.KV.list({ prefix: 'c:', cursor: cur });
      for (const k of l.keys) { const r = await getRec(env, k.name.slice(2)); if (r && r.acct === u.id && !r.owner && (!best || (r.first || r.created || 0) > (best.r.first || best.r.created || 0))) best = { c: k.name.slice(2), r }; }
      cur = l.list_complete ? null : l.cursor;
    } while (cur);
    code = best ? best.c : '-';
    await env.KV.put('ua:' + u.id, code);
  }
  if (code === '-') return json({ ok: false, err: 'none' });
  const rec = await getRec(env, code);
  if (!rec || rec.acct !== u.id) return json({ ok: false, err: 'none' });
  const bad = codeProblem(rec);
  if (bad) return json({ ok: false, err: bad });
  rec.devs = rec.devs || [];
  if (!rec.devs.includes(dev)) {
    rec.devs.push(dev);
    while (rec.devs.length > MAX_DEVICES) rec.devs.shift();
    // the account already agreed to the terms when the code was first used: keep that proof for the new phone too
    const ag0 = Object.values(rec.agree || {})[0];
    if (ag0) rec.agree = Object.assign(rec.agree || {}, { [dev]: ag0 });
    await env.KV.put('pd:' + dev, code);
    await putRec(env, code, rec);
  }
  const exp = expiryFor(rec);
  return json({ ok: true, token: await makeToken(env, { c: code, d: dev, e: exp }), exp, type: rec.t, month: rec.m || null, until: rec.until || null });
}

async function check(env, req) {
  const { token, dev } = await req.json().catch(() => ({}));
  const p = await readToken(env, token);
  if (!p || p.d !== dev) return json({ ok: false, err: 'bad_token' });
  const rec = await getRec(env, p.c);
  const bad = codeProblem(rec);
  if (bad) return json({ ok: false, err: bad });
  if (!(rec.devs || []).includes(dev)) return json({ ok: false, err: 'reset' });
  const exp = expiryFor(rec);
  return json({ ok: true, token: await makeToken(env, { c: p.c, d: dev, e: exp }), exp, type: rec.t, month: rec.m || null, until: rec.until || null });
}

// ---------- content (Pro parts only for Pro users) ----------
const RAWC = 'https://raw.githubusercontent.com/byrex-legacy/Byrex-app/content/';
const A_PRO = ['levels', 'zones', 'trade', 'res', 'sup', 'path', 'body', 'main', 'invalid', 'target_note', 'src', 'img', ...['body', 'main', 'invalid', 'target_note'].flatMap(k => [k + '_ar', k + '_en'])];

async function unseal(d) {
  if (!d.sealed) return d;
  const s = d.sealed; delete d.sealed;
  if (!BUILD_PRO_KEY) { d.locked_all = true; return d; }
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(BUILD_PRO_KEY), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
  const box = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(atob(s.iv), c => c.charCodeAt(0)) }, key, Uint8Array.from(atob(s.ct), c => c.charCodeAt(0)))));
  for (const a of d.analyses || []) Object.assign(a, (box.a || {})[a.id] || {});
  for (const a of d.markets || []) Object.assign(a, (box.m || {})[a.id] || {});
  for (const n of d.news || []) Object.assign(n, (box.n || {})[n.id] || {});
  return d;
}

// ---------- trade watcher: every 5 minutes, follows each open trade plan and sends a notification
// the moment the entry opens, each target is reached, or the stop is hit (one message per event) ----------
const TRY = { XAUUSD: 'GC=F', DXY: 'DX-Y.NYB',
  EURUSD: 'EURUSD=X', GBPUSD: 'GBPUSD=X', USDJPY: 'JPY=X', USDCHF: 'CHF=X', EURCHF: 'EURCHF=X', CADCHF: 'CADCHF=X', AUDUSD: 'AUDUSD=X' };
const TRN = { XAUUSD: ['زێڕ', 'الذهب', 'Gold'], XAGUSD: ['زیو', 'الفضة', 'Silver'], NAS100: ['نازداک', 'ناسداك', 'Nasdaq'], US30: ['داو جۆنز', 'داو جونز', 'Dow Jones'],
  SPX500: ['S&P 500', 'S&P 500', 'S&P 500'], BTCUSD: ['بیتکۆین', 'بيتكوين', 'Bitcoin'], ETHUSD: ['ئیسیریۆم', 'إيثريوم', 'Ethereum'], DXY: ['دۆلار (DXY)', 'الدولار (DXY)', 'Dollar (DXY)'], USOIL: ['نەوت', 'النفط', 'Oil'] };
const trn = s => TRN[s] || [s.slice(0, 3) + '/' + s.slice(3), s.slice(0, 3) + '/' + s.slice(3), s.slice(0, 3) + '/' + s.slice(3)];
const TRPIP = s => ({ XAUUSD: .1, XAGUSD: .01, DXY: .01, USOIL: .01, NAS100: 1, US30: 1, SPX500: 1, BTCUSD: 1, ETHUSD: 1 })[s] || (/JPY$/.test(s) ? .01 : .0001);
const UAH = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };

// real spot hourly candles of gold/silver from the "data" branch (Dukascopy), newest last
async function spotH(sym) {
  const r = await fetch(`https://raw.githubusercontent.com/byrex-legacy/Byrex-app/data/candles/${sym}_H.json?v=${Math.floor(Date.now() / 6e4)}`, { cf: { cacheTtl: 0 } });
  return ((await r.json()).d || []).map(k => ({ T: Date.parse(k.t), o: k.o, h: k.h, l: k.l, c: k.c, full: /T\d\d:00Z$/.test(k.t) }));
}

async function bars5(sym) {
  const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(TRY[sym])}?range=2d&interval=5m`, { headers: UAH, signal: AbortSignal.timeout(6000) });
  const res = (await r.json()).chart.result[0], q = res.indicators.quote[0];
  let K = (res.timestamp || []).map((t, i) => ({ t: t * 1000, h: q.high[i], l: q.low[i], c: q.close[i] })).filter(k => k.h != null && k.l != null);
  if (sym === 'XAUUSD' || sym === 'XAGUSD') {
    // Yahoo has futures (about $30 off spot). The gap is measured against OUR spot candles at the end of the
    // newest full hour, not against a live spot site (a stale live price faked a stop on 15/12).
    const S = (await spotH(sym)).filter(k => k.full);
    const last = S[S.length - 1], end = last && last.T + 36e5;
    const f = last && K.filter(k => k.t < end && k.t >= end - 36e5).pop();
    if (!f) throw new Error('no spot');
    const b = f.c - last.c;
    if (!(Math.abs(b) < 0.03 * last.c)) throw new Error('bad gap');
    K = K.map(k => ({ t: k.t, h: k.h - b, l: k.l - b, c: k.c - b }));
    K.spot = S;
  }
  return K;
}

// trades whose tracking restarts from the beginning (a wrong stop from unshifted futures on 15/12)
const TRRESET = { 'xau-h6-20261214-19118': ':3' };

async function tradeTick(env, now = Date.now()) {
  if (!BUILD_PRO_KEY) return;
  let d;
  try { d = await unseal(JSON.parse(await (await fetch(RAWC + 'data.json?v=' + Math.floor(now / 6e4), { cf: { cacheTtl: 0 } })).text())); } catch (e) { return; }
  const open = [...(d.analyses || []), ...(d.markets || [])].filter(a => a.trade && !a.outcome && TRY[a.sym] && now - Date.parse(a.trade.at) < 7 * 864e5);
  const bars = {};
  for (const a of open) {
    const t = a.trade, rs = TRRESET[a.id] || '', k = 'tr:' + a.id + rs, buy = t.dir === 'buy', P = TRPIP(a.sym), tps = t.tps || [80, 150, 300], nm = trn(a.sym);
    const raw = await env.KV.get(k);
    const st = JSON.parse(raw || 'null') || { live: !t.pend, best: 0, done: 0, ts: Date.parse(t.at) };
    // save only when the trade's state changed (or every 6 hours to keep our place): saves hundreds of storage writes a day
    const sig = o => JSON.stringify({ ...o, ts: 0 }), sig0 = sig(st), ts0 = st.ts;
    if (st.done) continue;
    try { bars[a.sym] = bars[a.sym] || await bars5(a.sym); } catch (e) { continue; }
    const say = (ev, ku, ar, en) => addMessage(env, { id: `tr-${a.id}${rs}-${ev}`, kind: 'trade', title: ku[0], body: ku[1], url: '#analysis', i18n: { ar: { title: ar[0], body: ar[1] }, en: { title: en[0], body: en[1] } } });
    const side = buy ? ['کڕین', 'شراء', 'buy'] : ['فرۆشتن', 'بيع', 'sell'];
    for (const b of bars[a.sym]) {
      if (b.t < st.ts) continue;
      st.ts = b.t + 1;
      // candles from before the analysis went into the app: nobody could take the trade yet. If it ended there, it is
      // not a trade: no message, no result, the app shows the analysis without a plan
      const early = t.pub && b.t < Date.parse(t.pub), late = () => { st.done = 1; st.late = 1; st.res = { o: 'late', p: 0, n: 0, at: new Date(b.t).toISOString() }; };
      if (!st.live) {
        if (b.l <= t.entry && t.entry <= b.h) { st.live = 1; if (!early) await say('in', [`${nm[0]}: مامەڵەی ${side[0]} کرایەوە`, 'نرخ گەیشتە ئینتری. ستۆپ و ئامانجەکان لە بەشی شیکاریدان'], [`${nm[1]}: فُتحت صفقة ال${side[1]}`, 'وصل السعر إلى نقطة الدخول. الوقف والأهداف في قسم التحليلات'], [`${nm[2]}: the ${side[2]} trade is open`, 'Price reached the entry. Stop and targets are in Analyses']); }
        else continue;
      }
      const stop = st.best ? t.entry : t.sl;
      if (buy ? b.l <= stop : b.h >= stop) {
        const S = bars[a.sym].spot;
        if (S) {
          // gold/silver: the real spot candles must show the stop too. They come 1-2 h late, so wait up to 4 h,
          // then treat the touch as a futures-only spike and go on.
          const sk = S.filter(k => k.T + 36e5 > b.t - 36e5);
          const seen = sk.some(k => buy ? k.l <= stop : k.h >= stop);
          if (!seen) {
            st.hold = st.hold || now;
            if (now - st.hold < 4 * 36e5) { st.ts = b.t; break; }
            st.hold = 0; continue;
          }
          st.hold = 0;
        }
        if (early) { late(); break; }
        st.done = 1;
        st.res = st.best ? { o: 'hit', p: tps[st.best - 1], n: st.best, at: new Date(b.t).toISOString() } : { o: 'miss', p: -Math.round(Math.abs(t.entry - t.sl) / P), n: 0, at: new Date(b.t).toISOString() };
        if (st.best) await say('be', [`${nm[0]}: گەڕایەوە سەر ئینتری`, `مامەڵەکە بێ زەرەر داخرا. ئامانجی ${st.best} گیرابوو (+${tps[st.best - 1]} پیپ)`], [`${nm[1]}: عاد إلى نقطة الدخول`, `أُغلقت الصفقة بلا خسارة بعد الوصول إلى الهدف ${st.best} (+${tps[st.best - 1]} نقطة)`], [`${nm[2]}: back to the entry`, `The trade closed with no loss after target ${st.best} (+${tps[st.best - 1]} pips)`]);
        else { const sp = Math.round(Math.abs(t.entry - t.sl) / P); await say('sl', [`${nm[0]}: ستۆپی گرت`, `ئەمجارە بە زەرەر داخرا (-${sp} پیپ)`], [`${nm[1]}: ضرب وقف الخسارة`, `أُغلقت هذه المرة بخسارة (-${sp} نقطة)`], [`${nm[2]}: stop hit`, `This one closed at a loss (-${sp} pips)`]); }
        break;
      }
      for (let i = st.best; i < 3; i++) {
        if (buy ? b.h >= t.tp[i] : b.l <= t.tp[i]) {
          if (early) { late(); break; }
          st.best = i + 1;
          await say('tp' + (i + 1), [`${nm[0]}: گەیشتە ئامانجی ${i + 1} ✅`, `+${tps[i]} پیپ قازانج.${i === 0 ? ' ستۆپ دەبەینە سەر ئینتری' : ''}`], [`${nm[1]}: وصل إلى الهدف ${i + 1} ✅`, `ربح +${tps[i]} نقطة.${i === 0 ? ' ننقل الوقف إلى نقطة الدخول' : ''}`], [`${nm[2]}: target ${i + 1} reached ✅`, `+${tps[i]} pips.${i === 0 ? ' We move the stop to the entry' : ''}`]);
        }
      }
      if (st.late) break;
      if (st.best === 3) { st.done = 1; st.res = { o: 'hit', p: tps[2], n: 3, at: new Date(b.t).toISOString() }; break; }
    }
    if (!raw || sig(st) !== sig0 || st.ts - ts0 > 6 * 36e5) await env.KV.put(k, JSON.stringify(st), { expirationTtl: 14 * 864e5 });
    // the one result the app shows: the same check that sent the notifications (5-minute candles)
    if (st.res && !(await env.KV.get('trres:' + a.id))) {
      await env.KV.put('trres:' + a.id, JSON.stringify(st.res));
      const L = JSON.parse(await env.KV.get('trres:list') || '{}'); L[a.id] = st.res;
      const ks = Object.keys(L); if (ks.length > 300) for (const x of ks.slice(0, ks.length - 300)) delete L[x];
      await env.KV.put('trres:list', JSON.stringify(L));
    }
  }
}

// ---------- chart candles: the history from the "data" branch (gold and silver are real spot there) plus the newest
// candles straight from Yahoo, so charts are never hours behind when the GitHub job runs late. Cached 60 seconds. ----------
async function candlesApi(url, ctx) {
  const sym = (url.searchParams.get('s') || '').toUpperCase(), hr = url.searchParams.get('h') === '1';
  if (!TRY[sym]) return json({ ok: false, err: 'sym' }, 400);
  const ck = new Request(`https://byrex.cache/k/${sym}/${hr ? 'h' : 'd'}`), cache = caches.default;
  const hit = await cache.match(ck);
  if (hit) return hit;
  const raw = await fetch(`https://raw.githubusercontent.com/byrex-legacy/Byrex-app/data/candles/${sym}${hr ? '_H' : ''}.json?v=${Math.floor(Date.now() / 6e4)}`);
  let d = raw.ok ? ((await raw.json()).d || []) : [];
  try {
    const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(TRY[sym])}?range=${hr ? '5d' : '1mo'}&interval=${hr ? '60m' : '1d'}`, { headers: UAH, signal: AbortSignal.timeout(6000) });
    const res = (await r.json()).chart.result[0], q = res.indicators.quote[0];
    let Y = (res.timestamp || []).map((t, i) => ({ t: t * 1000, o: q.open[i], h: q.high[i], l: q.low[i], c: q.close[i] })).filter(k => k.o != null && k.c != null);
    if ((sym === 'XAUUSD' || sym === 'XAGUSD') && Y.length) {
      // Yahoo has metal futures: move them onto the real spot price (live spot now)
      const j = await (await fetch('https://api.gold-api.com/price/' + sym.slice(0, 3), { headers: UAH, signal: AbortSignal.timeout(4000) })).json();
      const b = Y[Y.length - 1].c - +j.price;
      Y = +j.price > 0 && Math.abs(b) < 0.05 * j.price ? Y.map(k => ({ t: k.t, o: k.o - b, h: k.h - b, l: k.l - b, c: k.c - b })) : [];
    }
    const key = t => { const x = new Date(t).toISOString(); return hr ? x.slice(0, 13) + ':00Z' : x.slice(0, 10); };
    const r5 = v => +(+v).toFixed(5);
    if (Y.length) {
      // keep the branch history up to its last FULL candle, then the newer candles from Yahoo
      const full = d.filter(k => hr ? /T\d\d:00Z$/.test(k.t) : true);
      const lastKey = full.length ? full[full.length - 1].t : '';
      const keep = full.slice(0, -1), cut = lastKey;
      const add = Y.map(k => ({ t: key(k.t), o: r5(k.o), h: r5(k.h), l: r5(k.l), c: r5(k.c) })).filter(k => !cut || k.t >= cut);
      if (add.length) d = [...keep.filter(k => k.t < add[0].t), ...add];
    }
  } catch (e) {}
  const out = new Response(JSON.stringify({ d: d.slice(hr ? -720 : -400) }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' } });
  ctx.waitUntil(cache.put(ck, out.clone()));
  return out;
}

async function isPro(env, req) {
  const p = await readToken(env, req.headers.get('x-pro'));
  const dev = req.headers.get('x-dev');
  if (!p || p.d !== dev || !(p.e > Date.now())) return false;
  const rec = await getRec(env, p.c);
  return !codeProblem(rec) && (rec.devs || []).includes(dev);
}

async function content(env, req, ctx) {
  // per-isolate memory first (the Cache API does nothing on workers.dev), then the edge cache, then GitHub
  let txt = MEMC.t > Date.now() - 6e4 ? MEMC.s : null;
  if (!txt) {
    const cache = caches.default, ck = new Request('https://byrex.cache/content/data.json');
    const hit = await cache.match(ck);
    if (hit) txt = await hit.text();
    else {
      const r = await fetch(RAWC + 'data.json?v=' + Math.floor(Date.now() / 6e4));
      if (!r.ok) return MEMC.s ? content2(env, req, MEMC.s) : json({ ok: false, err: 'source' }, 502);
      txt = await r.text();
      ctx.waitUntil(cache.put(ck, new Response(txt, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } })));
    }
    MEMC.s = txt; MEMC.t = Date.now();
  }
  return content2(env, req, txt);
}
const MEMC = { s: null, t: 0 };

async function content2(env, req, txt) {
  let d = await unseal(JSON.parse(txt));
  const pro = !d.locked_all && await isPro(env, req), now = Date.now();
  for (const a of d.archive || []) delete a.src; // finished analyses are public in full
  for (const a of [...(d.analyses || []), ...(d.markets || [])]) {
    delete a.src; // internal
    const active = !a.outcome && now - Date.parse(a.created_at) < 7 * 864e5;
    if (!pro && (active || d.locked_all)) {
      // tell the locked card which parts exist (target, entry zone, stop), without their numbers
      const L = a.levels || [];
      if (a.levels || a.trade) a.has = { tg: !!a.trade || (a.path || []).length > 1, buy: !!a.trade || L.some(x => !x.inv && /کڕین|فرۆشتن/.test(x.l || '')), stp: !!a.trade || L.some(x => x.inv), lv: L.length > 0, tr: !!a.trade };
      for (const k of A_PRO) delete a[k]; a.locked = true;
    }
  }
  for (const n of d.news || []) {
    if (!pro && (n.pred || n.has_pred) && (Date.parse(n.at) > now || d.locked_all)) { delete n.pred_note; delete n.pred_note_ar; delete n.pred_note_en; n.pred = 'locked'; }
    delete n.has_pred;
  }
  delete d.locked_all;
  return json({ ...d, pro, k: !!BUILD_PRO_KEY }); // k: the server has the key that opens the sealed Pro parts
}

// ---------- admin ----------
const fails = new Map(); // per-isolate brute force brake

const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');

async function isAdmin(env, req) {
  const ip = req.headers.get('cf-connecting-ip') || '?';
  const f = fails.get(ip) || { n: 0, t: 0 };
  if (f.n >= 8 && Date.now() - f.t < 15 * 60e3) return 'locked';
  // the owner's own account (signed in on this phone) also opens the admin page
  const os = req.headers.get('x-sess'), od = req.headers.get('x-dev');
  if (os && od) { const u = await acctOf(env, os, od, readToken); if (u && u.owner && u.id === await env.KV.get('sys:owner')) return 'yes'; }
  const pass = req.headers.get('x-admin') || '';
  // password from the runtime secret, or from the build secret (stored only as a hash)
  const ok = pass.length >= 8 && ((env.ADMIN_PASS && pass === env.ADMIN_PASS) || (PASS_HASH && (await sha256(pass)) === PASS_HASH));
  if (!ok) { fails.set(ip, { n: f.n + 1, t: Date.now() }); return 'no'; }
  fails.delete(ip);
  return 'yes';
}

const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randPart = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => ALPH[b % ALPH.length]).join('');


// ---------- Pro by payment screenshot: the buyer sends it from the app, the owner approves with one tap ----------
const PR_DAYS = 30;
async function payReq(env, req, sub) {
  const b = await req.json().catch(() => ({}));
  if (!validDev(b.dev)) return json({ ok: false, err: 'login' });
  const u = await acctOf(env, b.sess, b.dev, readToken);
  if (!u) return json({ ok: false, err: 'login' });
  const cur = await env.KV.get('pru:' + u.id), pr = cur ? JSON.parse(await env.KV.get('pr:' + cur) || 'null') : null;
  if (sub === 'status') {
    if (!pr) return json({ ok: true, st: 'none' });
    if (pr.st === 'ok' && pr.code) {
      const rec = await getRec(env, pr.code);
      if (!rec || codeProblem(rec)) return json({ ok: true, st: 'none' });
      if (!(rec.devs || []).includes(b.dev)) return json({ ok: true, st: 'ok_other' });
      const exp = expiryFor(rec);
      return json({ ok: true, st: 'ok', token: await makeToken(env, { c: pr.code, d: b.dev, e: exp }), exp, until: rec.until || null });
    }
    return json({ ok: true, st: pr.st, why: pr.why || '' });
  }
  if (sub !== 'send') return json({ ok: false, err: 'unknown' }, 404);
  const img = String(b.img || '');
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 900000) return json({ ok: false, err: 'img' });
  if (pr && pr.st === 'wait') return json({ ok: false, err: 'pending' });
  const ag = await getAg(env, b.agree);
  if (!ag || ag.dev !== b.dev) return json({ ok: false, err: 'agree' });
  const day = new Date().toISOString().slice(0, 10), ck = 'prc:' + u.id + ':' + day, n = +(await env.KV.get(ck) || 0);
  if (n >= 3) return json({ ok: false, err: 'limit' });
  const id = 'P' + Date.now().toString(36) + randPart().slice(0, 4);
  const rec = { id, uid: u.id, name: u.name, user: u.user || '', phone: u.phone, method: ['FIB', 'Qi Card'].includes(b.method) ? b.method : 'FIB', img, at: Date.now(), st: 'wait', dev: b.dev, agree: ag.id, lang: ['ar', 'en'].includes(b.lang) ? b.lang : 'ku' };
  const list = JSON.parse(await env.KV.get('prl') || '[]'); list.unshift(id);
  await Promise.all([env.KV.put('pr:' + id, JSON.stringify(rec), { expirationTtl: 60 * 864e2 }), env.KV.put('pru:' + u.id, id, { expirationTtl: 60 * 864e2 }), env.KV.put('prl', JSON.stringify(list.slice(0, 200))), env.KV.put(ck, String(n + 1), { expirationTtl: 2 * 864e2 })]);
  const oid = await env.KV.get('sys:owner'), o = oid && JSON.parse(await env.KV.get('u:' + oid) || 'null');
  if (o && o.dev) await pushTo(env, o.dev, { id: 'pay-' + id, kind: 'support', title: 'داواکاری پڕۆی نوێ', body: u.name + ' · ' + rec.method, url: 'admin#pay' }).catch(() => {});
  return json({ ok: true, st: 'wait' });
}
async function payAdmin(env, path, b) {
  if (path === 'payreqs') {
    const ids = JSON.parse(await env.KV.get('prl') || '[]').slice(0, 60);
    const all = (await Promise.all(ids.map(i => env.KV.get('pr:' + i)))).map(x => x && JSON.parse(x)).filter(Boolean);
    return json({ ok: true, list: all.map(r => ({ ...r, img: r.st === 'wait' ? r.img : '' })) });
  }
  const pr = b.id && JSON.parse(await env.KV.get('pr:' + b.id) || 'null');
  if (!pr) return json({ ok: false, err: 'not_found' });
  if (pr.st !== 'wait') return json({ ok: false, err: 'done' });
  const msg = { ku: ['پڕۆکەت چالاک کرا ✓', 'ئەپەکە بکەرەوە و سوود لە پڕۆ وەربگرە'], ar: ['تم تفعيل برو ✓', 'افتح التطبيق واستفد من برو'], en: ['Your Pro is active ✓', 'Open the app and enjoy Pro'] };
  const no = { ku: ['داواکاری پڕۆکەت قبووڵ نەکرا', 'تکایە لە ئەپەکە سەیری هۆکارەکەی بکە'], ar: ['لم يُقبل طلب برو', 'افتح التطبيق لمعرفة السبب'], en: ['Your Pro request was not accepted', 'Open the app to see why'] };
  if (path === 'payok') {
    const days = Math.max(1, Math.min(366, +b.days || PR_DAYS)), now = Date.now();
    let code; do { code = `BYX-PRO-${randPart()}`; } while (await env.KV.get('c:' + code));
    const rec = { t: 'days', m: null, days, until: now + days * 864e5, note: 'پارەدان ' + pr.method + ' · ' + pr.name, devs: [pr.dev], agree: { [pr.dev]: pr.agree }, first: now, off: false, created: now, acct: pr.uid, acctName: pr.name, acctPhone: pr.phone, paid: pr.method };
    await putRec(env, code, rec);
    pr.st = 'ok'; pr.code = code; pr.days = days; pr.done = now; pr.img = '';
    await Promise.all([env.KV.put('pr:' + pr.id, JSON.stringify(pr), { expirationTtl: 400 * 864e2 }), env.KV.put('pd:' + pr.dev, code)]);
    const m = msg[pr.lang] || msg.ku; await pushTo(env, pr.dev, { id: 'payok-' + pr.id, kind: 'support', title: m[0], body: m[1], url: '#pro' }).catch(() => {});
    return json({ ok: true, code });
  }
  if (path === 'payno') {
    pr.st = 'no'; pr.why = String(b.why || '').slice(0, 200); pr.done = Date.now(); pr.img = '';
    await env.KV.put('pr:' + pr.id, JSON.stringify(pr), { expirationTtl: 60 * 864e2 });
    const m = no[pr.lang] || no.ku; await pushTo(env, pr.dev, { id: 'payno-' + pr.id, kind: 'support', title: m[0], body: m[1], url: '#pro' }).catch(() => {});
    return json({ ok: true });
  }
  return json({ ok: false, err: 'unknown' }, 404);
}

async function admin(env, req, path) {
  const a = await isAdmin(env, req);
  if (a === 'locked') return json({ ok: false, err: 'locked' }, 429);
  if (a !== 'yes') return json({ ok: false, err: 'auth' }, 401);
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

  if (path === 'login') return json({ ok: true, month: curMonth() });

  if (path === 'pushdel') return json(await pushDel(env, String(body.id || '')));

  if (path === 'tgsetup') return await tgSetup(env, new URL(req.url).origin, body.token);

  if (['chats', 'chat', 'chatreply', 'chatdone', 'aikey'].includes(path)) return await chatAdmin(env, path, body);

  if (['payreqs', 'payok', 'payno'].includes(path)) return await payAdmin(env, path, path === 'payreqs' ? {} : body);
  if (path === 'owner') {
    // marks the account signed in on this phone as the owner (admin page opened in the same browser as the app)
    const u = await acctOf(env, body.sess, body.dev, readToken);
    if (!u) return json({ ok: false, err: 'login' });
    const old = await env.KV.get('sys:owner');
    if (old && old !== u.id) { const ou = JSON.parse(await env.KV.get('u:' + old) || 'null'); if (ou) { delete ou.owner; await env.KV.put('u:' + old, JSON.stringify(ou)); } }
    u.owner = true;
    await Promise.all([env.KV.put('u:' + u.id, JSON.stringify(u)), env.KV.put('sys:owner', u.id)]);
    return json({ ok: true, name: u.name });
  }

  if (path === 'signals') return json({ ok: true, ...(await adminSignals(env)), push: await pushStats(env), proKey: !!BUILD_PRO_KEY });

  if (path === 'signals-test') {
    // checks the Twelve Data key with one small request
    if (!tdKey(env)) return json({ ok: false, err: 'no_key' });
    const r = await fetch('https://api.twelvedata.com/time_series?symbol=XAU/USD&interval=5min&outputsize=1&timezone=UTC&apikey=' + encodeURIComponent(tdKey(env)));
    const j = await r.json().catch(() => ({}));
    if (j.status !== 'ok') return json({ ok: false, err: 'data', msg: String(j.message || r.status).slice(0, 200) });
    return json({ ok: true, price: +j.values[0].close, at: j.values[0].datetime });
  }

  if (path === 'codes') {
    const out = [];
    let cursor;
    do {
      const page = await env.KV.list({ prefix: 'c:', cursor });
      for (const k of page.keys) {
        const rec = await getRec(env, k.name.slice(2));
        if (rec) out.push({ code: k.name.slice(2), ...rec, devs: (rec.devs || []).length, agree: Object.values(rec.agree || {}) });
      }
      cursor = page.list_complete ? null : page.cursor;
    } while (cursor);
    out.sort((x, y) => (y.created || 0) - (x.created || 0));
    return json({ ok: true, month: curMonth(), codes: out });
  }

  if (path === 'create') {
    const t = ['month', 'days'].includes(body.type) ? body.type : 'vip';
    const m = t === 'month' ? String(body.month || curMonth()) : null;
    if (t === 'month' && !/^\d{4}$/.test(m)) return json({ ok: false, err: 'month' }, 400);
    const days = t === 'days' ? Math.max(1, Math.min(366, +body.days || 30)) : null;
    const n = Math.max(1, Math.min(50, +body.count || 1));
    const made = [];
    for (let i = 0; i < n; i++) {
      let code;
      do { code = `BYX-${t === 'vip' ? 'VIP' : t === 'days' ? 'PRO' : m}-${randPart()}`; } while (await env.KV.get('c:' + code));
      await putRec(env, code, { t, m, days, until: null, note: String(body.note || '').slice(0, 80), devs: [], off: false, created: Date.now() });
      made.push(code);
    }
    return json({ ok: true, codes: made });
  }

  if (path === 'agree') {
    const ag = await getAg(env, String(body.id || '').trim().toUpperCase());
    if (!ag) return json({ ok: false, err: 'not_found' }, 404);
    return json({ ok: true, ag, valid: ag.sig === await agSign(env, ag) });
  }

  const code = normCode(body.code);
  const rec = await getRec(env, code);
  if (!rec) return json({ ok: false, err: 'not_found' }, 404);

  if (path === 'update') {
    if ('off' in body) rec.off = !!body.off;
    if ('note' in body) rec.note = String(body.note || '').slice(0, 80);
    if (body.ref) { await applyRef(env, code, rec, body.ref, null); if (!rec.ref) return json({ ok: false, err: 'ref' }); }
    if (body.reset) rec.devs = [];
    // renew a day code: add days to the end date (or from today if it already ran out); same code, customer does nothing
    if (body.extend && rec.t === 'days') {
      const add = Math.max(1, Math.min(366, +body.extend)) * 864e5;
      if (!rec.until) rec.days = (rec.days || 30) + add / 864e5;
      else rec.until = Math.max(rec.until, Date.now()) + add;
      rec.renewed = (rec.renewed || 0) + 1;
    }
    await putRec(env, code, rec);
    return json({ ok: true });
  }
  if (path === 'delete') {
    await env.KV.delete('c:' + code);
    return json({ ok: true });
  }
  return json({ ok: false, err: 'unknown' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (p === '/api/trades') return new Response(await env.KV.get('trres:list') ? JSON.stringify({ ok: true, r: JSON.parse(await env.KV.get('trres:list')) }) : '{"ok":true,"r":{}}', { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' } });
    if (p === '/api/quotes') {
      try { return await liveQuotes(req, ctx); } catch (e) { return json({ ok: false, err: 'server' }, 500); }
    }
    // errors from users' phones: written to Workers Logs only (no KV writes)
    if (p === '/api/err' && req.method === 'POST') {
      try {
        const t = (await req.text()).slice(0, 1500); const j = JSON.parse(t);
        const c = x => String(x == null ? '' : x).slice(0, 300);
        console.log(JSON.stringify({ t: 'cerr', m: c(j.m), s: c(j.s), st: c(j.st), p: c(j.p), v: c(j.v), ua: c(req.headers.get('user-agent')).slice(0, 160), cc: req.cf && req.cf.country }));
      } catch (e) {}
      return new Response(null, { status: 204 });
    }
    if (p === '/api/k') {
      try { return await candlesApi(url, ctx); } catch (e) { return json({ ok: false, err: 'server' }, 500); }
    }
    if (p.startsWith('/api/')) {
      if (!env.KV) return json({ ok: false, err: 'not_configured' }, 500);
      try {
        env = await withTok(env);
        if (p === '/api/activate' && req.method === 'POST') return await activate(env, req);
        if (p === '/api/check' && req.method === 'POST') return await check(env, req);
        if (p === '/api/trial' && req.method === 'POST') return await trialApi(env, req);
        if (p === '/api/owner' && req.method === 'POST') return await ownerPro(env, req);
        if (p === '/api/restore' && req.method === 'POST') return await restorePro(env, req);
        if (p.startsWith('/api/payreq/') && req.method === 'POST') return await payReq(env, req, p.slice(12));
        if (p.startsWith('/api/chat/') && req.method === 'POST') return await chatApi(env, req, p.slice(10), readToken);
        if (p.startsWith('/api/room/') && req.method === 'POST') return await roomApi(env, req, p.slice(10), readToken);
        if (p.startsWith('/api/av/')) return await avatarApi(env, req, p.slice(8), readToken);
        if (p === '/api/agree' && req.method === 'POST') return await agreeApi(env, req);
        if (p === '/api/ref' && req.method === 'POST') return await refApi(env, req);
        if (p.startsWith('/api/push/')) return await pushApi(env, req, p.slice(10));
        if (p === '/api/content') return await content(env, req, ctx);
        if (p.startsWith('/api/acct/') && req.method === 'POST') return await acctApi(env, req, p.slice(10), makeToken, readToken);
        if (p === '/api/tg' && req.method === 'POST') return await tgHook(env, req);
        if (p.startsWith('/api/admin/')) return await admin(env, req, p.slice(11));
        return json({ ok: false, err: 'unknown' }, 404);
      } catch (e) {
        console.log(JSON.stringify({ t: 'serr', p, e: String(e && e.stack || e).slice(0, 600) }));
        return json({ ok: false, err: 'server' }, 500);
      }
    }
    return env.ASSETS.fetch(req);
  },
  async scheduled(event, env, ctx) {
    if (env.KV) ctx.waitUntil(Promise.allSettled([tick(env, event.scheduledTime), tradeTick(env, event.scheduledTime).then(() => pushTick(env, event.scheduledTime))]));
  }
};
