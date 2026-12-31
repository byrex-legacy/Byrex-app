// BYREX notifications (Web Push, no outside service).
// - The app subscribes with the browser's push service; subscriptions are kept in KV under "ps:<id>".
// - Messages carry no payload: the phone is woken up and the service worker asks /api/push/latest what to show.
//   (No payload = no encryption needed; the lock screen text is the same for everyone, never Pro levels.)
// - Every message is also kept in a list (/api/push/list) for the notifications page in the app.
// - Sending runs in the 5-minute cron, 40 phones per run (Workers free plan limit is 50 outgoing requests per run).
// - What gets sent: a trading-psychology quote every day at 09:00 Iraq time, a new gold analysis,
//   and a reminder 30 minutes before NFP, CPI and FOMC.

import { QUOTES } from './quotes_psy.js';
import { tellOwner } from './acct.js';

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const kget = async (env, k, d) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : d; };
const kput = (env, k, v) => env.KV.put(k, JSON.stringify(v));
const PER_RUN = 30; // the trade watcher also uses a few of the 50 outgoing requests per run
const CONTENT = 'https://raw.githubusercontent.com/byrex-legacy/Byrex-app/content/data.json';

// ---------- VAPID keys (created once, kept in KV) ----------
async function vapid(env) {
  let v = await kget(env, 'sys:vapid', null);
  if (!v) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    v = { priv: await crypto.subtle.exportKey('jwk', kp.privateKey), pub: b64u(await crypto.subtle.exportKey('raw', kp.publicKey)) };
    await kput(env, 'sys:vapid', v);
  }
  return v;
}
async function vapidHeader(env, endpoint) {
  const v = await vapid(env);
  const key = await crypto.subtle.importKey('jwk', v.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://byrex.byrexteam.workers.dev' })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
}
const subId = async endpoint => b64u(await crypto.subtle.digest('SHA-256', enc.encode(endpoint))).slice(0, 22);

// ---------- messages ----------
// the owner can remove a message from the notifications page (it stays removed)
// ids of removed messages are remembered, so nothing can ever send a removed message again
export async function pushDel(env, id) {
  const gone = await kget(env, 'push:gone', []);
  if (!gone.includes(id)) await kput(env, 'push:gone', [id, ...gone].slice(0, 300));
  const log = await kget(env, 'push:log', []);
  await kput(env, 'push:log', log.filter(m => m.id !== id));
  const q = await kget(env, 'push:q', []);
  await kput(env, 'push:q', q.filter(m => (m.id || (m.m && m.m.id)) !== id));
  return { ok: true };
}

export async function addMessage(env, m) {
  const log = await kget(env, 'push:log', []);
  if (log.some(x => x.id === m.id)) return;
  if ((await kget(env, 'push:gone', [])).includes(m.id)) return; // the owner removed it
  m.at = new Date().toISOString();
  log.unshift(m);
  await kput(env, 'push:log', log.slice(0, 40));
  const q = await kget(env, 'push:q', []);
  q.push({ id: m.id, kind: m.kind === 'week' ? 'review' : m.kind, cursor: null });
  await kput(env, 'push:q', q);
}

const LOCKED = false; // true = only the owner's phone gets notifications (app closed to the public)

// The push itself carries no text, the phone asks what to show. While a round is being sent the answer is THAT message, not
// simply the newest one (two messages added together used to show the newer one twice). "more" = other recent messages this
// phone may show instead when it has already shown that one.
async function current(env, sub) {
  const log = await kget(env, 'push:log', []), cur = await kget(env, 'push:cur', null), now = Date.now();
  const off = (sub && sub.off) || [], ok = m => !off.includes(m.kind === 'week' ? 'review' : m.kind);
  const loc = m => { const t = m && sub && sub.lang && m.i18n && m.i18n[sub.lang]; return t ? { ...m, ...t, i18n: undefined } : m; };
  const m = (cur && now - cur.at < 4 * 6e4 && log.find(x => x.id === cur.id)) || log[0] || null;
  const more = log.filter(x => m && x.id !== m.id && now - Date.parse(x.at) < 36e5 && ok(x)).slice(0, 4);
  return { ok: true, m: loc(m), more: more.map(loc), lang: sub && sub.lang };
}

async function sendBatch(env) {
  const q = await kget(env, 'push:q', []);
  if (!q.length) return;
  const job = q[0];
  await kput(env, 'push:cur', { id: job.id, at: Date.now() }); // which message this round of sending is about
  const page = await env.KV.list({ prefix: 'ps:', cursor: job.cursor || undefined, limit: PER_RUN });
  // app closed for now (LOCKED): only the owner's phone gets notifications
  const oid = LOCKED && await env.KV.get('sys:owner'), odev = oid && ((await kget(env, 'u:' + oid, null)) || {}).dev;
  await Promise.all(page.keys.map(async k => {
    const sub = await kget(env, k.name, null);
    if (!sub) return;
    if (LOCKED && (!odev || sub.dev !== odev)) return;
    if (job.kind && (sub.off || []).includes(job.kind)) return; // this phone turned that kind off in Settings
    try {
      const r = await fetch(sub.endpoint, { method: 'POST', headers: { TTL: '21600', Urgency: 'normal', Authorization: await vapidHeader(env, sub.endpoint), 'Content-Length': '0' } });
      if (r.status === 404 || r.status === 410) await env.KV.delete(k.name); // phone unsubscribed
    } catch (e) {}
  }));
  if (page.list_complete) q.shift(); else job.cursor = page.cursor;
  await kput(env, 'push:q', q);
}

const iq = t => new Date(t + 3 * 3600e3);
const BIAS = { up: 'بەرزبوونەوە', down: 'دابەزین', range: 'جووڵەی ناو مەودا' };
const BIAS_AR = { up: 'صعود', down: 'هبوط', range: 'حركة ضمن نطاق' }, BIAS_EN = { up: 'up', down: 'down', range: 'moving in a range' };

const PNM = { XAUUSD: ['زێڕ', 'الذهب', 'Gold'], XAGUSD: ['زیو', 'الفضة', 'Silver'], NAS100: ['نازداک', 'ناسداك', 'Nasdaq'], US30: ['داو جۆنز', 'داو جونز', 'Dow Jones'],
  SPX500: ['S&P 500', 'S&P 500', 'S&P 500'], BTCUSD: ['بیتکۆین', 'بيتكوين', 'Bitcoin'], ETHUSD: ['ئیسیریۆم', 'إيثريوم', 'Ethereum'], DXY: ['دۆلار (DXY)', 'الدولار (DXY)', 'Dollar (DXY)'], USOIL: ['نەوت', 'النفط', 'Oil'] };
const pnm = s => PNM[s] || [s.slice(0, 3) + '/' + s.slice(3), s.slice(0, 3) + '/' + s.slice(3), s.slice(0, 3) + '/' + s.slice(3)];
const dm = t => { const x = iq(Date.parse(t)); return x.getUTCDate() + '/' + (x.getUTCMonth() + 1); };

// called from the 5-minute cron
const RISK = [
  { ku: 'لە هەر مامەڵەیەکدا تەنها 1% ی سەرمایەکەت بخەرە مەترسییەوە. یەک زەرەر هەرگیز کۆتایی نییە.',
    ar: 'في كل صفقة خاطر بـ 1% فقط من رأس مالك. خسارة واحدة لا تنهي حسابك.',
    en: 'Risk only 1% of your capital on any one trade. One loss never ends your account.' },
  { ku: 'پێش ئەوەی بچیتە ناو مامەڵەیەک، ستۆپەکەت دابنێ. ئەگەر ستۆپ دیار نەبێ، ئەوە ترەید کردن نییە.',
    ar: 'حدّد وقف الخسارة قبل أن تدخل. إذا لم يكن الوقف واضحًا، فهذا ليس تداولًا.',
    en: 'Set your stop before you enter. If the stop is not clear, that is not trading.' },
  { ku: 'دوای زەرەرێک یەکسەر مەگەڕێوە ناو بازاڕ. چاوەڕێی دەرفەتی داهاتوو بە.',
    ar: 'بعد الخسارة لا تعد إلى السوق فورًا. انتظر الفرصة التالية.',
    en: 'After a loss, do not go straight back in. Wait for the next setup.' },
  { ku: 'قەبارەی مامەڵەکەت بەپێی دووری ستۆپ دیاری بکە، نەک بەپێی ئەوەی چەند دڵنیایت.',
    ar: 'حدّد حجم صفقتك حسب مسافة الوقف، لا حسب مدى ثقتك.',
    en: 'Size your trade by the distance to your stop, not by how sure you feel.' },
  { ku: 'بە قازانجی بچووکی بەردەوام دوورتر دەچیت، نەک بە قازانجی گەورەی جار جارە.',
    ar: 'الثبات على أرباح صغيرة يوصلك أبعد من أرباح كبيرة متفرقة.',
    en: 'Small steady gains take you further than big occasional ones.' },
  { ku: 'هەرگیز ستۆپەکەت دوا مەخە. ئەگەر بازاڕ پێچەوانە بوو، دەربچۆ.',
    ar: 'لا تؤجّل وقف خسارتك أبدًا. إذا انقلب السوق، اخرج.',
    en: 'Never move your stop away. If the market turns against you, get out.' },
  { ku: 'دەرفەت لە بازاڕدا کەم نییە. ئەگەر یەکێکت لەدەست چوو، یەکێکی تر دێت.',
    ar: 'الفرص في السوق لا تنتهي. إن فاتتك واحدة، تأتي غيرها.',
    en: 'The market is not short of opportunities. Miss one and another comes.' },
];

export async function pushTick(env, now = Date.now()) {
  const d = iq(now), day = d.toISOString().slice(0, 10);
  // 1) daily quote at 09:00 Iraq time
  if (d.getUTCHours() === 9 && d.getUTCMinutes() < 10) {
    const n = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5);
    const qt = QUOTES[n % QUOTES.length];
    await addMessage(env, { id: 'quote-' + day, kind: 'quote', title: 'قسەی ئەمڕۆ', body: `«${qt.ku}» ${qt.by}`, url: '#inbox',
      i18n: { ar: { title: 'كلمة اليوم', body: `«${qt.ar}» ${qt.by_ar}` }, en: { title: "Today's quote", body: `“${qt.en}” ${qt.by_en}` } } });
  }
  // 1b) daily risk reminder at 08:00 Iraq time
  if (d.getUTCHours() === 8 && d.getUTCMinutes() < 10) {
    const n = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5);
    const r = RISK[n % RISK.length];
    await addMessage(env, { id: 'risk-' + day, kind: 'risk', title: 'ڕێکخستنی ڕیسک', body: r.ku, url: '#inbox',
      i18n: { ar: { title: 'إدارة المخاطر', body: r.ar }, en: { title: 'Risk management', body: r.en } } });
  }
  // 2) new analysis and 3) big news in 30 minutes (content written by the scheduled tasks)
  try {
    const j = await (await fetch(CONTENT + '?v=' + Math.floor(now / 6e4), { cf: { cacheTtl: 0 } })).json();
    const an = (j.analyses || []).slice().sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
    if (an) {
      const last = await env.KV.get('push:lastana');
      if (!last) await env.KV.put('push:lastana', an.id); // first run: remember, do not send
      else if (last !== an.id && now - Date.parse(an.created_at) < 12 * 3600e3) {
        await env.KV.put('push:lastana', an.id);
        await addMessage(env, { id: 'ana-' + an.id, kind: 'analysis', title: 'شیکاری نوێی زێڕ', body: `شیکارییەکی نوێ دانرا (${an.tf || ''}): ${BIAS[an.bias] || ''}. بیکەرەوە و ئاستەکان ببینە`, url: '#analysis',
          i18n: { ar: { title: 'تحليل جديد للذهب', body: `نُشر تحليل جديد (${an.tf || ''}): ${BIAS_AR[an.bias] || ''}. افتحه وشاهد المستويات` }, en: { title: 'New gold analysis', body: `A new analysis is up (${an.tf || ''}): ${BIAS_EN[an.bias] || ''}. Open it to see the levels` } } });
      }
    }
    // 2b) new analysis of another market (currencies, indices, silver...)
    const mk = (j.markets || []).slice().sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
    if (mk) {
      const lastm = await env.KV.get('push:lastmk');
      if (!lastm) await env.KV.put('push:lastmk', mk.id);
      else if (lastm !== mk.id && now - Date.parse(mk.created_at) < 12 * 3600e3) {
        await env.KV.put('push:lastmk', mk.id);
        const nm = pnm(mk.sym);
        await addMessage(env, { id: 'ana-' + mk.id, kind: 'analysis', title: `شیکاری نوێ: ${nm[0]}`, body: `${mk.tf ? mk.tf + ': ' : ''}${BIAS[mk.bias] || ''}. بیکەرەوە و ئاستەکان ببینە`, url: '#analysis',
          i18n: { ar: { title: `تحليل جديد: ${nm[1]}`, body: `${mk.tf ? mk.tf + ': ' : ''}${BIAS_AR[mk.bias] || ''}. افتحه وشاهد المستويات` }, en: { title: `New analysis: ${nm[2]}`, body: `${mk.tf ? mk.tf + ': ' : ''}${BIAS_EN[mk.bias] || ''}. Open it to see the levels` } } });
      }
    }
    // 2c) an analysis without a tracked trade has finished: say how it ended (tracked trades already send entry, targets and stop)
    {
      const seen = new Set(), LOG = await kget(env, 'push:log', []);
      for (const a of [...(j.analyses || []), ...(j.markets || []), ...(j.archive || [])]) {
        if (!a || !a.outcome || seen.has(a.id)) continue; seen.add(a.id);
        if (!['hit', 'miss', 'partial'].includes(a.outcome) || !a.outcome_at || now - Date.parse(a.outcome_at) > 36 * 3600e3) continue;
        if (await env.KV.get('tr:' + a.id)) continue;
        // it ended before we had published it: people never had it, so there is nothing to report
        const pub = LOG.find(x => x.id === 'ana-' + a.id);
        if (pub && Date.parse(pub.at) >= Date.parse(a.outcome_at) + 36e5) continue;
        const nm = pnm(a.sym), p = Math.abs(Math.round(+a.pips || 0)), when = dm(a.created_at), tf = a.tf ? a.tf + ' ' : '';
        const pk = p ? (a.outcome === 'miss' ? ` · −${p.toLocaleString('en-US')} پیپ` : ` · +${p.toLocaleString('en-US')} پیپ`) : '';
        const pa = p ? (a.outcome === 'miss' ? ` · −${p.toLocaleString('en-US')} نقطة` : ` · +${p.toLocaleString('en-US')} نقطة`) : '';
        const pe = p ? (a.outcome === 'miss' ? ` · −${p.toLocaleString('en-US')} pips` : ` · +${p.toLocaleString('en-US')} pips`) : '';
        const T = { hit: ['گەیشتە ئامانج ✅', 'وصل إلى الهدف ✅', 'hit the target ✅'], partial: ['بە بەشێک گەیشتە ئامانج', 'وصل إلى الهدف جزئياً', 'partly hit the target'], miss: ['ئەمجارە نەگەیشتە ئامانج', 'لم يصل إلى الهدف هذه المرة', 'did not reach the target this time'] }[a.outcome];
        await addMessage(env, { id: 'out-' + a.id, kind: 'review', title: `${nm[0]}: ${T[0]}`, body: `شیکاریی ${tf}ی ${when}${pk}. وردەکارییەکەی لە بەشی ئەنجامەکاندایە`, url: '#results',
          i18n: { ar: { title: `${nm[1]}: ${T[1]}`, body: `تحليل ${tf}بتاريخ ${when}${pa}. التفاصيل في قسم النتائج` }, en: { title: `${nm[2]}: ${T[2]}`, body: `${tf}analysis of ${when}${pe}. Details are in Results` } } });
      }
    }
    // 2d) announcements written by the scheduled tasks (e.g. year-end break): one notification each, within 2 days
    for (const a of j.announce || []) {
      if (!a || !a.id || !a.title || !a.at || now - Date.parse(a.at) > 48 * 3600e3 || Date.parse(a.at) > now + 6e4) continue;
      await addMessage(env, { id: 'ann-' + a.id, kind: 'news', title: a.title, body: a.body || '', url: a.url || '#analysis',
        i18n: { ar: { title: a.title_ar || a.title, body: a.body_ar || a.body || '' }, en: { title: a.title_en || a.title, body: a.body_en || a.body || '' } } });
    }
    // 2e) private alerts for the owner (sent once each on Telegram)
    for (const o of j.owner_alert || []) {
      if (!o || !o.id || !o.text || !o.at || now - Date.parse(o.at) > 72 * 3600e3) continue;
      if (await env.KV.get('oa:' + o.id)) continue;
      await env.KV.put('oa:' + o.id, '1', { expirationTtl: 30 * 86400 });
      await tellOwner(env, o.text).catch(() => false);
    }
    for (const n of j.news || []) {
      if (!['NFP', 'CPI', 'FOMC'].includes(n.kind)) continue;
      const left = Date.parse(n.at) - now;
      if (left > 25 * 6e4 && left <= 40 * 6e4) {
        const hp = n.pred || n.has_pred;
        await addMessage(env, { id: 'news-' + n.id, kind: 'news', title: `${n.name} لە نیو کاتژمێری تردا`,
          body: hp ? 'پێشبینیمان بۆ زێڕ ئامادەیە بۆ ئەندامانی پڕۆ. ئامادە بە، بازاڕ دەجووڵێت' : 'ئامادە بە، بازاڕ دەجووڵێت', url: '#news',
          i18n: { ar: { title: `${n.name_ar || n.name} بعد نصف ساعة`, body: hp ? 'توقعنا للذهب جاهز لأعضاء برو. استعد، السوق سيتحرك' : 'استعد، السوق سيتحرك' },
                  en: { title: `${n.name_en || n.name} in 30 minutes`, body: hp ? 'Our gold forecast is ready for Pro members. Get ready, the market will move' : 'Get ready, the market will move' } } });
      }
    }
    // after the news: tell people honestly whether our prediction was right (result is filled by the calendar task)
    for (const n of j.news || []) {
      if (!['NFP', 'CPI', 'FOMC'].includes(n.kind) || !(n.pred || n.has_pred) || !['hit', 'miss'].includes(n.result)) continue;
      if (now - Date.parse(n.at) > 36 * 3600e3) continue;
      // CPI and Core CPI come out together: one message for both
      await addMessage(env, { id: 'review-' + n.kind + '-' + n.at, kind: 'review', title: `${n.name}: ${n.result === 'hit' ? 'پێشبینییەکەمان سەرکەوتوو بوو' : 'ئەمجارە پێشبینییەکەمان نەهاتەدی'}`,
        body: `${n.act ? (n.kind === 'FOMC' ? `سوود بوو بە ${n.act}. ` : `ژمارەکە ${n.act} هات. `) : ''}وردەکارییەکەی لە بەشی ئەنجامدایە`, url: '#results',
        i18n: { ar: { title: `${n.name_ar || n.name}: ${n.result === 'hit' ? 'توقعنا نجح' : 'هذه المرة لم يتحقق توقعنا'}`, body: `${n.act ? (n.kind === 'FOMC' ? `أصبحت الفائدة ${n.act}. ` : `جاء الرقم ${n.act}. `) : ''}التفاصيل في قسم النتائج` },
                en: { title: `${n.name_en || n.name}: ${n.result === 'hit' ? 'our forecast was a hit' : 'this time our forecast did not come true'}`, body: `${n.act ? (n.kind === 'FOMC' ? `Rates are now ${n.act}. ` : `The figure came in at ${n.act}. `) : ''}Details are in the Results section` } } });
    }
    // 4) weekly summary, Friday 20:00 Iraq time: how our predictions and analyses did this week (hits and misses, honestly)
    if (d.getUTCDay() === 5 && d.getUTCHours() === 20 && d.getUTCMinutes() < 10) {
      const wk = now - 7 * 864e5, inWk = t => { const x = Date.parse(t); return x > wk && x <= now; };
      const preds = (j.news || []).filter(n => (n.pred || n.has_pred) && (n.result === 'hit' || n.result === 'miss') && inWk(n.at));
      const anas = [...(j.analyses || []), ...(j.markets || [])].filter(a => a.outcome && inWk(a.outcome_at));
      const parts = [];
      if (preds.length) parts.push(`پێشبینی هەواڵەکان: ${preds.filter(n => n.result === 'hit').length} لە ${preds.length} ڕاست ${preds.filter(n => n.result === 'hit').length > 1 ? 'بوون' : 'بوو'}`);
      if (anas.length) {
        const h = anas.filter(a => a.outcome === 'hit').length, p = anas.filter(a => a.outcome === 'partial').length, m = anas.filter(a => a.outcome === 'miss').length;
        parts.push('شیکارییەکان: ' + [h && `${h} ${h > 1 ? 'گەیشتنە' : 'گەیشتە'} ئامانج`, p && `${p} بە بەشێک ${p > 1 ? 'گەیشتن' : 'گەیشت'}`, m && `${m} ${m > 1 ? 'نەگەیشتنە' : 'نەگەیشتە'} ئامانج`].filter(Boolean).join('، '));
      }
      const pa = [], pe = [];
      if (preds.length) { const h = preds.filter(n => n.result === 'hit').length; pa.push(`توقعات الأخبار: ${h} من ${preds.length} نجحت`); pe.push(`News forecasts: ${h} of ${preds.length} were hits`); }
      if (anas.length) {
        const h = anas.filter(a => a.outcome === 'hit').length, p = anas.filter(a => a.outcome === 'partial').length, m = anas.filter(a => a.outcome === 'miss').length;
        pa.push('التحليلات: ' + [h && `${h} وصلت الهدف`, p && `${p} وصلت جزئياً`, m && `${m} لم تصل إلى الهدف`].filter(Boolean).join('، '));
        pe.push('Analyses: ' + [h && `${h} hit the target`, p && `${p} partly`, m && `${m} did not reach the target`].filter(Boolean).join(', '));
      }
      if (parts.length) await addMessage(env, { id: 'week-' + day, kind: 'week', title: 'کورتەی ئەم هەفتەیە', body: parts.join(' · '), url: '#results',
        i18n: { ar: { title: 'ملخص هذا الأسبوع', body: pa.join(' · ') }, en: { title: 'This week in short', body: pe.join(' · ') } } });
    }
  } catch (e) {}
  // 5) send
  await sendBatch(env);
}

// ---------- HTTP endpoints for the app ----------
export async function pushApi(env, req, path) {
  const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  if (path === 'key') return json({ ok: true, key: (await vapid(env)).pub });
  if (path === 'latest') {
    // a personal message for this phone (support replies) comes first, then the shared one
    if (req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (b && typeof b.ep === 'string' && /^https:\/\//.test(b.ep)) {
        const sid = await subId(b.ep), pm = await kget(env, 'pm:' + sid, null), sub = await kget(env, 'ps:' + sid, null);
        if (pm) { await env.KV.delete('pm:' + sid); return json({ ok: true, m: pm, lang: sub && sub.lang }); }
        return json(await current(env, sub));
      }
    }
    return json(await current(env, null));
  }
  if (path === 'list') { const log = await kget(env, 'push:log', []); return json({ ok: true, list: log.slice(0, 30) }); }
  if ((path === 'sub' || path === 'unsub' || path === 'prefs') && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const ep = b && b.sub && b.sub.endpoint;
    if (!ep || !/^https:\/\//.test(ep) || ep.length > 800) return json({ ok: false, err: 'bad' }, 400);
    const id = 'ps:' + await subId(ep);
    const KINDS = ['quote', 'risk', 'analysis', 'news', 'review', 'trade'];
    const off = Array.isArray(b.off) ? b.off.filter(k => KINDS.includes(k)) : null;
    if (path === 'sub') {
      const old = await kget(env, id, {});
      await kput(env, id, { endpoint: ep, t: Date.now(), off: off || old.off || [], dev: typeof b.dev === 'string' ? b.dev.slice(0, 64) : old.dev, lang: ['ar', 'en'].includes(b.lang) ? b.lang : (b.lang === 'ku' ? undefined : old.lang) });
      if (typeof b.dev === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(b.dev)) await env.KV.put('psd:' + b.dev, id.slice(3));
    }
    else if (path === 'prefs') { const old = await kget(env, id, null); if (old) await kput(env, id, { ...old, off: off || [] }); }
    else await env.KV.delete(id);
    return json({ ok: true });
  }
  return json({ ok: false, err: 'unknown' }, 404);
}

export async function pushStats(env) {
  const page = await env.KV.list({ prefix: 'ps:', limit: 1000 });
  return { subs: page.keys.length + (page.list_complete ? 0 : 1000), log: (await kget(env, 'push:log', [])).slice(0, 5), queue: (await kget(env, 'push:q', [])).length };
}

// a push for one phone only (e.g. a support reply); returns false when that phone has no notifications
export async function pushTo(env, dev, m) {
  const sid = dev && await env.KV.get('psd:' + dev);
  const sub = sid && await kget(env, 'ps:' + sid, null);
  if (!sub) return false;
  await env.KV.put('pm:' + sid, JSON.stringify({ ...m, at: new Date().toISOString() }), { expirationTtl: 86400 });
  try {
    const r = await fetch(sub.endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', Authorization: await vapidHeader(env, sub.endpoint), 'Content-Length': '0' } });
    if (r.status === 404 || r.status === 410) { await env.KV.delete('ps:' + sid); return false; }
    return r.ok;
  } catch (e) { return false; }
}
