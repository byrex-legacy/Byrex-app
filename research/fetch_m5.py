# Downloads XAU/USD spot 1-minute candles from Dukascopy (with tick volume) and stores them as 5-minute bars.
# Output: research/data/XAUUSD_5m.csv.gz with columns: unix_time_utc,open,high,low,close,volume
# Fallback when Dukascopy is unreachable: HistData.com monthly 1-minute files (no volume).
import csv, gzip, io, json, lzma, os, re, struct, sys, time, urllib.request, urllib.parse, zipfile, datetime as dt
from concurrent.futures import ThreadPoolExecutor

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
START = dt.date(2024, 1, 1)
OUT = sys.argv[1] if len(sys.argv) > 1 else "research/data"
os.makedirs(OUT, exist_ok=True)
log = {"started": dt.datetime.utcnow().isoformat(), "errors": [], "source": None}


def get(url, data=None, headers=None, timeout=40):
    req = urllib.request.Request(url, data=data, headers={**UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def duka_day(day):
    url = f"https://datafeed.dukascopy.com/datafeed/XAUUSD/{day.year}/{day.month - 1:02d}/{day.day:02d}/BID_candles_min_1.bi5"
    base = int(dt.datetime(day.year, day.month, day.day, tzinfo=dt.timezone.utc).timestamp())
    for attempt in range(5):
        try:
            raw = get(url)
            if not raw:
                return day, []
            data = lzma.decompress(raw)
            rows = []
            for k in range(0, len(data) - 23, 24):
                t, o, c, l, h, v = struct.unpack(">5if", data[k:k + 24])
                if v > 0:
                    rows.append((base + t, o / 1000, h / 1000, l / 1000, c / 1000, v))
            return day, rows
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return day, []
            err = f"{day} HTTP {e.code}"
        except Exception as e:
            err = f"{day} {type(e).__name__} {str(e)[:80]}"
        time.sleep(2 + attempt * 4)
    log["errors"].append(err)
    return day, None


def to_5m(minutes):
    bars = {}
    for t, o, h, l, c, v in sorted(minutes):
        k = t - t % 300
        b = bars.get(k)
        if b is None:
            bars[k] = [k, o, h, l, c, v]
        else:
            b[2] = max(b[2], h); b[3] = min(b[3], l); b[4] = c; b[5] += v
    return [bars[k] for k in sorted(bars)]


def dukascopy():
    days, d = [], START
    today = dt.datetime.utcnow().date()
    while d < today:
        if d.weekday() != 5:  # Saturday has no gold trading
            days.append(d)
        d += dt.timedelta(days=1)
    # probe first
    _, probe = duka_day(days[-3])
    if probe is None:
        return None
    minutes, missing = [], []
    with ThreadPoolExecutor(4) as ex:
        for day, rows in ex.map(duka_day, days):
            if rows is None:
                missing.append(str(day))
            else:
                minutes.extend(rows)
    log["dukascopy_days"] = len(days)
    log["dukascopy_missing"] = missing
    if len(missing) > 0.05 * len(days):
        return None
    return to_5m(minutes)


def histdata():
    est = dt.timezone(dt.timedelta(hours=-5))  # HistData uses EST without daylight saving
    minutes = []
    today = dt.datetime.utcnow().date()
    y, m = START.year, START.month
    while (y, m) <= (today.year, today.month):
        page = f"https://www.histdata.com/download-free-forex-historical-data/?/ascii/1-minute-bar-quotes/xauusd/{y}/{m}"
        try:
            html = get(page).decode("utf-8", "replace")
            tk = re.search(r'id="tk" value="([^"]+)"', html).group(1)
            body = urllib.parse.urlencode({"tk": tk, "date": y, "datemonth": f"{y}{m:02d}", "platform": "ASCII",
                                           "timeframe": "M1", "fxpair": "XAUUSD"}).encode()
            z = zipfile.ZipFile(io.BytesIO(get("https://www.histdata.com/get.php", body, {"Referer": page})))
            name = next(n for n in z.namelist() if n.endswith(".csv"))
            for line in z.read(name).decode().splitlines():
                p = line.split(";")
                t = dt.datetime.strptime(p[0], "%Y%m%d %H%M%S").replace(tzinfo=est)
                minutes.append((int(t.timestamp()), float(p[1]), float(p[2]), float(p[3]), float(p[4]), 0.0))
        except Exception as e:
            log["errors"].append(f"histdata {y}-{m} {type(e).__name__} {str(e)[:80]}")
        m += 1
        if m == 13:
            y, m = y + 1, 1
    return to_5m(minutes) if minutes else None


bars = dukascopy()
if bars:
    log["source"] = "dukascopy XAUUSD spot (bid), tick volume"
else:
    bars = histdata()
    if bars:
        log["source"] = "histdata XAUUSD spot, no volume"
if bars:
    with gzip.open(os.path.join(OUT, "XAUUSD_5m.csv.gz"), "wt") as f:
        w = csv.writer(f)
        w.writerow(["t", "o", "h", "l", "c", "v"])
        for b in bars:
            w.writerow([b[0], round(b[1], 3), round(b[2], 3), round(b[3], 3), round(b[4], 3), round(b[5], 4)])
    log["bars"] = len(bars)
    log["from"] = dt.datetime.utcfromtimestamp(bars[0][0]).isoformat()
    log["to"] = dt.datetime.utcfromtimestamp(bars[-1][0]).isoformat()
log["errors"] = log["errors"][:50]
log["finished"] = dt.datetime.utcnow().isoformat()
json.dump(log, open(os.path.join(OUT, "fetch_log.json"), "w"), indent=1)
print(json.dumps({k: v for k, v in log.items() if k != "dukascopy_missing"}, indent=1))
