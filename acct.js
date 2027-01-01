// BYREX accounts: sign in with Telegram. One account per Telegram user, per phone number and per device.
// Flow: app POST /api/acct/start -> link t.me/<bot>?start=<token>; the user presses Start and shares
// their own contact in the bot; the webhook saves the account; the app polls /api/acct/poll and gets a session.
// Needs the TG_BOT_TOKEN secret. Set the webhook once from the admin page (/api/admin/tgsetup).

const enc = new TextEncoder();
const J = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const validDev = d => typeof d === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(d);
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const getJ = async (env, k) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : null; };
const putJ = (env, k, v, ttl) => env.KV.put(k, JSON.stringify(v), ttl ? { expirationTtl: ttl } : undefined);
const normPhone = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0') && d.length === 11) d = '964' + d.slice(1); return d; };
const mask = p => p ? '+' + p.slice(0, 3) + ' ••• ••' + p.slice(-3) : '';

async function sha(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map(x => x.toString(16).padStart(2, '0')).join(''); }
const hookSecret = async env => (await sha('byrex-hook:' + env.TG_BOT_TOKEN)).slice(0, 48);

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json().catch(() => ({ ok: false }));
}
// bot profile texts (shown before the user presses Start); set once per bot
const BOT_DESC = {
  ku: ['بۆتی فەرمیی BYREX\nلێرەوە بە یەک دوگمە هەژمارەکەت بۆ ئەپی BYREX دروست دەکەیت.', 'بۆتی فەرمیی ئەپی BYREX · byrex.app'],
  ar: ['البوت الرسمي لـ BYREX\nمن هنا تنشئ حسابك في تطبيق BYREX بضغطة زر واحدة.', 'البوت الرسمي لتطبيق BYREX · byrex.app'],
  en: ['The official BYREX bot\nCreate your BYREX app account here with one tap.', 'The official BYREX app bot · byrex.app']
};
async function botMeta(env) {
  const k = 'sys:botmeta:' + (await sha(env.TG_BOT_TOKEN)).slice(0, 12);
  if (await env.KV.get(k)) return;
  for (const [l, d] of Object.entries(BOT_DESC)) {
    const lc = l === 'ku' ? {} : { language_code: l };
    await tg(env, 'setMyDescription', { description: d[0], ...lc });
    await tg(env, 'setMyShortDescription', { short_description: d[1], ...lc });
  }
  await env.KV.put(k, '1');
}
// a photo with a caption; falls back to plain text if Telegram cannot load the photo
// a private Telegram message to the owner (BYREX bot), e.g. when the analysis sources go quiet
export async function tellOwner(env, text) {
  const oid = await env.KV.get('sys:owner');
  if (!oid || !text) return false;
  const r = await tg(await withTok(env), 'sendMessage', { chat_id: oid, text: String(text).slice(0, 3500) });
  return !!(r && r.ok);
}
async function sayPhoto(env, chat, photo, caption, extra) {
  const r = await tg(env, 'sendPhoto', { chat_id: chat, photo, caption, parse_mode: 'HTML', ...extra });
  if (!r.ok) await tg(env, 'sendMessage', { chat_id: chat, text: caption, parse_mode: 'HTML', ...extra });
}
async function botName(env) {
  let n = await env.KV.get('sys:botname');
  if (!n) { const r = await tg(env, 'getMe', {}); n = r.ok && r.result.username; if (n) await env.KV.put('sys:botname', n); }
  return n || null;
}
const pubUser = (u, beta) => u && { name: u.name, phone: mask(u.phone), since: u.created, owner: !!u.owner, beta: !!beta, av: u.av || '', wm: u.wm || '' };
// people the owner let into the app while it is closed to everybody else
const INV_MAX = 5;
const betaList = async env => (await getJ(env, 'sys:beta')) || [];
const isBeta = (list, u) => !!u && list.some(x => x.p === u.phone);
// the owner is the account named in sys:owner; put the mark back if a new sign-in dropped it
// watermark code: a short code shown faintly over Pro content, so a leaked screenshot can be traced
// to its account by the owner, without showing the person's name or number to anybody
const WMA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
async function wmCode(env, u) {
  if (!u || u.wm) return u;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('byrex-wm:' + u.id)));
  let c = ''; for (let i = 0; i < 5; i++) c += WMA[h[i] % WMA.length];
  if (await env.KV.get('wm:' + c)) { c = c.slice(0, 4) + WMA[h[6] % WMA.length] + WMA[h[7] % WMA.length]; }
  u.wm = c; await env.KV.put('wm:' + c, u.id); await putJ(env, 'u:' + u.id, u); return u;
}
async function healOwner(env, u) { if (u && !u.owner && await env.KV.get('sys:owner') === u.id) { u.owner = true; await putJ(env, 'u:' + u.id, u); } return u; }

// app side
export async function acctApi(env, req, sub, makeToken, readToken) {
  if (sub === 'ready') return J({ ok: true, ready: !!env.TG_BOT_TOKEN });
  if (!env.TG_BOT_TOKEN) return J({ ok: false, err: 'not_ready' }, 503);
  const b = await req.json().catch(() => ({}));
  if (sub === 'start') {
    if (!validDev(b.dev)) return J({ ok: false, err: 'dev' }, 400);
    const bot = await botName(env); if (!bot) return J({ ok: false, err: 'not_ready' }, 503);
    const t = rnd(12);
    await putJ(env, 'lg:' + t, { dev: b.dev, st: 'wait', at: Date.now(), lang: ['ar', 'en'].includes(b.lang) ? b.lang : 'ku' }, 900);
    return J({ ok: true, token: t, link: `https://t.me/${bot}?start=${t}`, app: `tg://resolve?domain=${bot}&start=${t}` });
  }
  if (sub === 'poll') {
    const s = /^[a-f0-9]{24}$/.test(b.token || '') && await getJ(env, 'lg:' + b.token);
    if (!s || s.dev !== b.dev) return J({ ok: false, err: 'expired' });
    if (s.st === 'wait') return J({ ok: true, wait: true });
    if (s.st !== 'ok') return J({ ok: false, err: s.st });
    const u = await wmCode(env, await healOwner(env, await getJ(env, 'u:' + s.uid)));
    await env.KV.delete('lg:' + b.token);
    return J({ ok: true, sess: await makeToken(env, { k: 'acct', u: s.uid, dev: s.dev, t: Date.now() }), user: pubUser(u, isBeta(await betaList(env), u)) });
  }
  if (sub === 'me') {
    const t = await readToken(env, b.sess);
    if (!t || t.k !== 'acct' || t.dev !== b.dev) return J({ ok: false, err: 'sess' });
    const u = await getJ(env, 'u:' + t.u);
    if (!u || u.dev !== b.dev || u.banned) return J({ ok: false, err: u && u.banned ? 'banned' : 'sess' });
    await healOwner(env, u); await wmCode(env, u);
    return J({ ok: true, user: pubUser(u, isBeta(await betaList(env), u)) });
  }
  if (sub === 'wmfind') {
    // owner only: whose screenshot is this? (the code seen on a leaked picture)
    const me = await acctOf(env, b.sess, b.dev, readToken);
    if (!me) return J({ ok: false, err: 'login' });
    if (!me.owner || await env.KV.get('sys:owner') !== me.id) return J({ ok: false, err: 'not_owner' });
    const c = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    const uid = c && await env.KV.get('wm:' + c);
    const u = uid && await getJ(env, 'u:' + uid);
    if (!u) return J({ ok: false, err: 'none' });
    return J({ ok: true, who: { name: u.name || '', phone: u.phone || '', tg: u.user || '', since: u.created || '' } });
  }
  if (sub === 'invite') {
    // owner only: let a few named people in while the app is closed. Keyed by phone, so it also works
    // for somebody who has not signed in yet.
    const me = await acctOf(env, b.sess, b.dev, readToken);
    if (!me) return J({ ok: false, err: 'login' });
    if (!me.owner || await env.KV.get('sys:owner') !== me.id) return J({ ok: false, err: 'not_owner' });
    let list = await betaList(env), changed = false;
    if (b.add) {
      const p = normPhone(b.add);
      if (p.length < 10) return J({ ok: false, err: 'phone' });
      if (p === me.phone) return J({ ok: false, err: 'self' });
      if (!list.some(x => x.p === p)) {
        if (list.length >= INV_MAX) return J({ ok: false, err: 'full' });
        list.push({ p, n: String(b.name || '').trim().slice(0, 24), at: Date.now() }); changed = true;
      }
    }
    if (b.del) { const p = normPhone(b.del); const n = list.length; list = list.filter(x => x.p !== p); changed = list.length !== n; }
    if (changed) await putJ(env, 'sys:beta', list);
    // the invite link: whoever opens it and signs in is let in (up to INV_MAX people). renew=1 makes the old link stop working.
    let code = await env.KV.get('sys:invcode');
    if (!code || b.renew) { code = rnd(5); await env.KV.put('sys:invcode', code); }
    const on = await Promise.all(list.map(x => env.KV.get('up:' + x.p)));
    return J({ ok: true, max: INV_MAX, code, list: list.map((x, i) => ({ p: x.p, n: x.n, at: x.at, on: !!on[i] })) });
  }
  if (sub === 'join') {
    const me = await acctOf(env, b.sess, b.dev, readToken);
    if (!me) return J({ ok: false, err: 'login' });
    const code = await env.KV.get('sys:invcode');
    if (!code || !/^[a-f0-9]{10}$/.test(b.code || '') || b.code !== code) return J({ ok: false, err: 'code' });
    let list = await betaList(env);
    if (!list.some(x => x.p === me.phone) && !me.owner) {
      if (list.length >= INV_MAX) return J({ ok: false, err: 'full' });
      list.push({ p: me.phone, n: String(me.name || '').slice(0, 24), at: Date.now() }); await putJ(env, 'sys:beta', list);
    }
    return J({ ok: true, user: pubUser(me, true) });
  }
  return J({ ok: false, err: 'unknown' }, 404);
}

// Telegram webhook
export async function tgHook(env, req) {
  if (!env.TG_BOT_TOKEN || req.headers.get('x-telegram-bot-api-secret-token') !== await hookSecret(env)) return new Response('no', { status: 403 });
  const up = await req.json().catch(() => null);
  const m = up && up.message; if (!m || !m.from || m.chat.type !== 'private') return new Response('ok');
  const uid = String(m.from.id), say = (text, extra) => tg(env, 'sendMessage', { chat_id: m.chat.id, text, ...extra });
  const base = new URL(req.url).origin, IMG_HI = base + '/img/tg-welcome.jpg?v=1', IMG_OK = base + '/img/tg-done.jpg?v=1';
  await botMeta(env).catch(() => {});
  let lang = m.from.language_code === 'ar' ? 'ar' : 'ku';
  const L = o => o[lang] || o.ku;
  const st = /^\/start\s+([a-f0-9]{24})$/.exec(m.text || '');
  if (st) {
    const s = await getJ(env, 'lg:' + st[1]); if (s && s.lang) lang = s.lang;
    if (!s || s.st !== 'wait') { await say(L({ ku: 'ئەم لینکە بەسەرچووە. لە ئەپەکەوە دووبارە «چوونەژوورەوە بە تێلێگرام» دابگرە.', ar: 'انتهت صلاحية هذا الرابط. اضغط «الدخول عبر تيليجرام» في التطبيق مرة أخرى.', en: 'This link has expired. Tap «Sign in with Telegram» in the app again.' })); return new Response('ok'); }
    await env.KV.put('lgt:' + uid, st[1], { expirationTtl: 900 });
    await sayPhoto(env, m.chat.id, IMG_HI, L({ ku: '<b>بەخێربێیت بۆ BYREX</b>\n\nتەنیا یەک هەنگاوت ماوە.\nدوگمەی «ناردنی ژمارەکەم» لە خوارەوە دابگرە بۆ ئەوەی هەژمارەکەت دروست بکەین.\n\nژمارەکەت لەناو ئەپەکەدا بە کەس نیشان نادرێ.', ar: '<b>أهلاً بك في BYREX</b>\n\nبقيت خطوة واحدة فقط.\nاضغط زر «إرسال رقمي» في الأسفل لننشئ حسابك.\n\nلن يظهر رقمك لأي أحد داخل التطبيق.', en: '<b>Welcome to BYREX</b>\n\nJust one step left.\nTap «Send my number» below so we can create your account.\n\nYour number is never shown to anyone in the app.' }), { reply_markup: { keyboard: [[{ text: L({ ku: 'ناردنی ژمارەکەم', ar: 'إرسال رقمي', en: 'Send my number' }), request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
    return new Response('ok');
  }
  if (/^\/start\s*$/.test(m.text || '')) {
    lang = m.from.language_code === 'ar' ? 'ar' : m.from.language_code === 'en' ? 'en' : 'ku';
    await sayPhoto(env, m.chat.id, IMG_HI, L({ ku: '<b>بەخێربێیت بۆ BYREX</b>\n\nئەم بۆتە بۆ چوونەژوورەوەی ئەپی BYREX ە.\nئەپەکە بکەرەوە و «چوونەژوورەوە بە تێلێگرام» دابگرە.', ar: '<b>أهلاً بك في BYREX</b>\n\nهذا البوت مخصص للدخول إلى تطبيق BYREX.\nافتح التطبيق واضغط «الدخول عبر تيليجرام».', en: '<b>Welcome to BYREX</b>\n\nThis bot is for signing in to the BYREX app.\nOpen the app and tap «Sign in with Telegram».' }), { reply_markup: { inline_keyboard: [[{ text: L({ ku: 'کردنەوەی BYREX', ar: 'فتح BYREX', en: 'Open BYREX' }), url: 'https://byrex.app' }]] } });
    return new Response('ok');
  }
  if (m.contact) {
    const t = await env.KV.get('lgt:' + uid), s = t && await getJ(env, 'lg:' + t), done = { reply_markup: { remove_keyboard: true } };
    if (s && s.lang) lang = s.lang;
    if (!s || s.st !== 'wait') { await say(L({ ku: 'سەرەتا لە ئەپەکەوە «چوونەژوورەوە بە تێلێگرام» دابگرە.', ar: 'اضغط أولاً «الدخول عبر تيليجرام» في التطبيق.', en: 'First tap «Sign in with Telegram» in the app.' }), done); return new Response('ok'); }
    if (String(m.contact.user_id) !== uid) { await say(L({ ku: 'تەنها ژمارەی خۆت بنێرە، بە دوگمەی «ناردنی ژمارەکەم».', ar: 'أرسل رقمك أنت فقط، بزر «إرسال رقمي».', en: 'Send only your own number, with the «Send my number» button.' })); return new Response('ok'); }
    const phone = normPhone(m.contact.phone_number);
    const [pOwner, dOwner, old] = await Promise.all([env.KV.get('up:' + phone), env.KV.get('ud:' + s.dev), getJ(env, 'u:' + uid)]);
    let err = null;
    if (pOwner && pOwner !== uid) err = 'phone_taken';
    else if (dOwner && dOwner !== uid) err = 'dev_taken';
    else if (old && old.banned) err = 'banned';
    if (err) {
      await putJ(env, 'lg:' + t, { ...s, st: err }, 900);
      await say(err === 'dev_taken' ? L({ ku: 'ئەم مۆبایلە پێشتر هەژمارێکی تری لەسەر دروست کراوە. هەر مۆبایلێک تەنها یەک هەژماری هەیە.', ar: 'هذا الهاتف عليه حساب آخر من قبل. لكل هاتف حساب واحد فقط.', en: 'This phone already has another account. Each phone can have only one account.' }) : err === 'phone_taken' ? L({ ku: 'ئەم ژمارەیە پێشتر هەژماری لەسەر دروست کراوە.', ar: 'هذا الرقم مسجّل عليه حساب من قبل.', en: 'This number already has an account.' }) : L({ ku: 'ئەم هەژمارە ڕاگیراوە.', ar: 'هذا الحساب موقوف.', en: 'This account is suspended.' }), done);
      return new Response('ok');
    }
    const name = [m.from.first_name, m.from.last_name].filter(Boolean).join(' ').slice(0, 40) || 'BYREX';
    if (old && old.dev && old.dev !== s.dev) await env.KV.delete('ud:' + old.dev); // moved to a new phone: free the old device
    // keep what the account already had (owner mark, owner code): signing in on a new phone must not drop it
    const u = { ...(old || {}), id: uid, name, user: m.from.username || '', phone, dev: s.dev, created: old ? old.created : Date.now(), last: Date.now() };
    await Promise.all([putJ(env, 'u:' + uid, u), env.KV.put('up:' + phone, uid), env.KV.put('ud:' + s.dev, uid), putJ(env, 'lg:' + t, { ...s, st: 'ok', uid }, 900), env.KV.delete('lgt:' + uid)]);
    await sayPhoto(env, m.chat.id, IMG_OK, old ? L({ ku: '<b>بەخێربێیتەوە</b>\n\nهەژمارەکەت پشتڕاست کرایەوە.\nئێستا بگەڕێوە بۆ ئەپی BYREX، خۆی دەچێتە ژوورەوە.', ar: '<b>أهلاً بعودتك</b>\n\nتم تأكيد حسابك.\nارجع الآن إلى تطبيق BYREX، وسيتم الدخول تلقائياً.', en: '<b>Welcome back</b>\n\nYour account is confirmed.\nGo back to the BYREX app now, it will sign you in by itself.' }) : L({ ku: '<b>هەژمارەکەت ئامادەیە</b>\n\nئێستا بگەڕێوە بۆ ئەپی BYREX، خۆی دەچێتە ژوورەوە.\nئەگەر ئەپەکەت داخستبوو، دووبارە بیکەرەوە.\n\nخۆشحاڵین کە لەگەڵمانیت.', ar: '<b>حسابك جاهز</b>\n\nارجع الآن إلى تطبيق BYREX، وسيتم الدخول تلقائياً.\nإذا أغلقت التطبيق، افتحه من جديد.\n\nسعداء بانضمامك إلينا.', en: '<b>Your account is ready</b>\n\nGo back to the BYREX app now, it will sign you in by itself.\nIf you closed the app, just open it again.\n\nGlad to have you with us.' }), done);
    // tell the owner about every new account (not about old users signing in again); never let it disturb the sign-in
    if (!old && uid !== await env.KV.get('sys:owner')) await tellOwner(env, `کەسێکی نوێ هاتە ئەپی BYREX\n\nناو: ${name}\n${u.user ? 'تێلیگرام:\n@' + u.user : 'یوزەرنەیمی تێلیگرامی نییە'}`).catch(() => false);
    return new Response('ok');
  }
  return new Response('ok');
}

// admin: connect the webhook once (needs the worker URL of the request)
export async function tgSetup(env, origin, token) {
  token = String(token || '').trim().replace(/\s+/g, '');
  if (token) {
    // a token pasted on the admin page: check it with Telegram, then keep it in KV
    if (!/^\d{6,12}:[A-Za-z0-9_-]{30,40}$/.test(token)) return J({ ok: false, err: 'bad_token' });
    const me = await fetch(`https://api.telegram.org/bot${token}/getMe`).then(r => r.json()).catch(() => ({}));
    if (!me.ok) return J({ ok: false, err: 'bad_token', desc: me.description || '' });
    await env.KV.put('sys:tgtoken', token);
    env = { ...env, TG_BOT_TOKEN: token };
  }
  if (!env.TG_BOT_TOKEN) return J({ ok: false, err: 'no_token' });
  const r = await tg(env, 'setWebhook', { url: origin + '/api/tg', secret_token: await hookSecret(env), allowed_updates: ['message'], drop_pending_updates: true });
  await env.KV.delete('sys:botname');
  return J({ ok: !!r.ok, bot: await botName(env), desc: r.description || '' });
}

// account id of a valid session on this device, or null
export async function acctOf(env, sess, dev, readToken) {
  const t = await readToken(env, sess);
  if (!t || t.k !== 'acct' || t.dev !== dev) return null;
  const u = await getJ(env, 'u:' + t.u);
  return u && u.dev === dev && !u.banned ? u : null;
}

// the bot token comes from the admin page (kept in KV), or else from the TG_BOT_TOKEN secret
let TOKC = { v: null, at: 0 };
export async function withTok(env) {
  // a token set on the admin page wins over the secret, so a new bot can replace the old one from the admin page
  if (!env.KV) return env;
  if (Date.now() - TOKC.at > 60e3) TOKC = { v: await env.KV.get('sys:tgtoken'), at: Date.now() };
  return TOKC.v ? { ...env, TG_BOT_TOKEN: TOKC.v } : env;
}
