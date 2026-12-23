// BYREX public chat («ترەیدەرانی بایڕێکس»): one room where signed-in users talk with each other.
// Each room is one KV key with its last messages. The owner can delete a message and mute a user.
// Rules: 300 characters, one message every 5 seconds, no links or @handles (except the owner).
import { acctOf } from './acct.js';

const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const getJ = async (env, k, d) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : d; };
const ROOMS = ['all'], KEEP = 150, MAXLEN = 300, GAP = 5000;
const LINK = /(https?:\/\/|www\.|t\.me|telegram\.me|wa\.me|instagram\.com|[a-z0-9-]+\.(com|net|org|io|me|app|krd|xyz)\b|@[a-z0-9_]{4,})/i;
// ---- automatic ban: ads, signals, swearing, illegal things (the owner is never checked) ----
const norm = x => String(x).toLowerCase().replace(/[\u200b-\u200f\u202a-\u202e\u0640]/g, '')
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ةه]/g, 'ە').replace(/[أإآ]/g, 'ا')
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const words = x => norm(x).split(/[^a-z0-9\u0600-\u06ff]+/).filter(Boolean);
// advertising: phone numbers and other apps/accounts
const AD_RE = /(\+|00)?964[\s.-]?7\d{2}[\s.-]?\d{3}[\s.-]?\d{4}|(^|\D)07[3-9]\d[\s.-]?\d{3}[\s.-]?\d{4}(\D|$)|\d{10,}/;
const AD_W = ['inbox', 'ئینبۆکس', 'انبوکس', 'dm', 'promo', 'promocode', 'referral', 'کەناڵەکەم', 'کەناڵەکەمان', 'قناتی', 'گروپەکەم', 'گرووپەکەم', 'پەیجەکەم', 'پەیجەکەمان', 'رابط', 'followme'];
// an app name alone is fine ("the Telegram bot does not work"); an app name with an invitation is an ad
const APPS = ['whatsapp', 'watsapp', 'wtsp', 'واتساپ', 'واتسئاپ', 'واتساب', 'واتس', 'telegram', 'تێلێگرام', 'تلگرام', 'تیلیگرام', 'تلیگرام', 'تیلگرام', 'instagram', 'insta', 'ئینستاگرام', 'ئینستا', 'انستا', 'انستغرام', 'snapchat', 'snap', 'سناپ', 'سناب', 'tiktok', 'تیکتۆک', 'تيكتوك', 'facebook', 'فەیسبووک', 'فیسبوک', 'youtube', 'یوتیوب', 'یووتیووب', 'viber', 'فایبەر'];
const INVITE = ['join', 'follow', 'add', 'subscribe', 'channel', 'وەرنە', 'بێنە', 'group', 'page', 'بێنە', 'وەرە', 'وەرن', 'بێن', 'فۆڵۆ', 'فۆلۆ', 'ئەد', 'ئاد', 'سەبسکرایب', 'کەناڵ', 'کەناڵی', 'گروپ', 'گرووپ', 'گروپی', 'پەیج', 'پەیجی', 'تابع', 'تابعونی', 'اشترک', 'قناة', 'قناتنا', 'سیگناڵ', 'سیگناڵی', 'signal', 'signals', 'خاص', 'تایبەت', 'نامە', 'مەسج', 'message'];
// signals: a direction plus stop/target/entry words, or the word signal, together with a price
const SIG_DIR = ['buy', 'sell', 'بکڕە', 'بفرۆشە', 'کڕین', 'فرۆشتن', 'شراء', 'بیع', 'لۆنگ', 'شۆرت', 'long', 'short'];
const SIG_LV = ['sl', 'tp', 'tp1', 'tp2', 'tp3', 'stop', 'stoploss', 'target', 'entry', 'ستۆپ', 'ستۆپلۆس', 'تارگێت', 'تارگت', 'ئامانج', 'ئینتری', 'هدف', 'وقف', 'دخول', 'تیپی'];
const SIG_W = ['signal', 'signals', 'سیگناڵ', 'سیگنال', 'سیگناڵەکان', 'اشارە', 'توصیە', 'توصیات'];
// swearing (Kurdish, Arabic, English)
const BAD = ['قەحبە', 'قحبە', 'قەحپە', 'گەواد', 'گواد', 'حیز', 'کیر', 'کیرم', 'کوس', 'کوز', 'کووز', 'کسمک', 'کسم', 'سەگباب', 'سەگبابە', 'بێشەرەف', 'بێناموس', 'بیشرف', 'شرموت', 'شرموطە', 'شرموطة', 'منیوک', 'منیوج', 'زب', 'زبی', 'کس', 'عرص', 'خنیث', 'fuck', 'fucking', 'fucker', 'motherfucker', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'whore', 'slut', 'bastard', 'cunt'];
// clearly illegal: drugs, weapons for sale, gambling, scams, hacking
const ILL = ['حشیش', 'حەشیش', 'کریستاڵ', 'کرستال', 'ترامادۆل', 'ترامادول', 'کۆکایین', 'کوکایین', 'هێرۆین', 'heroin', 'cocaine', 'weed', 'drugs', 'قومار', 'قمار', 'casino', 'کازینۆ', '1xbet', 'melbet', 'betting', 'hack', 'hacker', 'هاک', 'هکر', 'carding', 'پارەیساختە', 'counterfeit'];
function violation(x) {
  const n = norm(x), w = words(x), has = L => w.some(t => L.includes(t)), pre = L => w.some(t => L.some(p => p.length >= 4 && t.startsWith(p))), num = /\d{3,}/.test(n.replace(/[,.\s]/g, ''));
  if (AD_RE.test(n) || has(AD_W) || (pre(APPS) && (has(INVITE) || pre(INVITE))) || (has(['join', 'subscribe', 'follow', 'تابعونی', 'اشترکوا']) && (has(INVITE) || has(['my', 'our'])))) return 'ad';
  if (num && ((has(SIG_DIR) && has(SIG_LV)) || has(SIG_W))) return 'signal';
  if (has(BAD) || /f+u+c+k|ق+ە*ح+ب+ە/.test(n)) return 'abuse';
  if (has(ILL)) return 'illegal';
  return null;
}
export const _violation = violation; // for tests

const last = new Map(); // uid -> time of last message (per worker instance; the room itself is also checked)

async function isOwner(env, u) { return !!(u && u.owner && u.id === await env.KV.get('sys:owner')); }
const pub = (m, me) => ({ id: m.id, n: m.n, o: m.o || 0, a: m.a || '', x: m.x, at: m.at, me: m.u === me ? 1 : 0, u: m.u });

export async function roomApi(env, req, sub, readToken) {
  const b = await req.json().catch(() => ({}));
  const room = ROOMS.includes(b.room) ? b.room : 'all', key = 'rm:' + room;
  const u = await acctOf(env, b.sess, b.dev, readToken);
  if (!u) return J({ ok: false, err: 'login' });
  const own = await isOwner(env, u);

  if (sub === 'list') {
    const R = await getJ(env, key, []);
    const [muted, ban] = await Promise.all([env.KV.get('rmute:' + u.id), env.KV.get('rban:' + u.id)]);
    // a banned person always sees why: the reason, the exact message and the time
    const bi = ban ? (() => { try { const o = JSON.parse(ban); return { why: o.why, x: o.x, at: o.at }; } catch (e) { return null; } })() : null;
    return J({ ok: true, m: R.map(m => pub(m, u.id)).map(m => own ? m : { ...m, u: undefined }), muted: !!muted || !!ban, ban: bi, owner: own });
  }

  if (sub === 'send') {
    let x = String(b.text || '').replace(/\s+/g, ' ').trim();
    if (!x) return J({ ok: false, err: 'empty' });
    if (x.length > MAXLEN) return J({ ok: false, err: 'long' });
    if (!own && await env.KV.get('rmute:' + u.id)) return J({ ok: false, err: 'muted' });
    if (!own && await env.KV.get('rban:' + u.id)) return J({ ok: false, err: 'banned' });
    const bad = own ? null : (LINK.test(x) ? 'ad' : violation(x));
    if (bad) {
      // banned from the chat for good; their messages leave the room
      await env.KV.put('rban:' + u.id, JSON.stringify({ why: bad, x, at: new Date().toISOString(), n: u.name || '', p: u.phone || '', tg: u.user || '' }));
      await env.KV.put('rmute:' + u.id, '1');
      for (const r of ROOMS) { const R0 = await getJ(env, 'rm:' + r, []), F = R0.filter(m => m.u !== u.id); if (F.length !== R0.length) await env.KV.put('rm:' + r, JSON.stringify(F)); }
      return J({ ok: false, err: 'banned', why: bad, ban: { why: bad, x, at: new Date().toISOString() } });
    }
    const R = await getJ(env, key, []), now = Date.now();
    const mine = [...R].reverse().find(m => m.u === u.id);
    if (!own && ((last.get(u.id) || 0) > now - GAP || (mine && Date.parse(mine.at) > now - GAP))) return J({ ok: false, err: 'slow' });
    last.set(u.id, now);
    const name = String(u.name || 'ترەیدەر').split(' ').slice(0, 2).join(' ').slice(0, 24);
    R.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), u: u.id, n: own ? 'BYREX' : name, o: own ? 1 : 0, a: u.av || '', x, at: new Date(now).toISOString() });
    const out = R.slice(-KEEP);
    await env.KV.put(key, JSON.stringify(out));
    return J({ ok: true, m: out.map(m => pub(m, u.id)).map(m => own ? m : { ...m, u: undefined }) });
  }

  if (!own) return J({ ok: false, err: 'not_owner' });
  if (sub === 'del') {
    const R = (await getJ(env, key, [])).filter(m => m.id !== b.id);
    await env.KV.put(key, JSON.stringify(R));
    return J({ ok: true, m: R.map(m => pub(m, u.id)) });
  }
  if (sub === 'bans') {
    // owner: everyone banned from the chat, with the message that got them banned
    const out = []; let cursor;
    do { const pg = await env.KV.list({ prefix: 'rban:', cursor, limit: 1000 }); cursor = pg.list_complete ? null : pg.cursor;
      for (const k of pg.keys) { try { out.push({ uid: k.name.slice(5), ...JSON.parse(await env.KV.get(k.name) || '{}') }); } catch (e) {} } } while (cursor);
    out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return J({ ok: true, list: out.slice(0, 300) });
  }
  if (sub === 'unban') {
    if (!b.uid) return J({ ok: false, err: 'uid' });
    await Promise.all([env.KV.delete('rban:' + b.uid), env.KV.delete('rmute:' + b.uid)]);
    return J({ ok: true });
  }
  if (sub === 'mute') {
    if (!b.uid) return J({ ok: false, err: 'uid' });
    const h = Math.max(1, Math.min(24 * 365, +b.hours || 24));
    await env.KV.put('rmute:' + b.uid, '1', { expirationTtl: Math.round(h * 3600) });
    // their messages leave both rooms
    for (const r of ROOMS) { const R = await getJ(env, 'rm:' + r, []), F = R.filter(m => m.u !== b.uid); if (F.length !== R.length) await env.KV.put('rm:' + r, JSON.stringify(F)); }
    return J({ ok: true });
  }
  return J({ ok: false, err: 'unknown' }, 404);
}
