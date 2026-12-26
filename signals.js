// BYREX gold signals: private forward test.
// System (chosen from a 3-year backtest, research branch, research/backtest_v2.py and follow-up tests):
//   - Two windows a day, each gives at most one signal:
//       A: 13:00-16:00 Iraq time.
//       B: New York. Plan made at 08:00 New York time, entries only from 09:00 New York until 19:00 Iraq time.
//   - Trend: 1-hour EMA50 above EMA200 = buys only, below = sells only (measured at the window start).
//   - Level: nearest unfilled 1-hour fair value gap (last 48 hours) on the trend side of price at the window start.
//   - Entry: first 5-minute candle that touches the level and closes back on the trend side.
//   - Stop: 10 pips beyond that candle's wick, at least 70 pips. Skip the candle if the stop would be over 100 pips.
//   - Exit: 50% closed at 1:1 and the stop moves to entry, 25% at 1:2, 25% at 1:3. At most 24 hours (288 candles).
//   - No trade if the entry candle is within 1 hour of NFP, CPI or FOMC.
//   - Each signal also records the fundamental score (DXY, US 10Y yield, VIX over 5 days) for later comparison only.
// 1 pip = $0.10. Results include 3 pips of spread per trade.

import { BUILD_TD_KEY } from './pass.gen.js';

export const PIP = 0.1, SPREAD = 3;
// Twelve Data key: runtime secret, or the build secret passed in by tools/setpass.mjs
export const tdKey = env => env.TD_KEY || BUILD_TD_KEY || '';

// Official release dates (New York time). NFP and CPI at 08:30, FOMC decision at 14:00.
// Sources: bls.gov/schedule (2024-2027), federalreserve.gov FOMC calendars. October 2025 NFP and CPI were cancelled.
const NFP = ['2024-01-05','2024-02-02','2024-03-08','2024-04-05','2024-05-03','2024-06-07','2024-07-05','2024-08-02','2024-09-06','2024-10-04','2024-11-01','2024-12-06',
  '2025-01-10','2025-02-07','2025-03-07','2025-04-04','2025-05-02','2025-06-06','2025-07-03','2025-08-01','2025-09-05','2025-11-20','2025-12-16',
  '2026-01-09','2026-02-11','2026-03-06','2026-04-03','2026-05-08','2026-06-05','2026-07-02','2026-08-07','2026-09-04','2026-10-02','2026-11-06','2026-12-04',
  '2027-01-08','2027-02-05','2027-03-05'];
const CPI = ['2024-01-11','2024-02-13','2024-03-12','2024-04-10','2024-05-15','2024-06-12','2024-07-11','2024-08-14','2024-09-11','2024-10-10','2024-11-13','2024-12-11',
  '2025-01-15','2025-02-12','2025-03-12','2025-04-10','2025-05-13','2025-06-11','2025-07-15','2025-08-12','2025-09-11','2025-10-24','2025-12-18',
  '2026-01-13','2026-02-13','2026-03-11','2026-04-10','2026-05-12','2026-06-10','2026-07-14','2026-08-12','2026-09-11','2026-10-14','2026-11-10','2026-12-10',
  '2027-01-13','2027-02-11','2027-03-10'];
const FOMC = ['2024-01-31','2024-03-20','2024-05-01','2024-06-12','2024-07-31','2024-09-18','2024-11-07','2024-12-18',
  '2025-01-29','2025-03-19','2025-05-07','2025-06-18','2025-07-30','2025-09-17','2025-10-29','2025-12-10',
  '2026-01-28','2026-03-18','2026-04-29','2026-06-17','2026-07-29','2026-09-16','2026-10-28','2026-12-09',
  '2027-01-27','2027-03-17'];
export const NEWS_LAST_DAY = '2027-03-17';

// ---------- New York time helpers ----------
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' });
const nyCache = new Map();
export function ny(t) {
  const k = Math.floor(t / 60e3);
  let v = nyCache.get(k);
  if (!v) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map(x => [x.type, x.value]));
    v = { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute, wd: p.weekday };
    if (nyCache.size > 50000) nyCache.clear();
    nyCache.set(k, v);
  }
  return v;
}
// offset of New York from UTC at time t, in ms (negative)
function nyOffset(t) {
  const n = ny(t);
  const local = Date.UTC(+n.date.slice(0, 4), +n.date.slice(5, 7) - 1, +n.date.slice(8, 10), Math.floor(n.min / 60), n.min % 60);
  return local - Math.floor(t / 60e3) * 60e3;
}
function nyToUtc(day, hh, mm) {
  const guess = Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), hh, mm);
  return guess - nyOffset(guess + 5 * 3600e3);
}
let NEWS = null;
function newsTimes() {
  if (!NEWS) NEWS = [...NFP, ...CPI].map(d => nyToUtc(d, 8, 30)).concat(FOMC.map(d => nyToUtc(d, 14, 0)));
  return NEWS;
}
export const nearNews = t => newsTimes().some(n => Math.abs(t - n) <= 3600e3);

// window: 08:00 New York until 19:00 Iraq (16:00 UTC), weekdays
export function inWindow(t) {
  const n = ny(t);
  return n.min >= 480 && n.min < 720 && new Date(t).getUTCHours() < 16 && n.wd !== 'Sat' && n.wd !== 'Sun';
}

function ema(vals, n) {
  const k = 2 / (n + 1), out = [];
  let e = null;
  for (const v of vals) { e = e === null ? v : e + k * (v - e); out.push(e); }
  return out;
}

// ---------- the system ----------
const iqHour = t => (new Date(t).getUTCHours() + 3) % 24;
const iqDate = t => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);
const iqWeekday = t => new Date(t + 3 * 3600e3).getUTCDay(); // 0 Sunday ... 6 Saturday
export const WINDOWS = {
  A: { key: iqDate, inWin: t => { const h = iqHour(t), w = iqWeekday(t); return h >= 13 && h < 16 && w >= 1 && w <= 5; }, entryOk: () => true },
  B: { key: t => ny(t).date, inWin: inWindow, entryOk: t => ny(t).min >= 540 }
};

// h1, m5: arrays of {t (bar start, ms UTC), o, h, l, c}, oldest first, complete bars only.
// Returns the window's plan once its first 5-minute bar is complete, or null before that.
export function dayPlan(h1, m5, day, w = 'B') {
  const W = WINDOWS[w];
  const ws = m5.findIndex(b => W.inWin(b.t) && W.key(b.t) === day);
  if (ws < 0) return null;
  const wsT = m5[ws].t, hourStart = wsT - (wsT % 3600e3);
  const H = h1.filter(b => b.t < hourStart);
  if (H.length < 210) return { day, w, skip: 'not_enough_history' };
  const closes = H.map(b => b.c);
  const e50 = ema(closes, 50), e200 = ema(closes, 200);
  const h = H.length;
  const bias = e50[h - 1] > e200[h - 1] ? 1 : -1;
  const ref = m5[ws].o;
  let best = null;
  for (let k = Math.max(2, h - 48); k < h; k++) {
    if (bias === 1 && H[k].l > H[k - 2].h) {
      const top = H[k].l, bottom = H[k - 2].h;
      let open = true;
      for (let m = k + 1; m < h; m++) if (!(H[m].l > bottom)) { open = false; break; }
      if (top < ref && open && (best === null || top > best)) best = top;
    }
    if (bias === -1 && H[k].h < H[k - 2].l) {
      const bottom = H[k].h, top = H[k - 2].l;
      let open = true;
      for (let m = k + 1; m < h; m++) if (!(H[m].h < top)) { open = false; break; }
      if (bottom > ref && open && (best === null || bottom < best)) best = bottom;
    }
  }
  const plan = { day, w, bias, ref, ws: wsT, ema50: +e50[h - 1].toFixed(2), ema200: +e200[h - 1].toFixed(2) };
  if (best === null || (bias === 1 && !(best < ref - 0.5)) || (bias === -1 && !(best > ref + 0.5))) plan.skip = 'no_level';
  else plan.level = best;
  return plan;
}

// Looks for the entry candle. Returns {trade} | {skip} | {wait: true}
export function findEntry(plan, m5) {
  if (plan.skip) return { skip: plan.skip };
  const W = WINDOWS[plan.w || 'B'];
  const lv = plan.level, d = plan.bias;
  for (const b of m5) {
    if (b.t < plan.ws) continue;
    if (!W.inWin(b.t) || W.key(b.t) !== plan.day) return { skip: 'no_entry' }; // window over
    if (!W.entryOk(b.t)) continue;
    const touched = d === 1 ? b.l <= lv && b.c > lv : b.h >= lv && b.c < lv;
    if (!touched) continue;
    const risk = (d === 1 ? b.c - b.l : b.h - b.c) / PIP + 10;
    if (risk > 100) continue;
    const sl = Math.max(70, Math.round(risk));
    const at = b.t + 300e3; // entry at the close of the candle
    if (nearNews(b.t)) return { skip: 'news', at };
    const entry = b.c, R = k => +(entry + d * k * sl * PIP).toFixed(2);
    return { trade: { day: plan.day, w: plan.w || 'B', d, level: lv, entry, sl, at, bar: b.t,
      stop: R(-1), tp1: R(1), tp2: R(2), tp3: R(3) } };
  }
  return { wait: true };
}

// Replays the trade over the candles after the entry candle. Same rules as the backtest (stop first inside a candle,
// after a target is reached the next check starts on the following candle).
export function replay(tr, m5) {
  const bars = m5.filter(b => b.t > tr.bar).slice(0, 288);
  const d = tr.d, sl = tr.sl, e = tr.entry * d;
  const H = b => (d === 1 ? b.h : -b.l), L = b => (d === 1 ? b.l : -b.h), C = b => b.c * d;
  const res = (status, pips, at, extra) => ({ status, pips: Math.round(pips * 10) / 10, closed: at || null, ...extra });
  let stop = e - sl * PIP, stage = 0, booked = 0; // booked = pips already taken (weighted by size)
  const hits = {};
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i], at = b.t + 300e3;
    const left = stage === 0 ? 1 : stage === 1 ? 0.5 : 0.25;
    if (L(b) <= stop) {
      const pips = booked + left * (stop - e) / PIP - SPREAD;
      return res(stage === 0 ? 'loss' : stage === 1 ? 'be' : 'be2', pips, at, hits);
    }
    if (stage === 0 && H(b) >= e + sl * PIP) { booked += 0.5 * sl; stage = 1; stop = e; hits.tp1At = at; continue; }
    if (stage === 1 && H(b) >= e + 2 * sl * PIP) { booked += 0.25 * 2 * sl; stage = 2; hits.tp2At = at; continue; }
    if (stage === 2 && H(b) >= e + 3 * sl * PIP) return res('win', booked + 0.25 * 3 * sl - SPREAD, at, hits);
  }
  if (bars.length >= 288) {
    const left = stage === 0 ? 1 : stage === 1 ? 0.5 : 0.25;
    return res('timeout', booked + left * (C(bars[287]) - e) / PIP - SPREAD, bars[287].t + 300e3, hits);
  }
  return { status: stage === 0 ? 'open' : stage === 1 ? 'tp1' : 'tp2', pips: null, ...hits };
}

// ---------- live part (Cloudflare cron, every 5 minutes) ----------
async function td(env, interval, size, extra = '') {
  const url = `https://api.twelvedata.com/time_series?symbol=XAU/USD&interval=${interval}&outputsize=${size}&timezone=UTC&order=asc${extra}&apikey=${encodeURIComponent(tdKey(env))}`;
  const r = await fetch(url);
  const j = await r.json();
  if (j.status !== 'ok' || !Array.isArray(j.values)) throw new Error('data: ' + (j.message || j.code || r.status));
  const step = interval === '1h' ? 3600e3 : 300e3, now = Date.now();
  return j.values.map(v => ({ t: Date.parse(v.datetime.replace(' ', 'T') + 'Z'), o: +v.open, h: +v.high, l: +v.low, c: +v.close }))
    .filter(b => b.t + step <= now)
    .sort((a, b) => a.t - b.t);
}

// Fundamental score: 5-day change of DXY (down good for gold), US 10Y yield (down good), VIX (up good). -3..+3
async function fundamentalScore(now) {
  const ch = [];
  for (const sym of ['DX-Y.NYB', '^TNX', '^VIX']) {
    const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=1mo&interval=1d`,
      { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' } });
    const j = await r.json();
    const res = j.chart.result[0], q = res.indicators.quote[0].close;
    const today = new Date(now).toISOString().slice(0, 10);
    const pts = res.timestamp.map((t, i) => [new Date(t * 1e3).toISOString().slice(0, 10), q[i]])
      .filter(([d, v]) => v != null && d < today);
    if (pts.length < 6) return null;
    ch.push(pts[pts.length - 1][1] - pts[pts.length - 6][1]);
  }
  const [dx, y, v] = ch;
  return (dx < 0 ? 1 : -1) + (y < 0 ? 1 : -1) + (v > 0 ? 1 : -1);
}

const kget = async (env, k, def) => { const v = await env.KV.get(k); return v ? JSON.parse(v) : def; };
const kput = (env, k, v) => env.KV.put(k, JSON.stringify(v));
const utcStr = t => new Date(t).toISOString().slice(0, 19).replace('T', ' ');
const RUNNING = ['open', 'tp1', 'tp2'];

export async function tick(env, now = Date.now(), opts = {}) {
  const health = { last: now, err: null };
  if (!tdKey(env)) { health.err = 'no_key'; const h0 = await kget(env, 'sig:health', null); if (!h0 || h0.err !== 'no_key' || now - (h0.last || 0) > 30 * 6e4) await kput(env, 'sig:health', health); return; }
  const list = await kget(env, 'sig:list', []);
  const open = list.filter(x => RUNNING.includes(x.status));
  const active = Object.keys(WINDOWS).filter(w => WINDOWS[w].inWin(now - 300e3) || WINDOWS[w].inWin(now));
  if (!active.length && !open.length) return;
  if (!active.length && ny(now).min % 15 >= 5) return; // outside the windows, check open trades every 15 minutes
  try {
    let changed = false;
    // 1) follow open trades
    for (const tr of open) {
      const bars = await td(env, '5min', 320, '&start_date=' + encodeURIComponent(utcStr(tr.bar)));
      const r = replay(tr, bars);
      if (r.status !== tr.status) { Object.assign(tr, r); changed = true; }
    }
    // 2) today's plan and entry, per window
    let m5 = null, h1 = null;
    for (const w of active) {
      const W = WINDOWS[w], key = W.key(now - 300e3);
      let day = await kget(env, 'sig:day' + w, null);
      if (!day || day.day !== key) day = { day: key, w };
      const day0 = JSON.stringify(day);
      if (day.done) continue;
      m5 = m5 || await td(env, '5min', 80);
      if (!day.plan) {
        h1 = h1 || await td(env, '1h', 600);
        const p = dayPlan(h1, m5, key, w);
        if (p) day.plan = p;
      }
      if (day.plan) {
        const f = findEntry(day.plan, m5);
        if (f.trade) {
          if (!list.some(x => x.day === f.trade.day && (x.w || 'B') === w)) {
            let fund = null;
            try { fund = opts.fund !== undefined ? opts.fund : await fundamentalScore(now); } catch (e) { fund = null; }
            list.push({ ...f.trade, fund, status: 'open', pips: null, found: now });
          }
          day.done = 'trade'; changed = true;
        } else if (f.skip) day.done = f.skip;
      }
      if (JSON.stringify(day) !== day0) await kput(env, 'sig:day' + w, day);
    }
    if (changed) await kput(env, 'sig:list', list);
  } catch (e) {
    health.err = String(e.message || e).slice(0, 200);
  }
  const h0 = await kget(env, 'sig:health', null);
  if (!h0 || h0.err !== health.err || now - (h0.last || 0) > 30 * 6e4) await kput(env, 'sig:health', health);
}

export async function adminSignals(env) {
  return {
    list: await kget(env, 'sig:list', []),
    days: { A: await kget(env, 'sig:dayA', null), B: await kget(env, 'sig:dayB', null) },
    health: await kget(env, 'sig:health', null),
    hasKey: !!tdKey(env),
    newsUntil: NEWS_LAST_DAY
  };
}
