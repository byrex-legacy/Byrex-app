// BYREX profile pictures.
// - The app shrinks the photo to 256x256 (webp or jpeg, at most ~90 KB) and sends it as a data URL.
// - Before it is saved, Workers AI (Llama 3.2 Vision) looks at it. Nudity, sexual content, ads/promotions
//   (phone numbers, links, handles, QR codes, channel or broker promos, signals), violence, drugs and hate are refused.
// - A person can change their picture 3 times a day. The owner can remove any picture and stop a person from setting one.
// - Pictures are kept in KV ("av:<uid>") and served from /api/av/img/<uid>?v=<version>.
import { acctOf } from './acct.js';

const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const getJ = async (env, k, d) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : d; };
const MODEL = '@cf/meta/llama-3.2-11b-vision-instruct';
const PER_DAY = 3, MAXB = 120000;
const WHY = ['NUDITY', 'SEXUAL', 'ADS', 'VIOLENCE', 'DRUGS', 'HATE'];

const PROMPT = `You are a strict content moderator for profile pictures in a public trading app used by families in Kurdistan.
Look at the image and answer with exactly ONE word from this list:
OK, NUDITY, SEXUAL, ADS, VIOLENCE, DRUGS, HATE.
- NUDITY: any naked or partly naked body, underwear or swimwear focus, exposed private parts.
- SEXUAL: sexual or suggestive poses, kissing, seductive content, sexual text.
- ADS: anything that promotes or advertises: phone numbers, websites or links, @handles, QR codes, Telegram/WhatsApp/Instagram promotions,
  a trading signal (buy/sell with entry, stop loss, take profit), a broker or forex/crypto channel promotion, logos with promotional text,
  screenshots of profits or trading accounts used as promotion.
- VIOLENCE: weapons aimed at people, blood, gore, killing.
- DRUGS: drugs, drug use, alcohol focus.
- HATE: hate symbols, extremist flags or symbols, insults.
- OK: everything else, e.g. a normal photo of a person, a face, a group, an animal, a car, nature, a city, art, a plain logo without promotional text, a simple chart without contact details.
Answer with one word only.`;

async function judge(env, bytes, mime, b64) {
  if (!env.AI) return { err: 'not_ready' };
  const arr = [...bytes];
  const runA = () => env.AI.run(MODEL, { messages: [{ role: 'user', content: PROMPT }], image: arr, max_tokens: 5, temperature: 0 });
  const runB = () => env.AI.run(MODEL, { messages: [{ role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: `data:${mime};base64,${b64}` } }] }], max_tokens: 5, temperature: 0 });
  let r, lastErr = '';
  for (const run of [runA, runB]) {
    try { r = await run(); break; } catch (e) {
      lastErr = String(e && e.message || e);
      // the Meta license must be accepted once per account
      if (/agree|licen/i.test(lastErr)) { try { await env.AI.run(MODEL, { prompt: 'agree' }); r = await run(); break; } catch (e2) { lastErr = String(e2 && e2.message || e2); } }
    }
  }
  if (!r) return { err: 'ai', desc: lastErr.slice(0, 200) };
  const out = String(r.response || r.result || '').toUpperCase();
  const hit = WHY.find(w => out.includes(w));
  if (hit) return { bad: hit.toLowerCase() };
  if (out.includes('OK')) return { ok: true };
  return { err: 'ai', desc: 'unclear: ' + out.slice(0, 60) };
}

function parseImg(s) {
  const m = /^data:(image\/(webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(String(s || ''));
  if (!m) return null;
  const bin = atob(m[3]); if (bin.length > MAXB || bin.length < 200) return null;
  const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { mime: m[1], b64: m[3], bytes };
}

// a picture id that does not show the Telegram id
export async function avId(uid) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('byrex-av:' + uid)))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join(''); }
async function isOwner(env, u) { return !!(u && u.owner && u.id === await env.KV.get('sys:owner')); }

export async function avatarApi(env, req, sub, readToken) {
  // public: the picture itself (versioned URL, cached for a long time)
  if (sub.startsWith('img/') && req.method === 'GET') {
    const aid = sub.slice(4).replace(/[^0-9a-f]/g, '').slice(0, 16);
    const v = aid && await env.KV.get('av:' + aid, 'json');
    if (!v) return new Response('', { status: 404, headers: { 'cache-control': 'public, max-age=300' } });
    const bin = atob(v.b64), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Response(bytes, { headers: { 'content-type': v.mime, 'cache-control': 'public, max-age=31536000, immutable' } });
  }
  if (req.method !== 'POST') return J({ ok: false, err: 'method' }, 405);
  const b = await req.json().catch(() => ({}));
  const u = await acctOf(env, b.sess, b.dev, readToken);
  if (!u) return J({ ok: false, err: 'login' });
  const own = await isOwner(env, u);

  if (sub === 'set') {
    if (!own && await env.KV.get('avban:' + u.id)) return J({ ok: false, err: 'blocked' });
    const img = parseImg(b.img);
    if (!img) return J({ ok: false, err: 'bad_img' });
    const day = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10), ck = 'avc:' + u.id + ':' + day, n = +(await env.KV.get(ck) || 0);
    if (!own && n >= PER_DAY) return J({ ok: false, err: 'limit' });
    await env.KV.put(ck, String(n + 1), { expirationTtl: 2 * 864e2 });
    const j = own ? { ok: true } : await judge(env, img.bytes, img.mime, img.b64);
    if (j.err) return J({ ok: false, err: j.err === 'not_ready' ? 'not_ready' : 'try_later' });
    if (j.bad) {
      // keep a record for the owner (no picture is kept)
      const log = await getJ(env, 'avrej', []); log.unshift({ uid: u.id, n: u.name || '', why: j.bad, at: new Date().toISOString() });
      await env.KV.put('avrej', JSON.stringify(log.slice(0, 100)));
      return J({ ok: false, err: 'refused', why: j.bad });
    }
    const ver = Date.now().toString(36);
    const aid = await avId(u.id);
    await env.KV.put('av:' + aid, JSON.stringify({ mime: img.mime, b64: img.b64, v: ver }));
    const ur = await getJ(env, 'u:' + u.id, null); if (ur) { ur.av = aid + '.' + ver; await env.KV.put('u:' + u.id, JSON.stringify(ur)); }
    const log = await getJ(env, 'avlog', []); log.unshift({ uid: u.id, n: u.name || '', av: aid + '.' + ver, at: new Date().toISOString() });
    await env.KV.put('avlog', JSON.stringify(log.filter((x, i, a) => a.findIndex(y => y.uid === x.uid) === i).slice(0, 100)));
    return J({ ok: true, av: aid + '.' + ver });
  }
  if (sub === 'del') {
    await env.KV.delete('av:' + await avId(u.id));
    const ur = await getJ(env, 'u:' + u.id, null); if (ur) { delete ur.av; await env.KV.put('u:' + u.id, JSON.stringify(ur)); }
    return J({ ok: true });
  }
  if (sub === 'me') return J({ ok: true, av: (await getJ(env, 'u:' + u.id, {})).av || '', blocked: !!(await env.KV.get('avban:' + u.id)) });

  if (!own) return J({ ok: false, err: 'not_owner' });
  if (sub === 'recent') return J({ ok: true, list: await getJ(env, 'avlog', []), refused: await getJ(env, 'avrej', []) });
  if (sub === 'remove') {
    const uid = String(b.uid || '').replace(/[^0-9]/g, ''); if (!uid) return J({ ok: false, err: 'uid' });
    await env.KV.delete('av:' + await avId(uid));
    const ur = await getJ(env, 'u:' + uid, null); if (ur) { delete ur.av; await env.KV.put('u:' + uid, JSON.stringify(ur)); }
    if (b.block) await env.KV.put('avban:' + uid, '1');
    const log = (await getJ(env, 'avlog', [])).filter(x => x.uid !== uid); await env.KV.put('avlog', JSON.stringify(log));
    return J({ ok: true });
  }
  if (sub === 'unblock') { await env.KV.delete('avban:' + String(b.uid || '')); return J({ ok: true }); }
  return J({ ok: false, err: 'unknown' }, 404);
}
