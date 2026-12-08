# FVG(1h) + 5m confirmation, same rules, but in different windows of the day (Iraq time, UTC+3)
import os, sys, runpy, io, contextlib, datetime as dt
from collections import defaultdict
sys.argv = ["x", "/tmp/claude-0/-home-claude/8507117a-8462-5db1-94f0-89c2187b5a5a/scratchpad/v2h", "data/XAUUSD_5m.csv.gz"]
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path("backtest_v2.py")
ns = {}; exec(open("/tmp/claude-0/-home-claude/8507117a-8462-5db1-94f0-89c2187b5a5a/scratchpad/exit3.py").read().split("res = defaultdict")[0].split("with contextlib")[1].split("\n",2)[2], {**g, "g": g, "N": g["N"], "PIP": 0.1, "SP": 3}, ns)
run = ns["run"]
T, O, H, L, C, DT, N = g["T"], g["O"], g["H"], g["L"], g["C"], g["DT"], g["N"]
E50, E200, H_OF, VIEW = g["E50"], g["E200"], g["H_OF"], g["VIEW"]
IQH = [(d.hour + 3) % 24 for d in DT]
IQD = [(d + dt.timedelta(hours=3)).date() for d in DT]
# index bars by Iraq date
byday = defaultdict(list)
for i in range(N): byday[IQD[i]].append(i)
LEN = int(os.environ.get("WLEN", "3"))
def window_trades(start):
    out = []
    for day, idx in byday.items():
        if day.weekday() >= 5: continue
        w = [i for i in idx if start <= IQH[i] < start + LEN]
        if len(w) < 6 * LEN: continue
        ws, we = w[0], w[-1] + 1
        h = H_OF[ws]
        if h < 210: continue
        ref = O[ws]; bias = 1 if E50[h - 1] > E200[h - 1] else -1
        lv = g["h1_fvg"](h, bias, ref)
        if lv is None or not ((bias == 1 and lv < ref - 0.5) or (bias == -1 and lv > ref + 0.5)): continue
        o, hh, ll, cc = VIEW[bias]; e = lv * bias
        for i in range(ws, we):
            if ll[i] > e or cc[i] <= e: continue
            risk = (cc[i] - ll[i]) / 0.1 + 10
            if risk > 100: continue
            if not g["near_news"](i):
                out.append((day.year, run(bias, i + 1, cc[i], max(70, round(risk)), False)[0]))
            break
    return out
def st(ps):
    if not ps: return "n0"
    gw = sum(p for p in ps if p > 0); gl = -sum(p for p in ps if p <= 0)
    return f"n{len(ps):3d} win {round(100*sum(1 for p in ps if p>0)/len(ps)):2d}% net {round(sum(ps)):5d} pf {round(gw/gl,2) if gl else 99}"
print(f"window length {LEN}h, Iraq time")
for s in range(0, 24):
    tr = window_trades(s)
    ys = " | ".join(f"{y}: {st([p for yy,p in tr if yy==y])}" for y in (2024, 2025, 2026))
    print(f"{s:02d}:00-{(s+LEN)%24:02d}:00  {st([p for _,p in tr])}  ||  {ys}")

# combination: 13:00-16:00 Iraq + New York from 09:00 New York to 19:00 Iraq
NYMIN, WIN, CTX = g["NYMIN"], g["WIN"], g["CTX"]
def ny_trades():
    out = []
    for day in CTX:
        c = CTX[day]; px = c["levels"].get("fvg_h1")
        if px is None: continue
        d = c["bias"]; e = px * d; o, h, l, cc = VIEW[d]
        for i in range(c["ws"], c["we"]):
            if not WIN[i] or NYMIN[i] < 540 or l[i] > e or cc[i] <= e: continue
            risk = (cc[i] - l[i]) / 0.1 + 10
            if risk > 100: continue
            if not g["near_news"](i): out.append((day.year, run(d, i + 1, cc[i], max(70, round(risk)), False)[0]))
            break
    return out
a, b = window_trades(13), ny_trades()
both = a + b
print()
print("13-16 Iraq:", st([p for _,p in a]))
print("New York from 09:00:", st([p for _,p in b]))
print("both:", st([p for _,p in both]), "||", " | ".join(f"{y}: {st([p for yy,p in both if yy==y])}" for y in (2024,2025,2026)))
