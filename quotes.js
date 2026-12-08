// Live world prices for the app (/api/quotes), refreshed at most every 30 seconds per Cloudflare location.
// Gold and silver: real-time spot (gold-api.com, Swissquote as backup). Yahoo only has metal futures,
// so their daily change and sparkline come from the futures shifted by the futures-spot gap.
// Others from Yahoo: EUR/USD, BTC, ETH real-time; DXY and Nasdaq futures about 10 minutes late.
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };
const LIST = [['XAUUSD', 'GC=F', 'XAU'], ['XAGUSD', 'SI=F', 'XAG'], ['EURUSD', 'EURUSD=X'], ['DXY', 'DX-Y.NYB', null, 10],
  ['BTCUSD', 'BTC-USD'], ['ETHUSD', 'ETH-USD'], ['NAS100', 'NQ=F', null, 10]];
const TTL = 30;

async function getJSON(url, ms = 6000) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(url.split('/')[2] + ' ' + r.status);
  return r.json();
}
async function spot(metal) {
  try {
    const j = await getJSON('https://api.gold-api.com/price/' + metal, 4000);
    if (+j.price > 0) return +j.price;
  } catch (e) {}
  const j = await getJSON(`https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/${metal}/USD`, 4000);
  const sp = j[0].spreadProfilePrices[0];
  return (sp.bid + sp.ask) / 2;
}
async function one([sym, ysym, metal, delay]) {
  const j = await getJSON(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ysym)}?range=1d&interval=5m`);
  const r = j.chart.result[0], m = r.meta;
  let closes = (r.indicators.quote[0].close || []).filter(c => c != null);
  let p = m.regularMarketPrice ?? closes[closes.length - 1], prev = m.chartPreviousClose ?? m.previousClose, src = ysym;
  if (metal && p) {
    try {
      const s = await spot(metal), b = p - s;
      if (Math.abs(b) < 0.05 * s) { p = s; prev = prev != null ? prev - b : prev; closes = closes.map(c => c - b); src = 'spot'; }
    } catch (e) {}
  }
  const step = Math.max(1, Math.floor(closes.length / 40));
  const q = { sym, src, p, prev, chg: p && prev ? +((p / prev - 1) * 100).toFixed(3) : null, t: m.regularMarketTime,
    spark: closes.filter((_, i) => i % step === 0).slice(-40).map(c => +c.toFixed(5)) };
  if (delay) q.delay = delay;
  return q;
}

export async function liveQuotes(req, ctx) {
  const cache = caches.default, key = new Request(new URL('/api/quotes?c=1', req.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const res = await Promise.allSettled(LIST.map(one));
  const q = res.filter(x => x.status === 'fulfilled').map(x => x.value);
  const body = JSON.stringify({ updated: new Date().toISOString().slice(0, 19) + 'Z', live: true, q });
  const resp = new Response(body, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${TTL}`, 'access-control-allow-origin': '*' } });
  if (q.length) ctx.waitUntil(cache.put(key, resp.clone()));
  return resp;
}
