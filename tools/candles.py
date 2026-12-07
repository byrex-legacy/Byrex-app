# Fetches real daily XAU/USD spot candles and writes candles/<SYM>.json (run by GitHub Actions).
import json, lzma, os, struct, sys, urllib.request, datetime as dt

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
out_dir = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(os.path.join(out_dir, "candles"), exist_ok=True)
now = dt.datetime.now(dt.timezone.utc)

def get(url, binary=False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=12) as r:
        b = r.read()
        return b if binary else b.decode("utf-8", "replace")

def yahoo(ysym):
    j = json.loads(get(f"https://query1.finance.yahoo.com/v8/finance/chart/{ysym}?range=1y&interval=1d"))
    r = j["chart"]["result"][0]; q = r["indicators"]["quote"][0]; out = []
    for i, t in enumerate(r["timestamp"]):
        o, h, l, c = q["open"][i], q["high"][i], q["low"][i], q["close"][i]
        if None in (o, h, l, c): continue
        out.append({"t": dt.datetime.fromtimestamp(t, dt.timezone.utc).strftime("%Y-%m-%d"), "o": round(o, 2), "h": round(h, 2), "l": round(l, 2), "c": round(c, 2)})
    return out, r["meta"].get("regularMarketPrice")

def duka_hours(sym, day, point):
    # hourly BID candles for one UTC day (month is 0-based in the URL)
    url = f"https://datafeed.dukascopy.com/datafeed/{sym}/{day.year}/{day.month-1:02d}/{day.day:02d}/BID_candles_hour_1.bi5"
    raw = get(url, True)
    if not raw: return []
    data = lzma.decompress(raw); rows = []
    for k in range(0, len(data) - 23, 24):
        t, o, c, l, h, v = struct.unpack(">5if", data[k:k+24])
        rows.append((t, o * point, h * point, l * point, c * point, v))
    return rows

def duka_daily(sym, point, days=110):
    from concurrent.futures import ThreadPoolExecutor
    ds = [(now - dt.timedelta(days=k)).date() for k in range(days, -1, -1)]
    ds = [d for d in ds if d.weekday() != 5]
    errs = []
    def one(d):
        try:
            import time, random; time.sleep(random.uniform(.2, .6))
            rows = [r for r in duka_hours(sym, d, point) if r[5] > 0]
            if rows:
                return {"t": d.isoformat(), "o": round(rows[0][1], 2), "h": round(max(r[2] for r in rows), 2), "l": round(min(r[3] for r in rows), 2), "c": round(rows[-1][4], 2)}
        except Exception as e:
            errs.append(str(e)[:80])
        return None
    with ThreadPoolExecutor(2) as ex:
        out = [x for x in ex.map(one, ds) if x]
    status["duka_errs"] = errs[:5] + [len(errs)]
    return out

status = {"updated": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "tries": {}}
best = {}
for sym, ysym, point in (("XAUUSD", "XAUUSD=X", 0.001), ("XAGUSD", "XAGUSD=X", 0.001)):
    try:
        c, rp = yahoo(ysym); status["tries"][sym + " yahoo " + ysym] = {"ok": bool(c), "n": len(c), "last": c[-1] if c else None, "rmp": rp}
        if c and sym not in best: best[sym] = ("yahoo " + ysym, c)
    except Exception as e:
        status["tries"][sym + " yahoo " + ysym] = {"ok": False, "err": str(e)[:200]}
    if sym == "XAUUSD":
        try:
            c = duka_daily(sym, point); status["tries"][sym + " dukascopy"] = {"ok": bool(c), "n": len(c), "last": c[-3:] if c else None}
            if c: best[sym] = ("dukascopy spot", c)
        except Exception as e:
            status["tries"][sym + " dukascopy"] = {"ok": False, "err": str(e)[:200]}
        try:
            c, rp = yahoo("GC=F"); status["tries"]["GC=F"] = {"ok": bool(c), "n": len(c), "last": c[-1] if c else None, "rmp": rp}
            if c and sym not in best: best[sym] = ("yahoo GC=F futures", c)
        except Exception as e:
            status["tries"]["GC=F"] = {"ok": False, "err": str(e)[:200]}
for sym, (src, c) in best.items():
    json.dump({"sym": sym, "src": src, "updated": status["updated"], "d": c[-400:]}, open(os.path.join(out_dir, "candles", sym + ".json"), "w"), separators=(",", ":"))
status["chosen"] = {k: v[0] for k, v in best.items()}
json.dump(status, open(os.path.join(out_dir, "status.json"), "w"), indent=1)
print(json.dumps(status, indent=1))
