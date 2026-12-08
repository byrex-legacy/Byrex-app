# Checks how fresh different free gold/silver price sources are (run on GitHub).
import json, time, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20) as r:
        return json.loads(r.read())
now = time.time()
print("now", time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(now)))
for s in ["XAUUSD=X", "XAGUSD=X", "GC=F", "SI=F", "EURUSD=X", "DX-Y.NYB", "NQ=F", "^NDX", "BTC-USD"]:
    try:
        j = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.request.quote(s)}?range=1d&interval=1m")
        m = j["chart"]["result"][0]["meta"]; ts = j["chart"]["result"][0].get("timestamp") or [0]
        print(f"yahoo {s:10s} price {m.get('regularMarketPrice')} lastTrade {round((now - m.get('regularMarketTime', 0))/60,1)} min ago, last 1m bar {round((now - ts[-1])/60,1)} min ago, exch {m.get('exchangeName')} delay {m.get('exchangeDataDelayedBy')}")
    except Exception as e:
        print("yahoo", s, "ERR", str(e)[:100])
for name, u in [("swissquote XAU", "https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/XAU/USD"),
                ("swissquote XAG", "https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/XAG/USD"),
                ("binance PAXG", "https://data-api.binance.vision/api/v3/ticker/price?symbol=PAXGUSDT"),
                ("gold-api XAU", "https://api.gold-api.com/price/XAU"), ("gold-api XAG", "https://api.gold-api.com/price/XAG")]:
    try:
        j = get(u); print(name, json.dumps(j)[:300])
    except Exception as e:
        print(name, "ERR", str(e)[:100])
