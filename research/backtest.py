# BYREX gold strategy backtest.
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


SLS, TPS = [30, 50, 70, 100], [100, 150, 200]
# volatility-scaled stops: SL = k x ATR(14 sessions), TP = RR x SL
ATR_K, RRS = [0.25, 0.4, 0.6], [0.5, 0.7, 1.0, 1.5, 2.0]
sess_range = {d: max(b["h"] for b in sessions[d]) - min(b["l"] for b in sessions[d]) for d in days}
def atr_pips(k_day):
    prev = [sess_range[days[j]] for j in range(max(0, k_day - 14), k_day)]
    return sum(prev) / len(prev) / PIP if prev else None
FILTERS = {"base": (False, 0, False), "news": (True, 0, False), "fund": (False, 1, False), "news+fund": (True, 1, False),
           "fund2": (False, 2, False), "news+fund2": (True, 2, False), "news+fund+D": (True, 1, True), "news+fund2+D": (True, 2, True)}
# daily trend: previous session close above/below the 20-session average close
sess_close = {d: sessions[d][-1]["c"] for d in days}
def daily_trend(k_day):
    prev = [sess_close[days[j]] for j in range(max(0, k_day - 20), k_day)]
    if len(prev) < 20: return 0
    return 1 if prev[-1] > sum(prev) / len(prev) else -1
start = dt.date(2025, 1, 1)
split = dt.date(2026, 1, 1)
plan = []  # (day, strategy, direction, entry, start_idx, fundamental score)
for k in range(1, len(days)):
    day = days[k]
    if day < start or len(sessions[day]) < 12:
        continue
    lv, direction = levels_for(day, sessions[days[k - 1]])
    f = fundamental(day)
    a = atr_pips(k)
    dtr = daily_trend(k)
    for s, (d, px, at) in lv.items():
        plan.append((day, s, d, px, at, f, a, dtr))

# confluence: 3+ strategies within $3 of each other on the same day and side
by_day = defaultdict(list)
for p in plan:
    by_day[p[0]].append(p)
conf_plan = []
for day, ps in by_day.items():
    best = None
    for p in ps:
        group = [q for q in ps if q[2] == p[2] and abs(q[3] - p[3]) <= 3.0 and q[1] != "asia"]
        if len(group) >= 3 and (best is None or len(group) > len(best)):
            best = group
    if best:
        px = sum(q[3] for q in best) / len(best)
        conf_plan.append((day, "confluence", best[0][2], px, min(q[4] for q in best), best[0][5], best[0][6], best[0][7]))

results = []
CONFIGS = [("fixed", sl, tp) for sl in SLS for tp in TPS] + [("atr", k, rr) for k in ATR_K for rr in RRS]
for fname, (nf, ff, df) in FILTERS.items():
    for mode, x, y in CONFIGS:
            sl, tp = x, y
            tr = defaultdict(list)
            for p in plan + conf_plan:
                day, s, d, px, at, f, a, dtr = p[:8]
                if ff and f * d < ff:
                    continue
                if df and dtr != d:
                    continue
                if mode == "atr":
                    if not a:
                        continue
                    sl, tp = round(x * a), round(x * a * y)
                r = simulate(day, d, px, at, sl, tp, nf)
                if r:
                    r["day"] = day.isoformat()
                    tr[s].append(r)
            for s, ts in tr.items():
                ins = [t for t in ts if t["day"] < split.isoformat()]
                oos = [t for t in ts if t["day"] >= split.isoformat()]
                results.append({"strategy": s, "filter": fname, "mode": mode, "sl": x, "tp": y,
                                "all": stats(ts), "2025": stats(ins), "2026": stats(oos)})

meta = {"generated": dt.datetime.now(UTC).isoformat(), "bars": len(bars), "from": bars[0]["t"].isoformat(),
        "to": bars[-1]["t"].isoformat(), "sessions_tested": len({p[0] for p in plan}),
        "signals_planned": len(plan), "confluence_days": len(conf_plan)}
json.dump({"meta": meta, "results": results}, open(os.path.join(OUT, "backtest.json"), "w"), indent=1)

# short text summary: best setting per strategy, chosen on 2025 only and then checked on 2026
lines = [f"# Backtest {meta['from'][:10]} to {meta['to'][:10]}", json.dumps(meta), ""]
lines.append("strategy | filter | mode | SL | TP | 2025 n win% net pf dd | 2026 n win% net pf dd")
for s in STRATS + ["confluence"]:
    cand = [r for r in results if r["strategy"] == s and r["2025"].get("n", 0) >= 15]
    if not cand:
        lines.append(f"{s} | not enough trades"); continue
    best = max(cand, key=lambda r: r["2025"]["net"])
    a, b = best["2025"], best["2026"]
    lines.append(f"{s} | {best['filter']} | {best['mode']} | {best['sl']} | {best['tp']} | {a['n']} {a['win']} {a['net']} {a['pf']} {a['maxdd']} | "
                 f"{b.get('n',0)} {b.get('win','-')} {b.get('net','-')} {b.get('pf','-')} {b.get('maxdd','-')}")
open(os.path.join(OUT, "summary.md"), "w").write("\n".join(lines) + "\n")
print("\n".join(lines))
lines2 = ["", "## settings profitable in both 2025 and 2026 (pf>1.2 each, n>=20 each)"]
both = [r for r in results if r["2025"].get("n",0)>=20 and r["2026"].get("n",0)>=20 and (r["2025"].get("pf") or 0)>1.2 and (r["2026"].get("pf") or 0)>1.2]
both.sort(key=lambda r: min(r["2025"]["pf"], r["2026"]["pf"]), reverse=True)
for r in both[:25]:
    a, b = r["2025"], r["2026"]
    lines2.append(f"{r['strategy']} | {r['filter']} | {r['mode']} {r['sl']}/{r['tp']} | 2025 {a['n']} {a['win']}% {a['net']}p pf{a['pf']} dd{a['maxdd']} | 2026 {b['n']} {b['win']}% {b['net']}p pf{b['pf']} dd{b['maxdd']}")
open(os.path.join(OUT, "summary.md"), "a").write("\n".join(lines2) + "\n")
print("\n".join(lines2))
lines3 = ["", "## high win rate: win>=63% in BOTH years, pf>1.15 each, n>=15 each"]
hw = [r for r in results if r["2025"].get("n",0)>=15 and r["2026"].get("n",0)>=15 and r["2025"]["win"]>=63 and r["2026"]["win"]>=63 and (r["2025"].get("pf") or 0)>1.15 and (r["2026"].get("pf") or 0)>1.15]
hw.sort(key=lambda r: min(r["2025"]["win"], r["2026"]["win"]), reverse=True)
for r in hw[:30]:
    a, b = r["2025"], r["2026"]
    lines3.append(f"{r['strategy']} | {r['filter']} | {r['mode']} {r['sl']}/{r['tp']} | 2025 {a['n']} {a['win']}% {a['net']}p pf{a['pf']} dd{a['maxdd']} | 2026 {b['n']} {b['win']}% {b['net']}p pf{b['pf']} dd{b['maxdd']}")
open(os.path.join(OUT, "summary.md"), "a").write("\n".join(lines3) + "\n")
print("\n".join(lines3))
