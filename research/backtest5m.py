# BYREX gold strategy backtest on 5-minute bars (last ~60 days), stops 70-100 pips.
# Levels come from hourly data exactly as in backtest.py; orders are executed on 5-minute bars.
# Data: COMEX gold futures (GC=F) hourly bars with real volume, ~2 years, plus daily DXY, US 10Y yield, VIX.
# Every strategy places at most one limit order per session (22:00 UTC to 22:00 UTC), in the trend direction.
# 1 pip = $0.10 (so 100 pips = $10). Spread cost: 3 pips per trade. If TP and SL fall in the same hour, SL counts.
import json, math, os, sys, urllib.request, datetime as dt
from zoneinfo import ZoneInfo
from collections import defaultdict
sys.path.insert(0, os.path.dirname(__file__))
from events import NFP, CPI, FOMC

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
PIP = 0.10
SPREAD = 3  # pips
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(OUT, exist_ok=True)
UTC = dt.timezone.utc
NY = ZoneInfo("America/New_York")


def yahoo(sym, interval, days):
    now = int(dt.datetime.now(UTC).timestamp())
    url = (f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.request.quote(sym)}"
           f"?period1={now - days * 86400}&period2={now}&interval={interval}")
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        res = json.loads(r.read())["chart"]["result"][0]
    q = res["indicators"]["quote"][0]
    rows = []
    for i, t in enumerate(res.get("timestamp") or []):
        o, h, l, c, v = q["open"][i], q["high"][i], q["low"][i], q["close"][i], (q.get("volume") or [0] * len(res["timestamp"]))[i]
        if None in (o, h, l, c):
            continue
        rows.append({"t": dt.datetime.fromtimestamp(t, UTC), "o": o, "h": h, "l": l, "c": c, "v": v or 0})
    return rows


# ---------- data ----------
bars = yahoo("GC=F", "1h", 729)
daily = {s: yahoo(s, "1d", 760) for s in ("DX-Y.NYB", "^TNX", "^VIX")}
print("hourly bars", len(bars), bars[0]["t"], bars[-1]["t"])


def session_of(t):  # CME gold session starts 18:00 New York time
    return (t.astimezone(NY) + dt.timedelta(hours=6)).date()


sessions = defaultdict(list)
for b in bars:
    sessions[session_of(b["t"])].append(b)
days = sorted(sessions)

# EMA on hourly closes
def ema_series(vals, n):
    k, e, out = 2 / (n + 1), None, []
    for v in vals:
        e = v if e is None else e + k * (v - e)
        out.append(e)
    return out

closes = [b["c"] for b in bars]
e20, e50, e200 = ema_series(closes, 20), ema_series(closes, 50), ema_series(closes, 200)
for i, b in enumerate(bars):
    b["i"], b["e20"], b["e50"], b["e200"] = i, e20[i], e50[i], e200[i]

# fundamental score from the previous trading day's 5-day changes
def daily_map(rows):
    return {r["t"].date(): r["c"] for r in rows}
DXY, TNX, VIX = (daily_map(daily[s]) for s in ("DX-Y.NYB", "^TNX", "^VIX"))

def five_day_change(m, day):
    ks = [k for k in sorted(m) if k < day]
    if len(ks) < 6:
        return None
    return m[ks[-1]] - m[ks[-6]]

def fundamental(day):
    d, y, v = five_day_change(DXY, day), five_day_change(TNX, day), five_day_change(VIX, day)
    if None in (d, y, v):
        return 0
    s = (1 if d < 0 else -1) + (1 if y < 0 else -1) + (1 if v > 0 else -1)
    return s  # -3..3, positive = good for gold

# news windows (UTC), one hour before to one hour after
def et(day, hh, mm):
    return dt.datetime.fromisoformat(day).replace(hour=hh, minute=mm, tzinfo=NY).astimezone(UTC)
NEWS = [et(d, 8, 30) for d in NFP + CPI] + [et(d, 14, 0) for d in FOMC]
def near_news(t):
    return any(abs((t - n).total_seconds()) <= 3600 for n in NEWS)


def profile(sbars):
    """volume profile on $1 bins using each bar's range"""
    vol = defaultdict(float)
    for b in sbars:
        lo, hi = math.floor(b["l"]), math.floor(b["h"])
        n = hi - lo + 1
        for p in range(lo, hi + 1):
            vol[p] += (b["v"] or 0) / n
    if not vol or sum(vol.values()) == 0:
        return None
    poc = max(vol, key=vol.get)
    total, inside, lo, hi = sum(vol.values()), vol[poc], poc, poc
    while inside < 0.7 * total:
        up, dn = vol.get(hi + 1, 0), vol.get(lo - 1, 0)
        if up == 0 and dn == 0:
            break
        if up >= dn:
            hi += 1; inside += up
        else:
            lo -= 1; inside += dn
    return poc + 0.5, hi + 1, lo


def fvg_level(idx, direction, ref):
    """nearest unfilled fair value gap in the last 48 hours on the right side of ref"""
    best = None
    for i in range(max(2, idx - 48), idx):
        a, c = bars[i - 2], bars[i]
        if direction == 1 and c["l"] > a["h"]:
            top, bottom = c["l"], a["h"]
            filled = any(bars[j]["l"] <= bottom for j in range(i + 1, idx))
            if not filled and top < ref and (best is None or top > best):
                best = top
        if direction == -1 and c["h"] < a["l"]:
            bottom, top = c["h"], a["l"]
            filled = any(bars[j]["h"] >= top for j in range(i + 1, idx))
            if not filled and bottom > ref and (best is None or bottom < best):
                best = bottom
    return best


STRATS = ["pdhl", "round", "pivot", "ema50", "fvg", "fib618", "asia", "poc", "va", "vwap"]

def levels_for(day, prev):
    """returns {strategy: (direction, entry, place_time_index)} for this session"""
    sb = sessions[day]
    first = sb[0]
    i0 = first["i"]
    if i0 < 200:
        return {}, 0
    ref = bars[i0 - 1]
    direction = 1 if ref["e50"] > ref["e200"] else -1
    open_px = first["o"]
    H, L, C = max(b["h"] for b in prev), min(b["l"] for b in prev), prev[-1]["c"]
    vsum = sum(b["v"] for b in prev)
    vwap = sum((b["h"] + b["l"] + b["c"]) / 3 * b["v"] for b in prev) / vsum if vsum else None
    prof = profile(prev)
    P = (H + L + C) / 3
    out = {}
    def add(name, px, at=i0):
        if px is None:
            return
        if direction == 1 and px < open_px - 0.5:
            out[name] = (1, px, at)
        if direction == -1 and px > open_px + 0.5:
            out[name] = (-1, px, at)
    add("pdhl", L if direction == 1 else H)
    step = 25
    add("round", (math.floor((open_px - 1) / step) * step) if direction == 1 else (math.ceil((open_px + 1) / step) * step))
    add("pivot", 2 * P - H if direction == 1 else 2 * P - L)
    add("ema50", ref["e50"])
    add("fvg", fvg_level(i0, direction, open_px))
    add("fib618", H - 0.618 * (H - L) if direction == 1 else L + 0.618 * (H - L))
    if prof:
        poc, vah, val = prof
        add("poc", poc)
        add("va", val if direction == 1 else vah)
    add("vwap", vwap)
    # Asian range: first 8 hours of the session; order placed after it if price broke out in trend direction
    if len(sb) > 9:
        asia = sb[:8]
        ah, al = max(b["h"] for b in asia), min(b["l"] for b in asia)
        b8 = sb[8]
        if direction == 1 and b8["o"] > ah:
            out["asia"] = (1, ah, b8["i"])
        if direction == -1 and b8["o"] < al:
            out["asia"] = (-1, al, b8["i"])
    return out, direction


def simulate(day, direction, entry, start_idx, sl, tp, news_filter):
    """limit order valid until the end of the session; trade held max ~2 sessions"""
    sb = sessions[day]
    end_i = sb[-1]["i"]
    fill_i = None
    for i in range(start_idx, end_i + 1):
        b = bars[i]
        if (direction == 1 and b["l"] <= entry) or (direction == -1 and b["h"] >= entry):
            if news_filter and near_news(b["t"]):
                return None  # order cancelled around news
            fill_i = i
            break
    if fill_i is None:
        return None
    stop = entry - direction * sl * PIP
    target = entry + direction * tp * PIP
    b = bars[fill_i]
    if (direction == 1 and b["l"] <= stop) or (direction == -1 and b["h"] >= stop):
        return {"pips": -sl - SPREAD, "res": "sl", "t": b["t"].isoformat()}
    last = min(len(bars) - 1, fill_i + 48)
    for i in range(fill_i + 1, last + 1):
        b = bars[i]
        hit_sl = (direction == 1 and b["l"] <= stop) or (direction == -1 and b["h"] >= stop)
        hit_tp = (direction == 1 and b["h"] >= target) or (direction == -1 and b["l"] <= target)
        if hit_sl:
            return {"pips": -sl - SPREAD, "res": "sl", "t": bars[fill_i]["t"].isoformat()}
        if hit_tp:
            return {"pips": tp - SPREAD, "res": "tp", "t": bars[fill_i]["t"].isoformat()}
    pips = (bars[last]["c"] - entry) * direction / PIP - SPREAD
    return {"pips": round(pips, 1), "res": "time", "t": bars[fill_i]["t"].isoformat()}


def stats(trades):
    n = len(trades)
    if not n:
        return {"n": 0}
    wins = [t for t in trades if t["pips"] > 0]
    gross_w = sum(t["pips"] for t in wins)
    gross_l = -sum(t["pips"] for t in trades if t["pips"] <= 0)
    eq, peak, dd = 0, 0, 0
    for t in sorted(trades, key=lambda x: x["t"]):
        eq += t["pips"]; peak = max(peak, eq); dd = max(dd, peak - eq)
    return {"n": n, "win": round(100 * len(wins) / n, 1), "net": round(sum(t["pips"] for t in trades)),
            "avg": round(sum(t["pips"] for t in trades) / n, 1), "pf": round(gross_w / gross_l, 2) if gross_l else None,
            "maxdd": round(dd)}



# ---------- 5-minute execution ----------
m5 = yahoo("GC=F", "5m", 59)
print("5m bars", len(m5), m5[0]["t"], m5[-1]["t"])
SESS_IDX = {}
for i, b in enumerate(m5):
    SESS_IDX.setdefault(session_of(b["t"]), i)
ATR_K = None
sess_range = {d: max(b["h"] for b in sessions[d]) - min(b["l"] for b in sessions[d]) for d in days}
sess_close = {d: sessions[d][-1]["c"] for d in days}

def run_trade(seq, j, direction, entry, sl, tp):
    """seq: 5m bars, trade filled at index j at price entry. returns pips"""
    stop = entry - direction * sl * PIP
    target = entry + direction * tp * PIP
    for i in range(j, min(len(seq), j + 288)):
        b = seq[i]
        hit_sl = (direction == 1 and b["l"] <= stop) or (direction == -1 and b["h"] >= stop)
        hit_tp = (direction == 1 and b["h"] >= target) or (direction == -1 and b["l"] <= target)
        if i == j and hit_tp and not hit_sl and ((direction == 1 and b["c"] < target) or (direction == -1 and b["c"] > target)):
            hit_tp = False  # in the fill bar only trust TP if the bar also closed beyond it
        if hit_sl:
            return -sl - SPREAD, "sl"
        if hit_tp:
            return tp - SPREAD, "tp"
    last = seq[min(len(seq), j + 288) - 1]
    return (last["c"] - entry) * direction / PIP - SPREAD, "time"

def trade_session(day, direction, level, place_time, mode, slp, tpx, news_filter):
    seq = m5
    s0 = SESS_IDX.get(day)
    if s0 is None:
        return None
    start = next((i for i in range(s0, len(seq)) if session_of(seq[i]["t"]) != day or seq[i]["t"] >= place_time), None)
    if start is None or session_of(seq[start]["t"]) != day:
        return None
    if start is None:
        return None
    end = start
    while end < len(seq) and session_of(seq[end]["t"]) == day:
        end += 1
    for i in range(start, end):
        b = seq[i]
        touched = (direction == 1 and b["l"] <= level) or (direction == -1 and b["h"] >= level)
        if not touched:
            continue
        if news_filter and near_news(b["t"]):
            return None
        if KZ and not ny_window(b["t"]):
            continue
        if mode == "limit":
            sl = slp
            entry, j = level, i
            # fill bar: stop hit inside the same bar?
            if (direction == 1 and b["l"] <= level - sl * PIP) or (direction == -1 and b["h"] >= level + sl * PIP):
                return {"pips": -sl - SPREAD, "res": "sl", "t": b["t"].isoformat()}
            tp = tpx if tpx > 10 else round(sl * tpx)
            p, r = run_trade(seq, j + 1, direction, entry, sl, tp) if j + 1 < len(seq) else (0, "none")
            return {"pips": round(p, 1), "res": r, "t": b["t"].isoformat()}
        # confirm: the touching bar must close back on the trend side of the level
        if (direction == 1 and b["c"] > level) or (direction == -1 and b["c"] < level):
            entry = b["c"]
            wick = b["l"] if direction == 1 else b["h"]
            risk = abs(entry - wick) / PIP + 10
            if risk > 100:
                continue  # stop would be too big, wait for a cleaner touch
            sl = max(70, risk)
            tp = tpx if tpx > 10 else round(sl * tpx)
            p, r = run_trade(seq, i + 1, direction, entry, round(sl), tp) if i + 1 < len(seq) else (0, "none")
            return {"pips": round(p, 1), "res": r, "t": b["t"].isoformat(), "sl": round(sl)}
    return None

# ---------- ICT and volume additions ----------
IQ = dt.timezone(dt.timedelta(hours=3))
def ny_window(t):
    """New York open (08:00 New York time) until 19:00 Iraq time"""
    ny = t.astimezone(NY)
    return ny.hour * 60 + ny.minute >= 8 * 60 and t.astimezone(IQ).hour < 19

def kill_zone(t):
    """London 02:00-05:00 and New York 07:00-11:00 (New York time)"""
    h = t.astimezone(NY).hour + t.astimezone(NY).minute / 60
    return 2 <= h < 5 or 7 <= h < 11

def order_block(idx, direction, ref):
    """last opposite hourly candle before a move that broke its extreme, within 72 hours"""
    for i in range(idx - 3, max(2, idx - 72), -1):
        b = bars[i]
        nxt = bars[i + 1:i + 3]
        if direction == 1 and b["c"] < b["o"] and any(x["c"] > b["h"] for x in nxt) and b["h"] < ref:
            return b["h"]
        if direction == -1 and b["c"] > b["o"] and any(x["c"] < b["l"] for x in nxt) and b["l"] > ref:
            return b["l"]
    return None

def avg_vol(i, n=20):
    seg = m5[max(0, i - n):i]
    return sum(b["v"] for b in seg) / len(seg) if seg else 0

def sweep_trade(day, prev, tpx, news_filter, kz_only, vol_confirm):
    """ICT liquidity sweep: price takes out yesterday's or Asia's high/low, then a 5m candle closes back inside.
    Entry at that close, stop beyond the sweep extreme (70-100 pips), one trade per session."""
    s0 = SESS_IDX.get(day)
    if s0 is None:
        return None
    H, L = max(b["h"] for b in prev), min(b["l"] for b in prev)
    i = s0
    asia_h = asia_l = None
    ext = {1: None, -1: None}
    while i < len(m5) and session_of(m5[i]["t"]) == day:
        b = m5[i]
        ny_h = b["t"].astimezone(NY).hour
        if asia_h is None and ny_h >= 2 and ny_h < 18 and i > s0:
            seg = [x for x in m5[s0:i]]
            asia_h, asia_l = max(x["h"] for x in seg), min(x["l"] for x in seg)
        lows = [L] + ([asia_l] if asia_l else [])
        highs = [H] + ([asia_h] if asia_h else [])
        for lvl in lows:
            if b["l"] < lvl:
                ext[1] = min(ext[1] or b["l"], b["l"])
                if b["c"] > lvl and (not kz_only or ny_window(b["t"])) and (not news_filter or not near_news(b["t"])):
                    if vol_confirm and b["v"] < 1.5 * avg_vol(i):
                        continue
                    risk = (b["c"] - ext[1]) / PIP + 10
                    if risk <= 100:
                        sl = max(70, round(risk)); tp = tpx if tpx > 10 else round(sl * tpx)
                        p, r = run_trade(m5, i + 1, 1, b["c"], sl, tp)
                        return {"pips": round(p, 1), "res": r, "t": b["t"].isoformat(), "dir": 1}
        for lvl in highs:
            if b["h"] > lvl:
                ext[-1] = max(ext[-1] or b["h"], b["h"])
                if b["c"] < lvl and (not kz_only or ny_window(b["t"])) and (not news_filter or not near_news(b["t"])):
                    if vol_confirm and b["v"] < 1.5 * avg_vol(i):
                        continue
                    risk = (ext[-1] - b["c"]) / PIP + 10
                    if risk <= 100:
                        sl = max(70, round(risk)); tp = tpx if tpx > 10 else round(sl * tpx)
                        p, r = run_trade(m5, i + 1, -1, b["c"], sl, tp)
                        return {"pips": round(p, 1), "res": r, "t": b["t"].isoformat(), "dir": -1}
        i += 1
    return None

ICT = {"fvg", "ict_ob", "ict_ote"}
VOL = {"poc", "va", "vwap"}
m5_start = session_of(m5[0]["t"]) + dt.timedelta(days=1)
plan = []
for k in range(1, len(days)):
    day = days[k]
    if day < m5_start or len(sessions[day]) < 6:
        continue
    lv, direction = levels_for(day, sessions[days[k - 1]])
    if not lv and not direction:
        continue
    prev = sessions[days[k - 1]]
    i0 = sessions[day][0]["i"]; open_px = sessions[day][0]["o"]
    H, L = max(b["h"] for b in prev), min(b["l"] for b in prev)
    ob = order_block(i0, direction, open_px)
    if ob: lv["ict_ob"] = (direction, ob, i0)
    ote = H - 0.705 * (H - L) if direction == 1 else L + 0.705 * (H - L)
    if (direction == 1 and ote < open_px) or (direction == -1 and ote > open_px):
        lv["ict_ote"] = (direction, ote, i0)
    f = fundamental(day)
    for s, (d, px, at) in lv.items():
        if s in ICT or s in VOL:
            plan.append((day, s, d, px, bars[at]["t"], f))
# confluence
by_day = defaultdict(list)
for p in plan:
    by_day[p[0]].append(p)
for day, ps in by_day.items():
    best = None
    for p in ps:
        if p[1] not in ICT:
            continue
        g = [q for q in ps if q[2] == p[2] and abs(q[3] - p[3]) <= 3.0 and q[1] in VOL]
        if g and (best is None or len(g) > len(best) - 1):
            best = [p] + g
    if best:
        plan.append((day, "ict+volume", best[0][2], sum(q[3] for q in best) / len(best), min(q[4] for q in best), best[0][5]))

CONFIGS = [("limit", sl, tp) for sl in (70, 85, 100) for tp in (100, 150, 200)] + \
          [("confirm", 0, tp) for tp in (100, 150, 200)] + [("confirm", 0, rr) for rr in (1.0, 1.5, 2.0)]
FILTERS = {"ny": (False, 0, True), "ny+fund": (False, 1, True), "ny+news": (True, 0, True), "ny+news+fund": (True, 1, True)}
results = []
KZ = False
for fname, (nf, ff, kz) in FILTERS.items():
    KZ = kz
    for mode, slp, tpx in CONFIGS:
        tr = defaultdict(list)
        for day, s, d, px, t0, f in plan:
            if ff and f * d < ff:
                continue
            r = trade_session(day, d, px, t0, mode, slp, tpx, nf)
            if r:
                tr[s].append(r)
        if mode == "confirm":
            for vc in (False, True):
                for k in range(1, len(days)):
                    day = days[k]
                    if day < m5_start:
                        continue
                    r = sweep_trade(day, sessions[days[k - 1]], tpx, nf, kz, vc)
                    if r and (not ff or fundamental(day) * r["dir"] >= ff):
                        tr["ict_sweep" + ("+vol" if vc else "")].append(r)
        for s, ts in tr.items():
            results.append({"strategy": s, "filter": fname, "mode": mode, "sl": slp, "tp": tpx, "all": stats(ts)})

meta = {"generated": dt.datetime.now(UTC).isoformat(), "m5_from": m5[0]["t"].isoformat(), "m5_to": m5[-1]["t"].isoformat(),
        "sessions": len({p[0] for p in plan}), "signals": len(plan)}
json.dump({"meta": meta, "results": results}, open(os.path.join(OUT, "backtest5m.json"), "w"), indent=1)
lines = ["# 5-minute backtest, stops 70-100 pips", json.dumps(meta), "",
         "## best by net pips (n>=8)"]
ok = [r for r in results if r["all"].get("n", 0) >= 8]
for r in sorted(ok, key=lambda r: r["all"]["net"], reverse=True)[:25]:
    a = r["all"]
    lines.append(f"{r['strategy']} | {r['filter']} | {r['mode']} sl{r['sl']} tp{r['tp']} | n{a['n']} win{a['win']}% net{a['net']}p pf{a['pf']} dd{a['maxdd']}")
lines += ["", "## win rate >= 60% and pf > 1.2 (n>=8)"]
for r in sorted([r for r in ok if r["all"]["win"] >= 60 and (r["all"].get("pf") or 0) > 1.2], key=lambda r: r["all"]["win"], reverse=True)[:25]:
    a = r["all"]
    lines.append(f"{r['strategy']} | {r['filter']} | {r['mode']} sl{r['sl']} tp{r['tp']} | n{a['n']} win{a['win']}% net{a['net']}p pf{a['pf']} dd{a['maxdd']}")
lines += ["", "## per strategy, best setting"]
for s in ["fvg", "ict_ob", "ict_ote", "ict_sweep", "ict_sweep+vol", "poc", "va", "vwap", "ict+volume"]:
    c = [r for r in ok if r["strategy"] == s]
    if c:
        r = max(c, key=lambda r: r["all"]["net"]); a = r["all"]
        lines.append(f"{s} | {r['filter']} | {r['mode']} sl{r['sl']} tp{r['tp']} | n{a['n']} win{a['win']}% net{a['net']}p pf{a['pf']}")
open(os.path.join(OUT, "summary5m.md"), "w").write("\n".join(lines) + "\n")
print("\n".join(lines))
