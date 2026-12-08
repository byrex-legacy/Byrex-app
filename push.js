// BYREX notifications (Web Push, no outside service).
// - The app subscribes with the browser's push service; subscriptions are kept in KV under "ps:<id>".
// - Messages carry no payload: the phone is woken up and the service worker asks /api/push/latest what to show.
//   (No payload = no encryption needed; the lock screen text is the same for everyone, never Pro levels.)
// - Every message is also kept in a list (/api/push/list) for the notifications page in the app.
// - Sending runs in the 5-minute cron, 40 phones per run (Workers free plan limit is 50 outgoing requests per run).
// - What gets sent: a trading-psychology quote every day at 09:00 Iraq time, a new gold analysis,
//   and a reminder 30 minutes before NFP, CPI and FOMC.

import { QUOTES } from './quotes_psy.js';

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const kget = async (env, k, d) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : d; };
const kput = (env, k, v) => env.KV.put(k, JSON.stringify(v));
const PER_RUN = 40;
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
async function addMessage(env, m) {
  const log = await kget(env, 'push:log', []);
  if (log.some(x => x.id === m.id)) return;
  m.at = new Date().toISOString();
  log.unshift(m);
  await kput(env, 'push:log', log.slice(0, 40));
  const q = await kget(env, 'push:q', []);
  q.push({ id: m.id, cursor: null });
  await kput(env, 'push:q', q);
}

async function sendBatch(env) {
  const q = await kget(env, 'push:q', []);
  if (!q.length) return;
  const job = q[0];
  const page = await env.KV.list({ prefix: 'ps:', cursor: job.cursor || undefined, limit: PER_RUN });
  await Promise.all(page.keys.map(async k => {
    const sub = await kget(env, k.name, null);
    if (!sub) return;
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

// called from the 5-minute cron
export async function pushTick(env, now = Date.now()) {
  const d = iq(now), day = d.toISOString().slice(0, 10);
  // 1) daily quote at 09:00 Iraq time
  if (d.getUTCHours() === 9 && d.getUTCMinutes() < 10) {
    const n = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5);
    const qt = QUOTES[n % QUOTES.length];
    await addMessage(env, { id: 'quote-' + day, kind: 'quote', title: 'قسەی ئەمڕۆ', body: `«${qt.ku}» ${qt.by}`, url: '#inbox' });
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
        await addMessage(env, { id: 'ana-' + an.id, kind: 'analysis', title: 'شیکاری نوێی زێڕ', body: `شیکارییەکی نوێ دانرا (${an.tf || ''}): ${BIAS[an.bias] || ''}. بیکەرەوە و ئاستەکان ببینە`, url: '#analysis' });
      }
    }
    for (const n of j.news || []) {
      if (!['NFP', 'CPI', 'FOMC'].includes(n.kind)) continue;
      const left = Date.parse(n.at) - now;
      if (left > 25 * 6e4 && left <= 40 * 6e4) {
        await addMessage(env, { id: 'news-' + n.id, kind: 'news', title: `${n.name} لە نیو کاتژمێری تردا`,
          body: n.pred ? 'پێشبینیمان بۆ زێڕ ئامادەیە بۆ ئەندامانی پڕۆ. ئامادە بە، بازاڕ دەجووڵێت' : 'ئامادە بە، بازاڕ دەجووڵێت', url: '#news' });
      }
    }
  } catch (e) {}
  // 4) send
  await sendBatch(env);
}

// ---------- HTTP endpoints for the app ----------
export async function pushApi(env, req, path) {
  const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  if (path === 'key') return json({ ok: true, key: (await vapid(env)).pub });
  if (path === 'latest') { const log = await kget(env, 'push:log', []); return json({ ok: true, m: log[0] || null }); }
  if (path === 'list') { const log = await kget(env, 'push:log', []); return json({ ok: true, list: log.slice(0, 30) }); }
  if ((path === 'sub' || path === 'unsub') && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const ep = b && b.sub && b.sub.endpoint;
    if (!ep || !/^https:\/\//.test(ep) || ep.length > 800) return json({ ok: false, err: 'bad' }, 400);
    const id = 'ps:' + await subId(ep);
    if (path === 'sub') await kput(env, id, { endpoint: ep, t: Date.now() });
    else await env.KV.delete(id);
    return json({ ok: true });
  }
  return json({ ok: false, err: 'unknown' }, 404);
}

export async function pushStats(env) {
  const page = await env.KV.list({ prefix: 'ps:', limit: 1000 });
  return { subs: page.keys.length + (page.list_complete ? 0 : 1000), log: (await kget(env, 'push:log', [])).slice(0, 5), queue: (await kget(env, 'push:q', [])).length };
}
