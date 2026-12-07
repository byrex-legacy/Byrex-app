# Fetches real daily XAU/USD spot candles and writes candles/XAUUSD.json (run by GitHub Actions).
import csv, io, json, os, sys, time, urllib.request, datetime as dt

UA = {"User-Agent": "Mozilla/5.0 (BYREX data bot)"}
out_dir = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(os.path.join(out_dir, "candles"), exist_ok=True)
log = []

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")

def stooq(sym):
    txt = get(f"https://stooq.com/q/d/l/?s={sym}&i=d")
    rows = list(csv.DictReader(io.StringIO(txt)))
    if not rows or "Close" not in rows[0]:
        raise ValueError("stooq: unexpected response: " + txt[:120].replace("\n", " "))
    c = [{"t": r["Date"], "o": float(r["Open"]), "h": float(r["High"]), "l": float(r["Low"]), "c": float(r["Close"])} for r in rows if r.get("Close") not in (None, "", "0")]
    return c[-400:]

result = {"updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "sources": {}}
for sym, sq in (("XAUUSD", "xauusd"), ("XAGUSD", "xagusd")):
    try:
        c = stooq(sq)
        json.dump({"sym": sym, "src": "stooq spot", "updated": result["updated"], "d": c}, open(os.path.join(out_dir, "candles", sym + ".json"), "w"), separators=(",", ":"))
        result["sources"][sym] = {"ok": True, "n": len(c), "last": c[-1]}
    except Exception as e:
        result["sources"][sym] = {"ok": False, "err": str(e)[:300]}
json.dump(result, open(os.path.join(out_dir, "status.json"), "w"), indent=1)
print(json.dumps(result, indent=1))
