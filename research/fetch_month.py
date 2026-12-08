# Downloads one month of XAU/USD spot 1-minute candles from Dukascopy and stores 5-minute bars.
# Usage: fetch_month.py YYYY-MM out_dir      |  fetch_month.py merge in_dir out_file
import csv, glob, gzip, os, sys, datetime as dt
here = os.path.dirname(os.path.abspath(__file__))

if sys.argv[1] == "merge":
    rows = {}
    for p in sorted(glob.glob(os.path.join(sys.argv[2], "**", "*.csv.gz"), recursive=True)):
        with gzip.open(p, "rt") as f:
            r = csv.reader(f); next(r)
            for row in r:
                rows[int(row[0])] = row
    os.makedirs(os.path.dirname(sys.argv[3]), exist_ok=True)
    with gzip.open(sys.argv[3], "wt") as f:
        w = csv.writer(f); w.writerow(["t", "o", "h", "l", "c", "v"])
        for k in sorted(rows):
            w.writerow(rows[k])
    print("merged", len(rows), "bars")
    sys.exit(0)

import importlib.util
spec = importlib.util.spec_from_file_location("f", os.path.join(here, "fetch_m5.py"))
src = open(os.path.join(here, "fetch_m5.py")).read().split("bars = dukascopy()")[0]
ns = {"__file__": os.path.join(here, "fetch_m5.py")}
sys_argv = sys.argv
sys.argv = [sys.argv[0], sys_argv[2]]
exec(compile(src, "fetch_m5.py", "exec"), ns)
y, m = map(int, sys_argv[1].split("-"))
d = dt.date(y, m, 1)
days = []
while d.month == m and d < dt.datetime.utcnow().date():
    if d.weekday() != 5:
        days.append(d)
    d += dt.timedelta(days=1)
minutes, missing = [], []
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as ex:
    for day, rows in ex.map(ns["duka_day"], days):
        if rows is None:
            missing.append(str(day))
        else:
            minutes.extend(rows)
import time
for rnd in range(4):  # slow second passes for days the server refused (HTTP 503 = too many requests)
    if not missing:
        break
    time.sleep(30 + rnd * 30)
    again = []
    for ds in missing:
        day, rows = ns["duka_day"](dt.date.fromisoformat(ds))
        if rows is None:
            again.append(ds)
        else:
            minutes.extend(rows)
        time.sleep(3)
    missing = again
bars = ns["to_5m"](minutes)
os.makedirs(sys_argv[2], exist_ok=True)
with gzip.open(os.path.join(sys_argv[2], f"{sys_argv[1]}.csv.gz"), "wt") as f:
    w = csv.writer(f); w.writerow(["t", "o", "h", "l", "c", "v"])
    for b in bars:
        w.writerow([b[0], round(b[1], 3), round(b[2], 3), round(b[3], 3), round(b[4], 3), round(b[5], 4)])
print(sys_argv[1], "days", len(days), "missing", missing, "bars", len(bars), "errors", ns["log"]["errors"][:5])
if len(missing) > 2:
    sys.exit(1)
