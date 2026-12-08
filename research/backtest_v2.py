# BYREX signal research v2: ICT and volume setups on XAU/USD spot 5-minute bars (Dukascopy, 2024 onward).
# Rules from Barham: stop 70-100 pips only (1 pip = $0.10), New York session only
# (08:00 New York time until 19:00 Iraq time), ICT and volume methods only.
# Protocol: every setting is measured separately in 2024, 2025 and 2026. A setting only counts if it holds in all
# three years, so a lucky streak in one period cannot be picked by mistake.
# Costs: 3 pips per trade. A limit order fills only when price trades 1 pip through the level.
# When stop and target are both inside one bar, the stop counts. Pending orders are cancelled if price reaches
# the target first (the signal would be stale).
import csv, gzip, json, math, os, sys, urllib.request, datetime as dt
from zoneinfo import ZoneInfo
from collections import defaultdict
sys.path.insert(0, os.path.dirname(__file__))
from events import NFP, CPI, FOMC

PIP = 0.10
SPREAD = 3
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
DATA = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "data", "XAUUSD_5m.csv.gz")
os.makedirs(OUT, exist_ok=True)
UTC = dt.timezone.utc
NY = ZoneInfo("America/New_York")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}

# ---------------- data ----------------
T, O, H, L, C, V = [], [], [], [], [], []
with gzip.open(DATA, "rt") as f:
    r = csv.reader(f); next(r)
    for row in r:
        T.append(int(row[0])); O.append(float(row[1])); H.append(float(row[2])); L.append(float(row[3]))
        C.append(float(row[4])); V.append(float(row[5]))
N = len(T)
DT = [dt.datetime.fromtimestamp(t, UTC) for t in T]
NYT = [d.astimezone(NY) for d in DT]
NYMIN = [d.hour * 60 + d.minute for d in NYT]
# New York window: 08:00 New York time until 19:00 Iraq time (16:00 UTC)
WIN = [480 <= NYMIN[i] < 720 and DT[i].hour < 16 for i in range(N)]
SESS = [(NYT[i] + dt.timedelta(hours=6)).date() for i in range(N)]  # CME session starts 18:00 New York

sess_rng = {}
for i in range(N):
    s = SESS[i]
    if s not in sess_rng:
        sess_rng[s] = [i, i + 1]
    else:
        sess_rng[s][1] = i + 1
days = sorted(sess_rng)

# hourly bars built from the 5-minute bars
hk, HO_, HH_, HL_, HC_ = [], [], [], [], []
H_OF = [0] * N
for i in range(N):
    k = T[i] - T[i] % 3600
    if not hk or hk[-1] != k:
        hk.append(k); HO_.append(O[i]); HH_.append(H[i]); HL_.append(L[i]); HC_.append(C[i])
    else:
        HH_[-1] = max(HH_[-1], H[i]); HL_[-1] = min(HL_[-1], L[i]); HC_[-1] = C[i]
    H_OF[i] = len(hk) - 1

def ema(vals, n):
    k, e, out = 2 / (n + 1), None, []
    for v in vals:
        e = v if e is None else e + k * (v - e)
        out.append(e)
    return out
E50, E200 = ema(HC_, 50), ema(HC_, 200)

# news: one hour either side of NFP / CPI (08:30 ET) and FOMC (14:00 ET)
def et(day, hh, mm):
    return dt.datetime.fromisoformat(day).replace(hour=hh, minute=mm, tzinfo=NY).astimezone(UTC).timestamp()
NEWS = sorted([et(d, 8, 30) for d in NFP + CPI] + [et(d, 14, 0) for d in FOMC])
def near_news(i):
    t = T[i]
    return any(abs(t - n) <= 3600 for n in NEWS)

# fundamentals: 5-day change of DXY, US 10Y yield, VIX (previous trading days)
def yahoo_daily(sym, ndays):
    now = int(dt.datetime.now(UTC).timestamp())
    url = (f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.request.quote(sym)}"
           f"?period1={now - ndays * 86400}&period2={now}&interval=1d")
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as resp:
        res = json.loads(resp.read())["chart"]["result"][0]
    q = res["indicators"]["quote"][0]
    return {dt.datetime.fromtimestamp(t, UTC).date(): q["close"][i] for i, t in enumerate(res["timestamp"]) if q["close"][i] is not None}
try:
    FUND = [yahoo_daily(s, 1200) for s in ("DX-Y.NYB", "^TNX", "^VIX")]
except Exception as e:
    print("fundamental data failed", e); FUND = None
def fundamental(day):
    if not FUND:
        return 0
    ch = []
    for m in FUND:
        ks = [k for k in sorted(m) if k < day]
        if len(ks) < 6:
            return 0
        ch.append(m[ks[-1]] - m[ks[-6]])
    d, y, v = ch
    return (1 if d < 0 else -1) + (1 if y < 0 else -1) + (1 if v > 0 else -1)

# ---------------- direction-neutral price views ----------------
# for shorts we mirror prices (high becomes -low), so every engine is written once for longs
VIEW = {1: (O, H, L, C), -1: ([-x for x in O], [-x for x in L], [-x for x in H], [-x for x in C])}

def avg_vol(i, n=20):
    a = max(0, i - n)
    return sum(V[a:i]) / (i - a) if i > a else 0

def run_trade(d, j, entry, sl, tp):
    o, h, l, c = VIEW[d]
    stop, target = entry - sl * PIP, entry + tp * PIP
    end = min(N, j + 288)
    for i in range(j, end):
        if l[i] <= stop:
            return -sl - SPREAD
        if h[i] >= target:
            return tp - SPREAD
    return (c[end - 1] - entry) / PIP - SPREAD if end > j else -SPREAD

def run_managed(d, j, entry, sl, r2):
    """half closed at 1R, stop moved to entry, other half targets r2 x risk. returns pips for the full position"""
    o, h, l, c = VIEW[d]
    stop, t1, t2 = entry - sl * PIP, entry + sl * PIP, entry + r2 * sl * PIP
    end = min(N, j + 288)
    for i in range(j, end):
        if l[i] <= stop:
            return -sl - SPREAD
        if h[i] >= t1:
            for k in range(i + 1, end):
                if l[k] <= entry:
                    return 0.5 * sl - SPREAD
                if h[k] >= t2:
                    return 0.5 * sl + 0.5 * r2 * sl - SPREAD
            return 0.5 * sl + 0.5 * (c[end - 1] - entry) / PIP - SPREAD
    return (c[end - 1] - entry) / PIP - SPREAD if end > j else -SPREAD

def pending(d, start, stop_i, entry, sl):
    """limit order from bar start until stop_i (exclusive). returns (fill index, best move before fill in pips) or None"""
    o, h, l, c = VIEW[d]
    best = 0.0
    for i in range(start, stop_i):
        if not WIN[i]:
            continue
        if l[i] <= entry - 0.1:
            return i, best
        best = max(best, (h[i] - entry) / PIP)
    return None

# ---------------- daily context ----------------
def profile(a, b):
    vol = defaultdict(float)
    for i in range(a, b):
        lo, hi = math.floor(L[i]), math.floor(H[i])
        n = hi - lo + 1
        for p in range(lo, hi + 1):
            vol[p] += V[i] / n
    tot = sum(vol.values())
    if not tot:
        return None
    poc = max(vol, key=vol.get)
    inside, lo, hi = vol[poc], poc, poc
    while inside < 0.7 * tot:
        up, dn = vol.get(hi + 1, 0), vol.get(lo - 1, 0)
        if up == 0 and dn == 0:
            break
        if up >= dn:
            hi += 1; inside += up
        else:
            lo -= 1; inside += dn
    return poc + 0.5, hi + 1, lo

def h1_fvg(h, d, ref):
    best = None
    for k in range(max(2, h - 48), h):
        if d == 1 and HL_[k] > HH_[k - 2]:
            top, bottom = HL_[k], HH_[k - 2]
            if top < ref and all(HL_[m] > bottom for m in range(k + 1, h)) and (best is None or top > best):
                best = top
        if d == -1 and HH_[k] < HL_[k - 2]:
            bottom, top = HH_[k], HL_[k - 2]
            if bottom > ref and all(HH_[m] < top for m in range(k + 1, h)) and (best is None or bottom < best):
                best = bottom
    return best

def h1_ob(h, d, ref):
    for k in range(h - 3, max(2, h - 72), -1):
        nxt = range(k + 1, min(h, k + 3))
        if d == 1 and HC_[k] < HO_[k] and any(HC_[m] > HH_[k] for m in nxt) and HH_[k] < ref:
            return HH_[k]
        if d == -1 and HC_[k] > HO_[k] and any(HC_[m] < HL_[k] for m in nxt) and HL_[k] > ref:
            return HL_[k]
    return None

CTX = {}
for n_, day in enumerate(days):
    if n_ == 0:
        continue
    a, b = sess_rng[day]
    pa, pb = sess_rng[days[n_ - 1]]
    win = [i for i in range(a, b) if WIN[i]]
    if len(win) < 12 or pb - pa < 100:
        continue
    ws, we = win[0], win[-1] + 1
    h = H_OF[ws]
    if h < 210:
        continue
    ref = O[ws]
    bias = 1 if E50[h - 1] > E200[h - 1] else -1
    asia = [i for i in range(a, ws) if NYMIN[i] >= 1080 or NYMIN[i] < 120]
    lond = [i for i in range(a, ws) if 120 <= NYMIN[i] < 420]
    pv = sum(V[pa:pb])
    ctx = {"a": a, "ws": ws, "we": we, "ref": ref, "bias": bias, "fund": fundamental(day),
           "PDH": max(H[pa:pb]), "PDL": min(L[pa:pb]),
           "vwap": sum((H[i] + L[i] + C[i]) / 3 * V[i] for i in range(pa, pb)) / pv if pv else None,
           "prof": profile(pa, pb)}
    if asia:
        ctx["AH"], ctx["AL"] = max(H[i] for i in asia), min(L[i] for i in asia)
    if lond:
        ctx["LH"], ctx["LL"] = max(H[i] for i in lond), min(L[i] for i in lond)
    lv = {}
    def add(name, px):
        if px is not None and ((bias == 1 and px < ref - 0.5) or (bias == -1 and px > ref + 0.5)):
            lv[name] = px
    add("fvg_h1", h1_fvg(h, bias, ref))
    add("ob_h1", h1_ob(h, bias, ref))
    if ctx["prof"]:
        poc, vah, val = ctx["prof"]
        add("poc", poc); add("va", val if bias == 1 else vah)
    add("vwap", ctx["vwap"])
    best = None
    for ik in ("fvg_h1", "ob_h1"):
        if ik in lv:
            g = [lv[vk] for vk in ("poc", "va", "vwap") if vk in lv and abs(lv[vk] - lv[ik]) <= 3.0]
            if g and (best is None or len(g) + 1 > len(best)):
                best = [lv[ik]] + g
    if best:
        lv["ict+vol"] = sum(best) / len(best)
    ctx["levels"] = lv
    CTX[day] = ctx
print("days with context", len(CTX), "from", min(CTX), "to", max(CTX))

# ---------------- entry engines (each returns at most one entry per day) ----------------
# entry = dict(d, i (first bar of the trade), px, sl, pre (best move before fill, limit orders only), fill (bar index))
def e_limit(day, name, sl):
    c = CTX[day]; px = c["levels"].get(name)
    if px is None:
        return None
    d = c["bias"]; e = px * d
    p = pending(d, c["ws"], c["we"], e, sl)
    if not p:
        return None
    i, pre = p
    o, h, l, cc = VIEW[d]
    if l[i] <= e - sl * PIP:
        return {"d": d, "i": None, "px": e, "sl": sl, "pre": pre, "fill": i, "instant_sl": True}
    return {"d": d, "i": i + 1, "px": e, "sl": sl, "pre": pre, "fill": i}

def e_confirm(day, name, volc):
    c = CTX[day]; px = c["levels"].get(name)
    if px is None:
        return None
    d = c["bias"]; e = px * d
    o, h, l, cc = VIEW[d]
    for i in range(c["ws"], c["we"]):
        if not WIN[i] or l[i] > e or cc[i] <= e:
            continue
        risk = (cc[i] - l[i]) / PIP + 10
        if risk > 100:
            continue
        if volc and V[i] < 1.5 * avg_vol(i):
            continue
        return {"d": d, "i": i + 1, "px": cc[i], "sl": max(70, round(risk)), "pre": 0, "fill": i}
    return None

def liq_levels(c, d):
    # liquidity below price for longs (sell-side), above price for shorts; in mirrored view all are "lows"
    ks = ("PDL", "AL", "LL") if d == 1 else ("PDH", "AH", "LH")
    return [c[k] * d for k in ks if k in c]

def e_sweep(day, trend, volc):
    c = CTX[day]
    found = []
    for d in (1, -1):
        if trend and d != c["bias"]:
            continue
        o, h, l, cc = VIEW[d]
        for lv in liq_levels(c, d):
            ext = None
            for i in range(c["a"], c["we"]):
                if l[i] < lv:
                    ext = l[i] if ext is None else min(ext, l[i])
                if ext is None or not WIN[i] or l[i] >= lv or cc[i] <= lv:
                    continue
                risk = (cc[i] - ext) / PIP + 10
                if risk > 100:
                    continue
                if volc and V[i] < 1.5 * avg_vol(i):
                    continue
                found.append({"d": d, "i": i + 1, "px": cc[i], "sl": max(70, round(risk)), "pre": 0, "fill": i})
                break
    return min(found, key=lambda x: x["fill"]) if found else None

def e_mss_fvg(day, trend, ce):
    """ICT model: sweep of liquidity, then a 5m close beyond the last swing (market structure shift),
    then a limit order at the fair value gap left by that move. Stop 10 pips beyond the sweep extreme."""
    c = CTX[day]
    found = []
    for d in (1, -1):
        if trend and d != c["bias"]:
            continue
        o, h, l, cc = VIEW[d]
        levels = liq_levels(c, d)
        start = max(c["a"], c["ws"] - 12)  # sweep may start up to one hour before the window
        s = ext = refh = mss = None
        for i in range(start, c["we"]):
            if s is None:
                if any(l[i] < lv for lv in levels):
                    s, ext = i, l[i]
                    refh = max(h[max(c["a"], i - 6):i + 1])
                continue
            if mss is None:
                if l[i] < ext:
                    ext = l[i]
                if cc[i] > refh:
                    mss = i
                continue
            if i > mss + 3:
                break
            # bullish gap: low of bar i above high of bar i-2, formed during the move
            if i - 2 > s and l[i] > h[i - 2]:
                e = (l[i] + h[i - 2]) / 2 if ce else l[i]
                stop = ext - 1.0
                risk = (e - stop) / PIP
                if risk > 100:
                    break
                sl = max(70, round(risk))
                p = pending(d, i + 1, c["we"], e, sl)
                if p:
                    fi, pre = p
                    if l[fi] <= e - sl * PIP:
                        found.append({"d": d, "i": None, "px": e, "sl": sl, "pre": pre, "fill": fi, "instant_sl": True})
                    else:
                        found.append({"d": d, "i": fi + 1, "px": e, "sl": sl, "pre": pre, "fill": fi})
                break
    return min(found, key=lambda x: x["fill"]) if found else None

def e_silver_bullet(day, trend, ce):
    """ICT silver bullet: first 5m fair value gap formed between 10:00 and 11:00 New York time, limit at the gap."""
    c = CTX[day]
    found = []
    for d in (1, -1):
        if trend and d != c["bias"]:
            continue
        o, h, l, cc = VIEW[d]
        for i in range(c["ws"] + 2, c["we"]):
            if not (600 <= NYMIN[i - 2] and NYMIN[i] < 660) or not WIN[i]:
                continue
            if l[i] > h[i - 2] and cc[i - 1] > o[i - 1]:
                e = (l[i] + h[i - 2]) / 2 if ce else l[i]
                stop = min(l[i - 2], l[i - 1]) - 1.0
                risk = (e - stop) / PIP
                if risk > 100:
                    continue
                sl = max(70, round(risk))
                p = pending(d, i + 1, c["we"], e, sl)
                if p:
                    fi, pre = p
                    if l[fi] <= e - sl * PIP:
                        found.append({"d": d, "i": None, "px": e, "sl": sl, "pre": pre, "fill": fi, "instant_sl": True})
                    else:
                        found.append({"d": d, "i": fi + 1, "px": e, "sl": sl, "pre": pre, "fill": fi})
                break
    return min(found, key=lambda x: x["fill"]) if found else None

SETUPS = {}
for name in ("fvg_h1", "ob_h1", "poc", "va", "vwap", "ict+vol"):
    for sl in (70, 85, 100):
        SETUPS[f"{name} | limit sl{sl}"] = (lambda day, n=name, s=sl: e_limit(day, n, s))
    SETUPS[f"{name} | confirm"] = (lambda day, n=name: e_confirm(day, n, False))
    SETUPS[f"{name} | confirm+volume"] = (lambda day, n=name: e_confirm(day, n, True))
for tr in (False, True):
    t = " trend" if tr else ""
    SETUPS[f"sweep{t} | confirm"] = (lambda day, a=tr: e_sweep(day, a, False))
    SETUPS[f"sweep{t} | confirm+volume"] = (lambda day, a=tr: e_sweep(day, a, True))
    SETUPS[f"sweep+mss+fvg{t} | limit edge"] = (lambda day, a=tr: e_mss_fvg(day, a, False))
    SETUPS[f"sweep+mss+fvg{t} | limit 50%"] = (lambda day, a=tr: e_mss_fvg(day, a, True))
    SETUPS[f"silver bullet{t} | limit edge"] = (lambda day, a=tr: e_silver_bullet(day, a, False))
    SETUPS[f"silver bullet{t} | limit 50%"] = (lambda day, a=tr: e_silver_bullet(day, a, True))

EXITS = [("tp", 30), ("tp", 50), ("tp", 70), ("tp", 100), ("tp", 150), ("tp", 200), ("rr", 1.0), ("rr", 1.5), ("rr", 2.0), ("half", 2.0), ("half", 3.0)]
FILTERS = {"none": (False, False), "news": (True, False), "fund": (False, True), "news+fund": (True, True)}
PERIODS = [("2024", dt.date(2024, 1, 1), dt.date(2025, 1, 1)), ("2025", dt.date(2025, 1, 1), dt.date(2026, 1, 1)),
           ("2026", dt.date(2026, 1, 1), dt.date(2100, 1, 1))]

def stats(tr):
    n = len(tr)
    if not n:
        return {"n": 0}
    w = [x for x in tr if x["pips"] > 0]
    gw = sum(x["pips"] for x in w); gl = -sum(x["pips"] for x in tr if x["pips"] <= 0)
    eq = peak = dd = 0; streak = worst = 0
    for x in tr:
        eq += x["pips"]; peak = max(peak, eq); dd = max(dd, peak - eq)
        streak = streak + 1 if x["pips"] <= 0 else 0; worst = max(worst, streak)
    p = len(w) / n
    z = 1.96
    lb = (p + z * z / (2 * n) - z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / (1 + z * z / n)
    months = defaultdict(float)
    for x in tr:
        months[x["day"][:7]] += x["pips"]
    return {"n": n, "win": round(100 * p, 1), "win_low": round(100 * lb, 1), "net": round(sum(x["pips"] for x in tr)),
            "pf": round(gw / gl, 2) if gl else 99, "dd": round(dd), "streak": worst,
            "months_up": f"{sum(1 for v in months.values() if v > 0)}/{len(months)}"}

# volatility context: median New York window range per year (pips)
vol_ctx = {}
for pname, a, b in PERIODS:
    rs = sorted((max(H[CTX[d]["ws"]:CTX[d]["we"]]) - min(L[CTX[d]["ws"]:CTX[d]["we"]])) / PIP for d in CTX if a <= d < b)
    if rs:
        vol_ctx[pname] = {"days": len(rs), "median_ny_range_pips": round(rs[len(rs) // 2])}
print("volatility", vol_ctx)

results = []
for sname, fn in SETUPS.items():
    entries = []
    for day in CTX:
        e = fn(day)
        if e:
            e["day"] = day.isoformat(); e["date"] = day
            e["news"] = near_news(e["fill"]); e["fund"] = CTX[day]["fund"] * e["d"]
            entries.append(e)
    for kind, x in EXITS:
        trades_all = []
        for e in entries:
            tp = x if kind == "tp" else round(e["sl"] * (1 if kind == "half" else x))
            if e["pre"] >= tp:
                continue  # target reached before the order filled: signal cancelled
            if e.get("instant_sl"):
                pips = -e["sl"] - SPREAD
            elif kind == "half":
                pips = run_managed(e["d"], e["i"], e["px"], e["sl"], x)
            else:
                pips = run_trade(e["d"], e["i"], e["px"], e["sl"], tp)
            trades_all.append({"pips": round(pips, 1), "day": e["day"], "date": e["date"], "news": e["news"], "fund": e["fund"],
                               "sl": e["sl"], "d": e["d"]})
        for fname, (nf, ff) in FILTERS.items():
            tr = [t for t in trades_all if not (nf and t["news"]) and not (ff and t["fund"] < 1)]
            res = {"setup": sname, "exit": f"{kind} {x}", "filter": fname, "all": stats(tr),
                   "avg_sl": round(sum(t["sl"] for t in tr) / len(tr)) if tr else None}
            for pname, a, b in PERIODS:
                res[pname] = stats([t for t in tr if a <= t["date"] < b])
            results.append(res)
    print(sname, len(entries), "entries")

tested = len(results)
def per(r, k):
    return [r[p].get(k, 0) or 0 for p, _, _ in PERIODS]
def line(r):
    s = " | ".join(f"{p}: n{r[p].get('n',0)} {r[p].get('win','-')}% pf{r[p].get('pf','-')}" for p, _, _ in PERIODS)
    a = r["all"]
    return (f"{r['setup']} | {r['exit']} | {r['filter']} || ALL n{a['n']} win{a['win']}% (low {a['win_low']}%) "
            f"net{a['net']}p pf{a['pf']} dd{a['dd']} streak{a['streak']} months+{a['months_up']} sl~{r['avg_sl']} || {s}")

solid = [r for r in results if min(per(r, "n")) >= 15 and min(per(r, "pf")) >= 1.1]
lines = ["# BYREX research v2: ICT + volume, New York window, stop 70-100 pips",
         f"settings tested: {tested}", "volatility: " + json.dumps(vol_ctx), "",
         "## A. profitable in every year (n>=15 each year, pf>=1.1 each year), ranked by worst-year win rate"]
for r in sorted(solid, key=lambda r: (min(per(r, "win")), r["all"]["net"]), reverse=True)[:40]:
    lines.append(line(r))
lines += ["", "## B. win rate >= 65% overall (n>=40), any consistency"]
for r in sorted([r for r in results if r["all"].get("n", 0) >= 40 and r["all"]["win"] >= 65],
                key=lambda r: r["all"]["win_low"], reverse=True)[:30]:
    lines.append(line(r))
lines += ["", "## C. best setting per setup (by total pips, n>=40)"]
for sname in SETUPS:
    c = [r for r in results if r["setup"] == sname and r["all"].get("n", 0) >= 40]
    if c:
        lines.append(line(max(c, key=lambda r: r["all"]["net"])))
lines += ["", "## E. honest forward check: best exit/filter chosen on 2024+2025 only, then its 2026 result (never seen when choosing)"]
def merged(r):
    n = r["2024"].get("n", 0) + r["2025"].get("n", 0)
    net = (r["2024"].get("net", 0) or 0) + (r["2025"].get("net", 0) or 0)
    return n, net
picks = []
for sname in SETUPS:
    c = [r for r in results if r["setup"] == sname and merged(r)[0] >= 30 and min(r["2024"].get("pf", 0) or 0, r["2025"].get("pf", 0) or 0) >= 1.0]
    if c:
        picks.append(max(c, key=lambda r: merged(r)[1] / max(1, merged(r)[0])))
for r in sorted(picks, key=lambda r: r["2026"].get("net", -9999) if r["2026"].get("n") else -9999, reverse=True):
    lines.append(line(r))
lines += ["", "## D. win rate against target size (filter none), shows the 70% trade-off"]
for sname in SETUPS:
    row = [r for r in results if r["setup"] == sname and r["filter"] == "none" and r["exit"].startswith("tp")]
    if row and row[0]["all"].get("n", 0) >= 40:
        lines.append(sname + " || " + " | ".join(f"{r['exit']}: {r['all']['win']}% net{r['all']['net']}p" for r in row))
open(os.path.join(OUT, "summary_v2.md"), "w").write("\n".join(lines) + "\n")
json.dump({"generated": dt.datetime.now(UTC).isoformat(), "volatility": vol_ctx, "tested": tested,
           "results": [{k: v for k, v in r.items()} for r in results]},
          open(os.path.join(OUT, "backtest_v2.json"), "w"), default=str)
print("\n".join(lines))
