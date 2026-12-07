# Publishes real market data for the BYREX app to the "data" branch (run by GitHub Actions).
# quotes.json: price, daily change and an intraday sparkline for each symbol.
# candles/XAUUSD.json, candles/XAGUSD.json: daily candles.
import json, os, sys, urllib.request, datetime as dt

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
out_dir = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(os.path.join(out_dir, "candles"), exist_ok=True)
now = dt.datetime.now(dt.timezone.utc)
stamp = now.strftime("%Y-%m-%dT%H:%M:%SZ")

def chart(ysym, rng, iv):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.request.quote(ysym)}?range={rng}&interval={iv}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=15) as r:
        return json.loads(r.read())["chart"]["result"][0]

QUOTES = [("XAUUSD", "GC=F"), ("XAGUSD", "SI=F"), ("EURUSD", "EURUSD=X"), ("DXY", "DX-Y.NYB"),
          ("BTCUSD", "BTC-USD"), ("ETHUSD", "ETH-USD"), ("NAS100", "NQ=F")]
status = {"updated": stamp, "errors": {}}
quotes = []
for sym, ysym in QUOTES:
    try:
        r = chart(ysym, "1d", "5m"); m = r["meta"]
        closes = [c for c in r["indicators"]["quote"][0]["close"] if c is not None]
        price = m.get("regularMarketPrice") or (closes[-1] if closes else None)
        prev = m.get("chartPreviousClose") or m.get("previousClose")
        step = max(1, len(closes) // 40)
        quotes.append({"sym": sym, "src": ysym, "p": price, "prev": prev,
                       "chg": round((price / prev - 1) * 100, 3) if price and prev else None,
                       "t": m.get("regularMarketTime"), "spark": [round(c, 5) for c in closes[::step]][-40:]})
    except Exception as e:
        status["errors"][sym] = str(e)[:200]
json.dump({"updated": stamp, "q": quotes}, open(os.path.join(out_dir, "quotes.json"), "w"), separators=(",", ":"))

for sym, ysym in (("XAUUSD", "GC=F"), ("XAGUSD", "SI=F")):
    try:
        r = chart(ysym, "1y", "1d"); q = r["indicators"]["quote"][0]; c = []
        for i, t in enumerate(r["timestamp"]):
            o, h, l, cl = q["open"][i], q["high"][i], q["low"][i], q["close"][i]
            if None in (o, h, l, cl): continue
            c.append({"t": dt.datetime.fromtimestamp(t, dt.timezone.utc).strftime("%Y-%m-%d"), "o": round(o, 2), "h": round(h, 2), "l": round(l, 2), "c": round(cl, 2)})
        json.dump({"sym": sym, "src": ysym, "updated": stamp, "d": c[-400:]}, open(os.path.join(out_dir, "candles", sym + ".json"), "w"), separators=(",", ":"))
    except Exception as e:
        status["errors"]["candles " + sym] = str(e)[:200]
status["quotes"] = [(q["sym"], q["p"], q["chg"], len(q["spark"])) for q in quotes]
json.dump(status, open(os.path.join(out_dir, "status.json"), "w"), indent=1)
print(json.dumps(status, indent=1))
