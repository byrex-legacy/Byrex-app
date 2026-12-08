import sys, runpy, io, contextlib
from collections import defaultdict
sys.argv = ["x", "/tmp/claude-0/-home-claude/8507117a-8462-5db1-94f0-89c2187b5a5a/scratchpad/v2f", "data/XAUUSD_5m.csv.gz"]
with contextlib.redirect_stdout(io.StringIO()):
    g = runpy.run_path("backtest_v2.py")
ns = {}; exec(open("/tmp/claude-0/-home-claude/8507117a-8462-5db1-94f0-89c2187b5a5a/scratchpad/exit3.py").read().split("res = defaultdict")[0].split("with contextlib")[1].split("\n",2)[2], {**g, "g": g, "N": g["N"], "PIP": 0.1, "SP": 3}, ns)
run = ns["run"]
H, L, C, O, NYMIN, CTX, days = g["H"], g["L"], g["C"], g["O"], g["NYMIN"], g["CTX"], g["days"]
rows = []
for n_, day in enumerate(days):
    if day not in CTX: continue
    c = CTX[day]
    e = g["e_confirm"](day, "fvg_h1", False)
    if not e or g["near_news"](e["fill"]): continue
    d, i, px = e["d"], e["fill"], abs(e["px"])
    pips, _ = run(e["d"], e["i"], e["px"], e["sl"], False)
    f = {}
    # 1 discount/premium: entry below the middle of the previous day's range for buys, above for sells
    mid = (c["PDH"] + c["PDL"]) / 2
    f["premium/discount (day)"] = (px < mid) if d == 1 else (px > mid)
    # 1b same on the last 5 days
    lo = min(L[CTX[x]["a"]] if False else min(L[g["sess_rng"][x][0]:g["sess_rng"][x][1]]) for x in days[max(0, n_-5):n_])
    hi = max(max(H[g["sess_rng"][x][0]:g["sess_rng"][x][1]]) for x in days[max(0, n_-5):n_])
    f["premium/discount (week)"] = (px < (hi + lo) / 2) if d == 1 else (px > (hi + lo) / 2)
    # 2 liquidity taken earlier in the session on the opposite side (sell-side for buys)
    # sweep must happen after the level was formed and before the entry candle
    lon = [k for k in range(c["a"], i) if 120 <= NYMIN[k] < 420]
    after_asia = range(lon[0] if lon else c["ws"], i)
    after_lon = range(c["ws"], i)
    def took(rng, lv):
        if lv is None or not len(rng): return False
        return (min(L[k] for k in rng) < lv) if d == 1 else (max(H[k] for k in rng) > lv)
    f["liquidity sweep first"] = took(after_asia, c.get("AL") if d == 1 else c.get("AH")) or took(after_lon, c.get("LL") if d == 1 else c.get("LH")) or took(range(c["a"], i), c["PDL"] if d == 1 else c["PDH"])
    # 3 silver bullet hour (10:00-11:00 New York)
    f["silver bullet hour"] = 600 <= NYMIN[i] < 660
    f["New York open hour (08:00-09:00)"] = 480 <= NYMIN[i] < 540
    # 4 order block next to the FVG (within $3)
    ob = g["h1_ob"](g["H_OF"][c["ws"]], c["bias"], c["ref"])
    f["order block confluence"] = ob is not None and abs(ob - c["levels"]["fvg_h1"]) <= 3
    # 5 daily bias agrees (yesterday closed in the trade direction)
    pa, pb = g["sess_rng"][days[n_ - 1]]
    f["daily candle agrees"] = (C[pb - 1] > O[pa]) if d == 1 else (C[pb - 1] < O[pa])
    f["_old"] = g["run_managed"](e["d"], e["i"], e["px"], e["sl"], 3.0)
    f["_tp150"] = g["run_trade"](e["d"], e["i"], e["px"], e["sl"], 150)
    f["_rr1"] = g["run_trade"](e["d"], e["i"], e["px"], e["sl"], e["sl"])
    rows.append((day.year, pips, f))
def st(ps):
    if not ps: return "n0"
    gw = sum(p for p in ps if p > 0); gl = -sum(p for p in ps if p <= 0)
    return f"n{len(ps)} win {round(100*sum(1 for p in ps if p>0)/len(ps))}% net {round(sum(ps))} pf {round(gw/gl,2) if gl else 99}"
print("BASE FVG:", st([r[1] for r in rows]), "||", " | ".join(f"{y}: {st([r[1] for r in rows if r[0]==y])}" for y in (2024,2025,2026)))
for k in [k for k in rows[0][2] if not k.startswith("_")]:
    for val in (True, False):
        sub = [r for r in rows if r[2][k] == val]
        print(f"{k} = {val}:", st([r[1] for r in sub]), "||", " | ".join(f"{y}: {st([r[1] for r in sub if r[0]==y])}" for y in (2024,2025,2026)))

print()
for ex in ("_old", "_tp150", "_rr1"):
    for val in (True, False):
        sub = [r for r in rows if (480 <= 0) or r[2]["New York open hour (08:00-09:00)"] == val]
        print(ex, "first hour", val, st([r[2][ex] for r in sub]), "||", " | ".join(f"{y}: {st([r[2][ex] for r in sub if r[0]==y])}" for y in (2024,2025,2026)))
print()
fh = "New York open hour (08:00-09:00)"
for name, cond in (("after first hour", lambda f: not f[fh]), ("after first hour + sweep", lambda f: not f[fh] and f["liquidity sweep first"]),
                   ("after first hour, no sweep", lambda f: not f[fh] and not f["liquidity sweep first"])):
    sub = [r for r in rows if cond(r[2])]
    print(name, st([r[1] for r in sub]), "||", " | ".join(f"{y}: {st([r[1] for r in sub if r[0]==y])}" for y in (2024,2025,2026)))
    ps=[r[1] for r in sub]; eq=pk=dd=0; s=w=0
    for p in ps:
        eq+=p; pk=max(pk,eq); dd=max(dd,pk-eq); s = s+1 if p<=0 else 0; w=max(w,s)
    print("   drawdown", round(dd), "worst losing streak", w)
print()
# variant B: start looking only from 09:00 New York (plan still made at 08:00)
WIN = g["WIN"]; VIEW = g["VIEW"]
def confirm_from(day, startmin):
    c = CTX[day]; px = c["levels"].get("fvg_h1")
    if px is None: return None
    d = c["bias"]; e = px * d; o, h, l, cc = VIEW[d]
    for i in range(c["ws"], c["we"]):
        if not WIN[i] or NYMIN[i] < startmin or l[i] > e or cc[i] <= e: continue
        risk = (cc[i] - l[i]) / 0.1 + 10
        if risk > 100: continue
        return {"d": d, "i": i + 1, "px": cc[i], "sl": max(70, round(risk)), "fill": i}
    return None
sub = []
for day in CTX:
    e = confirm_from(day, 540)
    if not e or g["near_news"](e["fill"]): continue
    sub.append((day.year, run(e["d"], e["i"], e["px"], e["sl"], False)[0]))
print("look from 09:00", st([p for _, p in sub]), "||", " | ".join(f"{y}: {st([p for yy, p in sub if yy==y])}" for y in (2024,2025,2026)))
ps=[p for _,p in sub]; eq=pk=dd=0; s=w=0
for p in ps:
    eq+=p; pk=max(pk,eq); dd=max(dd,pk-eq); s = s+1 if p<=0 else 0; w=max(w,s)
print("   drawdown", round(dd), "worst losing streak", w)
