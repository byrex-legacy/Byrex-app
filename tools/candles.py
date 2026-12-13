# Publishes real market data for the BYREX app to the "data" branch (run by GitHub Actions).
# quotes.json: price, daily change and an intraday sparkline for each symbol.
# candles/XAUUSD.json, candles/XAGUSD.json: daily candles; *_H.json: hourly candles (real spot prices from Dukascopy).
# candles/<market>.json and _H.json for the other markets in the app's analyses (NAS100, BTCUSD, EURUSD...).
# Physical market prices from public Telegram channels: dollar (PMCgroup), gold (nrxuhwall), PAMP silver (YarGold_Co).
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

def spot(metal):
    """real-time spot price (USD per ounce): gold-api.com, Swissquote as backup"""
    try:
        with urllib.request.urlopen(urllib.request.Request(f"https://api.gold-api.com/price/{metal}", headers=UA), timeout=10) as r:
            v = float(json.loads(r.read())["price"])
            if v > 0: return v
    except Exception:
        pass
    with urllib.request.urlopen(urllib.request.Request(f"https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/{metal}/USD", headers=UA), timeout=10) as r:
        sp = json.loads(r.read())[0]["spreadProfilePrices"][0]
        return (sp["bid"] + sp["ask"]) / 2

QUOTES = [("XAUUSD", "GC=F"), ("XAGUSD", "SI=F"), ("EURUSD", "EURUSD=X"), ("DXY", "DX-Y.NYB"),
          ("BTCUSD", "BTC-USD"), ("ETHUSD", "ETH-USD"), ("NAS100", "NQ=F"),
          ("XPTUSD", "PL=F"), ("USOIL", "CL=F"), ("GBPUSD", "GBPUSD=X"), ("USDJPY", "JPY=X"),
          ("SOLUSD", "SOL-USD"), ("XRPUSD", "XRP-USD"), ("US30", "YM=F"), ("SPX500", "ES=F"),
          ("AAPL", "AAPL"), ("NVDA", "NVDA"), ("TSLA", "TSLA")]
SPOT = {"XAUUSD": "XAU", "XAGUSD": "XAG"}   # Yahoo only has futures for metals: shift them to the live spot price
DELAYED = {"DXY": 10, "NAS100": 10, "XPTUSD": 10, "USOIL": 10, "US30": 10, "SPX500": 10, "AAPL": 15, "NVDA": 15, "TSLA": 15}          # minutes late on the free source
status = {"updated": stamp, "errors": {}}
basis = {}
quotes = []
for sym, ysym in QUOTES:
    try:
        r = chart(ysym, "1d", "5m"); m = r["meta"]
        closes = [c for c in r["indicators"]["quote"][0].get("close") or [] if c is not None]
        price = m.get("regularMarketPrice") or (closes[-1] if closes else None)
        prev = m.get("chartPreviousClose") or m.get("previousClose")
        if not closes:
            # weekend or holiday: the 1-day window is empty, so show the last trading day (like TradingView)
            r5 = chart(ysym, "5d", "15m"); q5 = r5["indicators"]["quote"][0].get("close") or []
            pts = [(dt.datetime.fromtimestamp(t, dt.timezone.utc).date(), c) for t, c in zip(r5.get("timestamp") or [], q5) if c is not None]
            if pts:
                last_day = pts[-1][0]
                closes = [c for d0, c in pts if d0 == last_day]
                before = [c for d0, c in pts if d0 < last_day]
                price = closes[-1]
                prev = before[-1] if before else prev
        src = ysym
        if sym in SPOT and price:
            try:
                sp = spot(SPOT[sym]); b = price - sp
                if abs(b) < 0.05 * sp:   # sanity: futures and spot are close
                    basis[sym] = b; price = sp; prev = prev - b if prev else None
                    closes = [c - b for c in closes]; src = "spot"
            except Exception as e:
                status["errors"]["spot " + sym] = str(e)[:200]
        step = max(1, len(closes) // 40)
        item = {"sym": sym, "src": src, "p": round(price, 5) if price else price, "prev": prev,
                "chg": round((price / prev - 1) * 100, 3) if price and prev else None,
                "t": m.get("regularMarketTime"), "spark": [round(c, 5) for c in closes[::step]][-40:]}
        if sym in DELAYED: item["delay"] = DELAYED[sym]
        quotes.append(item)
    except Exception as e:
        status["errors"][sym] = str(e)[:200]
json.dump({"updated": stamp, "q": quotes}, open(os.path.join(out_dir, "quotes.json"), "w"), separators=(",", ":"))

def candles(ysym, rng, iv, b, fmt, dg=2):
    r = chart(ysym, rng, iv); q = r["indicators"]["quote"][0]; c = []
    for i, t in enumerate(r["timestamp"]):
        o, h, l, cl = q["open"][i], q["high"][i], q["low"][i], q["close"][i]
        if None in (o, h, l, cl): continue
        c.append({"t": dt.datetime.fromtimestamp(t, dt.timezone.utc).strftime(fmt), "o": round(o - b, dg), "h": round(max(o, h, l, cl) - b, dg), "l": round(min(o, h, l, cl) - b, dg), "c": round(cl - b, dg)})  # Yahoo sometimes sends a high below the open
    return c

# gold and silver candles: real spot prices from Dukascopy (free, no key). The newest hours that Dukascopy
# has not published yet come from Yahoo futures, shifted by today's futures-spot gap. If Dukascopy fails,
# everything falls back to the shifted futures candles.
try:
    import dukascopy_python as duka
    from dukascopy_python.instruments import I_XAU_USD, I_XAG_USD
    DUKA = {"XAUUSD": I_XAU_USD, "XAGUSD": I_XAG_USD}
except Exception as e:
    duka = None; status["errors"]["dukascopy import"] = str(e)[:200]

def spot_candles(sym, unit, days, fmt, dg):
    end = now.replace(tzinfo=None); start = end - dt.timedelta(days=days)
    out = []
    for x in duka.fetch_candles(DUKA[sym], 1, unit, duka.OfferSide.BID, start, end):
        o, h, l, c = float(x.open), float(x.high), float(x.low), float(x.close)
        out.append({"t": x.timestamp.strftime(fmt), "o": round(o, dg), "h": round(max(o, h, l, c), dg), "l": round(min(o, h, l, c), dg), "c": round(c, dg)})
    return out

spot_hourly = {}
for sym, ysym, dg in (("XAUUSD", "GC=F", 2), ("XAGUSD", "SI=F", 3)):
    b = basis.get(sym, 0.0)
    for rng, iv, fmt, suf, keep, unit, days in (("1y", "1d", "%Y-%m-%d", "", 400, "DAY", 400), ("60d", "60m", "%Y-%m-%dT%H:%MZ", "_H", 700, "HOUR", 60)):
        try:
            yc = candles(ysym, rng, iv, b, fmt, dg)
        except Exception as e:
            yc = []; status["errors"][f"candles {sym}{suf}"] = str(e)[:200]
        c, src = yc, ysym
        if duka:
            try:
                sc = spot_candles(sym, getattr(duka.TimeUnit, unit), days, fmt, dg)
                if len(sc) > 20:
                    c = sc + [y for y in yc if y["t"] > sc[-1]["t"]]; src = "dukascopy"
                    if suf == "_H": spot_hourly[sym] = sc
            except Exception as e:
                status["errors"][f"dukascopy {sym}{suf}"] = str(e)[:200]
        if c:
            meta = {"sym": sym, "src": src, "updated": stamp, "d": c[-keep:]}
            if src != "dukascopy": meta["shift"] = round(-b, 2)
            json.dump(meta, open(os.path.join(out_dir, "candles", sym + suf + ".json"), "w"), separators=(",", ":"))

# daily change of gold and silver from real spot prices: previous close = last spot price before the current
# trading day started (17:00 New York, like TradingView). On weekends this shows Friday's change.
try:
    from zoneinfo import ZoneInfo
    NY = ZoneInfo("America/New_York")
    changed = False
    for q in quotes:
        hs = spot_hourly.get(q["sym"])
        if not hs or not q.get("p"): continue
        last_t = dt.datetime.strptime(hs[-1]["t"], "%Y-%m-%dT%H:%MZ").replace(tzinfo=dt.timezone.utc)
        ny = last_t.astimezone(NY)
        start = ny.replace(hour=17, minute=0, second=0, microsecond=0)
        if ny < start: start -= dt.timedelta(days=1)
        start_utc = start.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
        before = [h for h in hs if h["t"] < start_utc]
        if before:
            pc = before[-1]["c"]; q["prev"] = pc; q["chg"] = round((q["p"] / pc - 1) * 100, 3); q["prev_src"] = "dukascopy"; changed = True
    if changed:
        json.dump({"updated": stamp, "q": quotes}, open(os.path.join(out_dir, "quotes.json"), "w"), separators=(",", ":"))
except Exception as e:
    status["errors"]["spot change"] = str(e)[:200]

# other markets the analysis channels talk about (charts in the app's "other markets" analyses)
MARKETS = [("NAS100", "^NDX", 2), ("US30", "^DJI", 2), ("SPX500", "^GSPC", 2), ("BTCUSD", "BTC-USD", 2), ("ETHUSD", "ETH-USD", 2),
           ("DXY", "DX-Y.NYB", 3), ("USOIL", "CL=F", 2), ("EURUSD", "EURUSD=X", 5), ("GBPUSD", "GBPUSD=X", 5), ("USDJPY", "JPY=X", 3),
           ("USDCHF", "CHF=X", 5), ("EURCHF", "EURCHF=X", 5), ("CADCHF", "CADCHF=X", 5), ("AUDUSD", "AUDUSD=X", 5)]
for sym, ysym, dg in MARKETS:
    for rng, iv, fmt, suf, keep in (("1y", "1d", "%Y-%m-%d", "", 400), ("60d", "60m", "%Y-%m-%dT%H:%MZ", "_H", 700)):
        try:
            c = candles(ysym, rng, iv, 0.0, fmt, dg)
            json.dump({"sym": sym, "src": ysym, "updated": stamp, "d": c[-keep:]}, open(os.path.join(out_dir, "candles", sym + suf + ".json"), "w"), separators=(",", ":"))
        except Exception as e:
            status["errors"][f"candles {sym}{suf}"] = str(e)[:200]
status["basis"] = {k: round(v, 2) for k, v in basis.items()}
status["quotes"] = [(q["sym"], q["p"], q["chg"], len(q["spark"])) for q in quotes]
json.dump(status, open(os.path.join(out_dir, "status.json"), "w"), indent=1)
print(json.dumps(status, indent=1))

# Local dollar price (IQD per 100 USD) from a public Telegram channel preview page.
import re, html as H
def local_usd():
    req = urllib.request.Request("https://t.me/s/PMCgroup", headers=UA)
    with urllib.request.urlopen(req, timeout=15) as r:
        page = r.read().decode("utf-8", "replace")
    out = []
    for blk in page.split('tgme_widget_message_wrap')[1:]:
        tm = re.search(r'<time[^>]*datetime="([^"]+)"', blk)
        tx = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', blk, re.S)
        if not tm or not tx: continue
        txt = H.unescape(re.sub(r'<[^>]+>', ' ', tx.group(1)))
        m = re.search(r'100\s*\$\s*=\s*([\d][\d,\.]{4,})', txt)
        if not m: continue
        v = int(re.sub(r'[^\d]', '', m.group(1)))
        if 100000 <= v <= 300000: out.append({"t": tm.group(1), "p": v})
    return out
try:
    lu = local_usd()
    if lu:
        qj = json.load(open(os.path.join(out_dir, "quotes.json")))
        qj["iqd"] = {"p": lu[-1]["p"], "t": lu[-1]["t"], "hist": [x["p"] for x in lu][-20:], "first": lu[0]["p"]}
        json.dump(qj, open(os.path.join(out_dir, "quotes.json"), "w"), separators=(",", ":"))
    status["iqd"] = lu[-3:] if lu else "none"
except Exception as e:
    status["errors"]["iqd"] = str(e)[:200]
json.dump(status, open(os.path.join(out_dir, "status.json"), "w"), indent=1)
print("iqd", status.get("iqd"))

# Physical gold (IQD per mithqal, 21 and 18 karat), euro (USD per 100 EUR) and PAMP silver (USD) from public Telegram channels.
def tg_posts(ch):
    req = urllib.request.Request(f"https://t.me/s/{ch}", headers=UA)
    with urllib.request.urlopen(req, timeout=15) as r:
        page = r.read().decode("utf-8", "replace")
    for blk in page.split('tgme_widget_message_wrap')[1:]:
        tm = re.search(r'<time[^>]*datetime="([^"]+)"', blk)
        tx = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', blk, re.S)
        if tm and tx:
            yield tm.group(1), H.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<br\s*/?>', '\n', tx.group(1))))
def save(key, val):
    qj = json.load(open(os.path.join(out_dir, "quotes.json")))
    qj[key] = val
    json.dump(qj, open(os.path.join(out_dir, "quotes.json"), "w"), separators=(",", ":"))
try:
    g = []
    for t, txt in tg_posts("nrxuhwall"):
        # the post has a selling part ("فرۆشتنی زێڕ") and then a buy-back part ("کڕینەوەی زێڕ")
        parts = re.split(r'[کڪ]ڕینەوە', txt, maxsplit=1)
        def karats(part):
            k = {}
            for kar, v in re.findall(r'(?:عەیار|عيار|عەيار)\s*(21|18|24)\D{0,12}?(\d[\d,\.]*)\s*هەزار', part):
                n = float(v.replace(',', '')) * 1000
                if 100000 <= n <= 5000000 and kar not in k: k[kar] = int(round(n))
            return k
        sell, buy = karats(parts[0]), (karats(parts[1]) if len(parts) > 1 else {})
        if "21" in sell: g.append({"t": t, "k21": sell["21"], "k18": sell.get("18"), "b21": buy.get("21"), "b18": buy.get("18")})
    if g:
        save("gold_iq", {**g[-1], "hist": [x["k21"] for x in g][-20:]})
    status["gold_iq"] = g[-2:] if g else "none"
except Exception as e:
    status["errors"]["gold_iq"] = str(e)[:200]
try:
    e = []
    for t, txt in tg_posts("PMCgroup"):   # euro: "100€=107.5$/108.5$"
        m = re.search(r'100\s*€\s*=\s*(\d+(?:\.\d+)?)\s*\$?\s*/\s*(\d+(?:\.\d+)?)', txt)
        if m:
            b, sl = float(m.group(1)), float(m.group(2))
            if 50 <= b <= 300 and 50 <= sl <= 300: e.append({"t": t, "b": b, "s": sl})
    if e:
        save("eur_iq", {"b": e[-1]["b"], "s": e[-1]["s"], "t": e[-1]["t"], "hist": [x["b"] for x in e][-20:]})
    status["eur_iq"] = e[-2:] if e else "none"
except Exception as ex:
    status["errors"]["eur_iq"] = str(ex)[:200]
try:
    a = []
    for t, txt in tg_posts("YarGold_Co"):
        m = re.search(r'زیوی\s*پاڵم[^$]{0,20}\$\s*(\d[\d,\.]*)', txt)
        if m:
            v = float(m.group(1).replace(',', ''))
            if 100 <= v <= 20000: a.append({"t": t, "p": v})
    if a:
        save("pamp_ag", {"p": a[-1]["p"], "t": a[-1]["t"], "hist": [x["p"] for x in a][-20:]})
    status["pamp_ag"] = a[-2:] if a else "none"
except Exception as e:
    status["errors"]["pamp_ag"] = str(e)[:200]
json.dump(status, open(os.path.join(out_dir, "status.json"), "w"), indent=1)
print("gold_iq", status.get("gold_iq"), "eur_iq", status.get("eur_iq"), "pamp_ag", status.get("pamp_ag"))
