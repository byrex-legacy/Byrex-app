// BYREX public chat («ترەیدەرانی بایڕێکس»): one room where signed-in users talk with each other.
// Each room is one KV key with its last messages. The owner can delete a message and mute a user.
// Rules: 300 characters, one message every 5 seconds, no links or @handles (except the owner).
import { acctOf } from './acct.js';

const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const getJ = async (env, k, d) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : d; };
const ROOMS = ['all'], KEEP = 150, MAXLEN = 300, GAP = 5000;
const LINK = /(https?:\/\/|www\.|t\.me|telegram\.me|wa\.me|instagram\.com|[a-z0-9-]+\.(com|net|org|io|me|app|krd|xyz)\b|@[a-z0-9_]{4,})/i;
const last = new Map(); // uid -> time of last message (per worker instance; the room itself is also checked)

async function isOwner(env, u) { return !!(u && u.owner && u.id === await env.KV.get('sys:owner')); }
const pub = (m, me) => ({ id: m.id, n: m.n, o: m.o || 0, x: m.x, at: m.at, me: m.u === me ? 1 : 0, u: m.u });

export async function roomApi(env, req, sub, readToken) {
  const b = await req.json().catch(() => ({}));
  const room = ROOMS.includes(b.room) ? b.room : 'all', key = 'rm:' + room;
  const u = await acctOf(env, b.sess, b.dev, readToken);
  if (!u) return J({ ok: false, err: 'login' });
  const own = await isOwner(env, u);

  if (sub === 'list') {
    const R = await getJ(env, key, []);
    const muted = await env.KV.get('rmute:' + u.id);
    return J({ ok: true, m: R.map(m => pub(m, u.id)).map(m => own ? m : { ...m, u: undefined }), muted: !!muted, owner: own });
  }

  if (sub === 'send') {
    let x = String(b.text || '').replace(/\s+/g, ' ').trim();
    if (!x) return J({ ok: false, err: 'empty' });
    if (x.length > MAXLEN) return J({ ok: false, err: 'long' });
    if (!own && await env.KV.get('rmute:' + u.id)) return J({ ok: false, err: 'muted' });
    if (!own && LINK.test(x)) return J({ ok: false, err: 'link' });
    const R = await getJ(env, key, []), now = Date.now();
    const mine = [...R].reverse().find(m => m.u === u.id);
    if (!own && ((last.get(u.id) || 0) > now - GAP || (mine && Date.parse(mine.at) > now - GAP))) return J({ ok: false, err: 'slow' });
    last.set(u.id, now);
    const name = String(u.name || 'ترەیدەر').split(' ').slice(0, 2).join(' ').slice(0, 24);
    R.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), u: u.id, n: own ? 'BYREX' : name, o: own ? 1 : 0, x, at: new Date(now).toISOString() });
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
