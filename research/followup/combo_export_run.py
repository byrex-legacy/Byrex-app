import os, json, runpy, sys
os.environ["WLEN"] = "3"
src = open(os.path.join(os.path.dirname(__file__), "hours.py")).read()
src = src.split('print(f"window length')[0]
g = {"__name__": "x", "__file__": os.path.join(os.path.dirname(__file__), "hours.py")}
exec(src, g)
gg = g["g"]; run = g["run"]; VIEW = g["VIEW"]; T = g["T"]; IQH = g["IQH"]; byday = g["byday"]; LEN = 3
NYMIN, WIN, CTX = gg["NYMIN"], gg["WIN"], gg["CTX"]
fund = gg["fundamental"]
out = []
# window A: 13:00-16:00 Iraq
for day, idx in byday.items():
    if day.weekday() >= 5: continue
    w = [i for i in idx if 13 <= IQH[i] < 16]
    if len(w) < 18: continue
    ws, we = w[0], w[-1] + 1; h = gg["H_OF"][ws]
    if h < 210: continue
    ref = gg["O"][ws]; bias = 1 if gg["E50"][h-1] > gg["E200"][h-1] else -1
    lv = gg["h1_fvg"](h, bias, ref)
    if lv is None or not ((bias == 1 and lv < ref - 0.5) or (bias == -1 and lv > ref + 0.5)): continue
    o, hh, ll, cc = VIEW[bias]; e = lv * bias
    for i in range(ws, we):
        if ll[i] > e or cc[i] <= e: continue
        risk = (cc[i] - ll[i]) / 0.1 + 10
        if risk > 100: continue
        if not gg["near_news"](i):
            sl = max(70, round(risk)); out.append({"w": "A", "day": str(day), "bar": T[i], "d": bias, "entry": round(cc[i]*bias, 3), "sl": sl, "pips": round(run(bias, i+1, cc[i], sl, False)[0], 1)})
        break
# window B: New York, plan at 08:00, entries from 09:00
for day in CTX:
    c = CTX[day]; px = c["levels"].get("fvg_h1")
    if px is None: continue
    d = c["bias"]; e = px * d; o, h, l, cc = VIEW[d]
    for i in range(c["ws"], c["we"]):
        if not WIN[i] or NYMIN[i] < 540 or l[i] > e or cc[i] <= e: continue
        risk = (cc[i] - l[i]) / 0.1 + 10
        if risk > 100: continue
        if not gg["near_news"](i):
            sl = max(70, round(risk)); out.append({"w": "B", "day": str(day), "bar": T[i], "d": d, "entry": round(cc[i]*d, 3), "sl": sl, "pips": round(run(d, i+1, cc[i], sl, False)[0], 1)})
        break
out.sort(key=lambda x: x["bar"])
json.dump(out, open(os.environ["OUTF"], "w"))
R = [x["pips"] / x["sl"] for x in out]   # result in units of risk
eq = pk = dd = 0; worst = s = 0; daymap = {}
for x, r in zip(out, R):
    eq += r; pk = max(pk, eq); dd = max(dd, pk - eq); s = s + 1 if r <= 0 else 0; worst = max(worst, s)
    daymap[x["day"]] = daymap.get(x["day"], 0) + r
print("trades", len(out), "pips", round(sum(x["pips"] for x in out)), "win", round(100*sum(1 for r in R if r > 0)/len(R), 1))
print("in risk units: total", round(sum(R), 1), "R | max drawdown", round(dd, 1), "R | worst losing streak", worst, "| worst day", round(min(daymap.values()), 2), "R")
for risk in (0.5, 1, 2):
    bal = 1.0; peak = 1.0; mdd = 0
    for r in R:
        bal *= 1 + r * risk / 100; peak = max(peak, bal); mdd = max(mdd, 1 - bal / peak)
    print(f"risk {risk}% per signal: balance x{bal:.2f} over 3 years, worst drop {100*mdd:.1f}%")
