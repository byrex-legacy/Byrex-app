import sys, runpy, io, contextlib, datetime as dt
from collections import defaultdict
sys.argv = ["x", "/tmp/claude-0/-home-claude/8507117a-8462-5db1-94f0-89c2187b5a5a/scratchpad/v2e", "data/XAUUSD_5m.csv.gz"]
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path("backtest_v2.py")
N, PIP, SP = g["N"], 0.1, 3
def run(d, j, e, sl, lock2):
    o, h, l, c = g["VIEW"][d]
    end = min(N, j + 288); stop = e - sl * PIP; parts = []; stage = 0  # stage 0: full, 1: after 1R, 2: after 2R
    for i in range(j, end):
        if l[i] <= stop:
            left = 1 - sum(p for p, _ in parts)
            parts.append((left, (stop - e) / PIP)); break
        if stage == 0 and h[i] >= e + sl * PIP:
            parts.append((0.5, sl)); stage = 1; stop = e
            if h[i] >= e + 2 * sl * PIP: pass
            continue
        if stage == 1 and h[i] >= e + 2 * sl * PIP:
            parts.append((0.25, 2 * sl)); stage = 2
            if lock2: stop = e + sl * PIP
            continue
        if stage == 2 and h[i] >= e + 3 * sl * PIP:
            parts.append((0.25, 3 * sl)); break
    else:
        left = 1 - sum(p for p, _ in parts)
        if left > 1e-9: parts.append((left, (c[end - 1] - e) / PIP))
    return sum(p * x for p, x in parts) - SP, stage
res = defaultdict(list)
for day in g["CTX"]:
    e = g["e_confirm"](day, "fvg_h1", False)
    if not e or g["near_news"](e["fill"]): continue
    y = day.year
    res[("old: half 1R, rest 3R", y)].append(g["run_managed"](e["d"], e["i"], e["px"], e["sl"], 3.0))
    for lock2, name in ((False, "new: 50% 1R, 25% 2R, 25% 3R, stop at entry"), (True, "new + stop to 1R after 2R")):
        p, st = run(e["d"], e["i"], e["px"], e["sl"], lock2)
        res[(name, y)].append(p)
names = sorted({k[0] for k in res})
for n in names:
    allp = [p for y in (2024, 2025, 2026) for p in res[(n, y)]]
    gw = sum(p for p in allp if p > 0); gl = -sum(p for p in allp if p <= 0)
    yrs = " | ".join(f"{y}: {round(100*sum(1 for p in res[(n,y)] if p>0)/len(res[(n,y)]),1)}% {round(sum(res[(n,y)]))}p" for y in (2024, 2025, 2026))
    eq = pk = dd = 0
    for p in allp: eq += p; pk = max(pk, eq); dd = max(dd, pk - eq)
    print(f"{n}: n{len(allp)} win {round(100*sum(1 for p in allp if p>0)/len(allp),1)}% net {round(sum(allp))} pf {round(gw/gl,2)} dd {round(dd)} || {yrs}")
