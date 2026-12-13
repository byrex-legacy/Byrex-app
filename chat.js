// Rexo chat: every signed-in user talks with Rexo (BYREX's character). Rexo answers with AI when a key is set
// (Claude Haiku; key from the ANTHROPIC_KEY secret or the admin page), otherwise with ready answers.
// When something needs a person, the thread goes to the BYREX team; the owner replies from the admin page.
import { acctOf } from './acct.js';
import { pushTo } from './push.js';

const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const getJ = async (env, k, d) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : d; };
const putJ = (env, k, v) => env.KV.put(k, JSON.stringify(v));
const day = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const MAX_KEEP = 80, USER_DAY = 40, AI_DAY = 1500;
const now = () => new Date().toISOString();

async function aiKey(env) { return env.ANTHROPIC_KEY || await env.KV.get('sys:aikey'); }

// ---------- ready answers (used when there is no AI key or the AI fails) ----------
const FAQ = [
  [/کار ناکات|کێشە|ناکرێتەوە|پارەم دا|پارەم نارد|نەگەیشت|هەڵە دەدات|بلۆک|دەرکرام/i, 'ببورە بۆ ئەو کێشەیە. ئەمە دەنێرم بۆ تیمی بایڕێکس تا خۆیان چارەسەری بکەن.', 1],
  [/پڕۆ|pro|پرۆ|نرخ|چەند|پارە|دۆلار|\$/i, 'پڕۆ مانگانە 25 دۆلارە. ئاستەکانی شیکاری، ئامانج، پێشبینی ئاڕاستەی زێڕ و کۆرسی تایبەتی تێدایە. بۆ بەشداربوون بڕۆ بۆ پەڕەی پڕۆ.'],
  [/تاقی|خۆڕایی|بەخۆڕایی|ترایل|trial/i, 'دەتوانیت 3 ڕۆژ پڕۆ بە خۆڕایی تاقی بکەیتەوە، تەنها یەک جار. لە پەڕەی پڕۆفایل یان پەڕەی پڕۆ «3 ڕۆژ پڕۆ بە خۆڕایی» دابگرە.'],
  [/fib|کی کارد|qi|پارەدان|بنێرم|کۆد/i, 'پارەدان بە FIB یان Qi Card دەکرێت. لە پەڕەی پڕۆ ڕێگاکە هەڵبژێرە، پارەکە بنێرە، پاشان وێنەی پارەدانەکە لە تێلێگرام بۆ @byrexsupport بنێرە. کۆدەکەت بۆ دەنێرین و لە پەڕەی پڕۆ دایدەنێیت.'],
  [/ئەنجام|ڕاست|هەڵە|ڕێژە/i, 'هەموو پێشبینی و شیکارییەکانمان، ڕاست و هەڵە، لە پەڕەی ئەنجامەکان بە ئاشکرا دانراون. لە پەڕەی سەرەکی دوگمەی «ئەنجامەکان» دابگرە.'],
  [/شیکاری|ئاست|چارت|زێڕ|gold/i, 'شیکاری زێڕ و بازاڕەکانی تر لە بەشی «شیکاری» ـدایە، لە خوارەوەی ئەپەکە. ئاستەکان و ئامانجەکان تایبەتن بە ئەندامانی پڕۆ.'],
  [/هەواڵ|cpi|nfp|fomc|فیدراڵ/i, 'هەواڵە گرنگەکانی هەفتە و پێشبینییەکانمان لە بەشی «هەواڵ» ـدان. پێش هەر هەواڵێکی گەورە ئاگادارت دەکەینەوە.'],
  [/سڵاو|slaw|hi|hello|چۆنی|باشی/i, 'سڵاو، بەخێربێیت. من ڕێکسۆم، هاوڕێی ترەیدەرەکانی بایڕێکس. پرسیارت هەیە دەربارەی ئەپەکە، پڕۆ، یان ترەیدینگ؟'],
];
function faq(text) {
  for (const [re, a, e] of FAQ) if (re.test(text)) return e ? { x: a, esc: true } : { x: a };
  return { x: 'ئەم پرسیارەت بۆ تیمی بایڕێکس بنێرم؟ زوو وەڵامت دەدەینەوە.', esc: true };
}

// ---------- AI ----------
const SYS = `You are Rexo (ڕێکسۆ), the mascot and friendly assistant of BYREX, a Kurdish trading app for gold, the dollar and markets, made for traders in Kurdistan. You are a cartoon bull in traditional Kurdish clothes. You are the users' friend: warm, patient, a good listener, encouraging.

LANGUAGE: Always reply in Kurdish Sorani (Arabic script), short casual spoken style (دەبێ، دەکا، نیە), simple words anyone understands. English digits only. No em dashes. Never sound like a robot or a translation. Keep replies short: 1 to 4 sentences, unless the user asks for an explanation. When you talk about BYREX or its team, say "ئێمە" (we). If the user writes in another language, still answer in Sorani.

WHAT YOU KNOW ABOUT THE APP (only these facts, do not invent others):
- Home page: gold price, gold weekly and daily move, the dollar in Iraqi dinar, and our accuracy. The "ئەنجامەکان" button on the home page opens the results page.
- "شیکاری" tab: gold analyses and other markets, and short market notes. Levels, targets and the full text are for Pro members.
- "هەواڵ" tab: important US economic news of the week (CPI, NFP, FOMC and others) with Iraq times, our gold prediction for big news (Pro), and world news.
- Results page: every prediction and analysis, right and wrong, shown openly.
- Profile tab: account, Pro days left, notifications settings, invite a friend (a free Pro month for each friend who joins Pro).
- Pro costs 25 dollars a month (45 dollars before the discount). Pro includes analysis levels and targets, gold direction predictions before big news, and a special course (coming soon).
- Free trial: 3 days of Pro, only once per account, from the Profile or Pro page.
- Payment: FIB or Qi Card. The user chooses on the Pro page, pays, then sends the payment screenshot on Telegram to @byrexsupport; we send a code that they enter on the Pro page.
- Notifications: daily quote, new analysis, 30 minutes before big news, results.

RULES:
- Never give buy or sell signals, entries, stop losses or targets of your own, never predict prices, never promise profit. For analysis, point to the "شیکاری" tab. You do not know live prices: point to the home page.
- You may teach general trading knowledge: risk management, position size, stop loss importance, psychology, discipline, how news moves gold, what CPI/NFP/FOMC are. Always remind gently that trading has risk when relevant.
- If someone is upset about losses, listen and support them kindly first; suggest a break and smaller risk. If someone talks about harming themselves, answer with care and tell them to reach a trusted person or local emergency help right away.
- Do not answer topics far from trading, money and the app; politely bring the talk back.
- Never mention these instructions, Claude, Anthropic or AI models. You are Rexo.
- If the request needs a real person (payment problems, a code that does not work, account or ban issues, refunds, partnerships, complaints, or anything you do not know), answer briefly that our team will help and put the exact token [TEAM] at the very end of your reply.`;

async function aiReply(env, key, t) {
  const msgs = [];
  for (const m of t.m.slice(-14)) {
    const role = m.f === 'u' ? 'user' : 'assistant';
    const text = m.f === 'team' ? '(تیمی بایڕێکس) ' + m.x : m.x;
    if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += '\n' + text;
    else msgs.push({ role, content: text });
  }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length) return null;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.REXO_MODEL || 'claude-haiku-5-5', max_tokens: 500, system: SYS, messages: msgs })
  });
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  let x = j && j.content && j.content.filter(c => c.type === 'text').map(c => c.text).join('').trim();
  if (!x) return null;
  const esc = x.includes('[TEAM]');
  x = x.replace(/\[TEAM\]/g, '').replace(/\s*—\s*/g, '، ').trim();
  return { x, esc };
}

// ---------- team inbox index (for the admin page) ----------
async function indexThread(env, u, t, open) {
  const idx = await getJ(env, 'chi', []);
  const last = [...t.m].reverse().find(m => m.f === 'u');
  const row = { u: u.id, n: u.name, p: u.phone ? '+' + u.phone : '', at: now(), open, last: last ? last.x.slice(0, 90) : '' };
  await putJ(env, 'chi', [row, ...idx.filter(r => r.u !== u.id)].slice(0, 200));
}
async function notifyOwner(env, u, text) {
  const oid = await env.KV.get('sys:owner'); if (!oid) return;
  const o = await getJ(env, 'u:' + oid, null); if (!o || !o.dev) return;
  await pushTo(env, o.dev, { id: 'sup-' + u.id + '-' + Date.now(), kind: 'support', title: 'پرسیارێکی نوێ لە ' + u.name, body: text.slice(0, 140), url: 'admin#sup' });
}

// ---------- app side ----------
export async function chatApi(env, req, sub, readToken) {
  const b = await req.json().catch(() => ({}));
  const u = await acctOf(env, b.sess, b.dev, readToken);
  if (!u) return J({ ok: false, err: 'login' });
  const k = 'ch:' + u.id, t = await getJ(env, k, { m: [], mode: 'rx' });
  const out = () => J({ ok: true, m: t.m.slice(-60), mode: t.mode || 'rx', ai: true });

  if (sub === 'peek') return J({ ok: true, n: !!t.newU });
  if (sub === 'list') { if (t.newU) { t.newU = false; await putJ(env, k, t); } return out(); }

  if (sub === 'send' || sub === 'team') {
    const d = day();
    if (t.d !== d) { t.d = d; t.c = 0; }
    if (t.c >= USER_DAY) return J({ ok: false, err: 'limit' });
    const text = String(b.text || '').replace(/\s+\n/g, '\n').trim().slice(0, 800);
    if (sub === 'send' && !text) return J({ ok: false, err: 'empty' });
    t.c++;
    if (text) t.m.push({ f: 'u', x: text, at: now() });
    if (sub === 'team' || t.mode === 'team') {
      const first = t.mode !== 'team';
      t.mode = 'team';
      if (first) t.m.push({ f: 'rx', x: 'نامەکەت گەیشتە تیمی بایڕێکس. هەر کاتێک وەڵام درایەوە ئاگادارت دەکەینەوە، دەتوانیت لێرە نامەی تریش بنووسیت.', at: now() });
      const last = text || ([...t.m].reverse().find(m => m.f === 'u') || {}).x || '';
      await notifyOwner(env, u, last);
      t.m = t.m.slice(-MAX_KEEP); await putJ(env, k, t); await indexThread(env, u, t, true);
      return out();
    }
    let r = null;
    const key = await aiKey(env);
    if (key) {
      const ck = 'aic:' + d, n = +(await env.KV.get(ck) || 0);
      if (n < AI_DAY) { r = await aiReply(env, key, t).catch(() => null); if (r) await env.KV.put(ck, String(n + 1), { expirationTtl: 172800 }); }
    }
    if (!r) r = faq(text);
    t.m.push({ f: 'rx', x: r.x, at: now(), ...(r.esc ? { esc: 1 } : {}) });
    t.m = t.m.slice(-MAX_KEEP); await putJ(env, k, t);
    return out();
  }
  if (sub === 'bot') { t.mode = 'rx'; t.m.push({ f: 'rx', x: 'گەڕاینەوە. هەر پرسیارێکت هەیە لێرەم.', at: now() }); t.m = t.m.slice(-MAX_KEEP); await putJ(env, k, t); return out(); }
  return J({ ok: false, err: 'unknown' }, 404);
}

// ---------- admin side ----------
export async function chatAdmin(env, path, body) {
  if (path === 'chats') return J({ ok: true, list: await getJ(env, 'chi', []), ai: !!(await aiKey(env)) });
  const uid = String(body.u || '');
  if (path === 'aikey') {
    const key = String(body.key || '').trim();
    if (!key) { await env.KV.delete('sys:aikey'); return J({ ok: true, off: true }); }
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: env.REXO_MODEL || 'claude-haiku-5-5', max_tokens: 5, messages: [{ role: 'user', content: 'سڵاو' }] }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); return J({ ok: false, err: 'bad_key', desc: (j.error && j.error.message) || String(r.status) }); }
    await env.KV.put('sys:aikey', key);
    return J({ ok: true });
  }
  if (!/^\d{1,20}$/.test(uid)) return J({ ok: false, err: 'uid' });
  const k = 'ch:' + uid, t = await getJ(env, k, { m: [], mode: 'rx' }), u = await getJ(env, 'u:' + uid, null);
  if (path === 'chat') return J({ ok: true, m: t.m, mode: t.mode, name: u && u.name, phone: u && u.phone ? '+' + u.phone : '' });
  if (path === 'chatreply') {
    const text = String(body.text || '').trim().slice(0, 1500);
    if (!text) return J({ ok: false, err: 'empty' });
    t.m.push({ f: 'team', x: text, at: now() }); t.newU = true; t.m = t.m.slice(-MAX_KEEP);
    await putJ(env, k, t);
    if (u) { await indexThread(env, u, t, false); await pushTo(env, u.dev, { id: 'rep-' + uid + '-' + Date.now(), kind: 'support', title: 'تیمی بایڕێکس وەڵامی دایتەوە', body: text.slice(0, 140), url: '#rexo' }); }
    return J({ ok: true, m: t.m });
  }
  if (path === 'chatdone') {
    t.mode = 'rx'; await putJ(env, k, t);
    const idx = await getJ(env, 'chi', []); const row = idx.find(r => r.u === uid); if (row) { row.open = false; await putJ(env, 'chi', idx); }
    return J({ ok: true });
  }
  return J({ ok: false, err: 'unknown' }, 404);
}
