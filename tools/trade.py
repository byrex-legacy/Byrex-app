#!/usr/bin/env python3
"""BYREX trade plan for every analysis: entry, stop (always under 100 pips) and 3 targets (see TIERS).

Works on the OPENED (plain) data file, never on the sealed one.

  python3 trade.py make  plain.json <analysis id> <candles dir>   add a trade to one analysis
        --pull <price>  the price where the pullback drawn on the chart turns (measured like a zone): the entry waits there
        --nopull        the chart draws no pullback: enter at the written current price
  python3 trade.py check plain.json <candles dir>                 update outcomes of all open trades

<candles dir> holds <SYM>_H.json hourly candles from the "data" branch, e.g. made with:
  mkdir -p /tmp/c && for f in $(git ls-tree --name-only origin/data candles/); do git show origin/data:$f > /tmp/c/$(basename $f); done

Rules (set by Barham):
- entry: a price written on the chart as an entry / re-entry (label with "کڕین"/"فرۆشتن" or "دەرفەتێکی تری"), else the
  written current price of the chart (market entry at the time of the post).
- pullback: when the chart draws a pullback first, the entry waits at the price where it turns, never at the current price.
- late: when price already reached the stop or target 1 before the analysis went into the app, there is no trade plan and
  nothing is counted, because nobody could take it ("pub" in the trade = when it went into the app).
- session analyses (Asian, London, NY session charts): no trade plan, they are shown as analyses only.
- short analyses (H1 to H4): stop under 100 pips (95 at most), targets 100, 150 and 300 pips (target 1 is at least as far as the stop can be).
- longer analyses (H6 and up, daily, 2D, 3D, weekly): stop under 200 pips (195 at most), targets 200, 300 and 600 pips (target 1 is at least as far as the stop can be).
- stop: beyond the nearest swing low (buy) / swing high (sell) of the last 24 hourly candles if that fits under the
  maximum and is not closer than 60% of it, else exactly the maximum.
- result: target 1 before the stop = "hit"; the stop before target 1 = "miss". After target 1 the stop moves to the
  entry. The result records the highest target reached. A plan lasts one week: only the 7 days after it count; if neither target 1 nor the stop came in that week, it expires
  with no result (state "cancel") and the app hides it.
"""
import json, re, sys, os, datetime as dt

HOUR = dt.timedelta(hours=1)

PIP = {"XAUUSD": 0.1, "XAGUSD": 0.01, "DXY": 0.01, "USOIL": 0.01, "NAS100": 1, "US30": 1, "SPX500": 1, "BTCUSD": 1, "ETHUSD": 1}
# short analyses (sessions, H1 to H4): stop under 100 pips, targets 100/150/300
# longer analyses (H6 and up, daily, 2D, 3D, weekly): stop under 200 pips, targets 200/300/600
TIERS = {"short": (95, (100, 150, 300)), "long": (195, (200, 300, 600))}


def tier(tf):
    t = (tf or "").upper().replace(" ", "")
    if "SESSION" in t or "SCALP" in t or t in ("H1", "H2", "H3", "H4", "1H", "2H", "3H", "4H") or t.startswith("M"):
        return "short"
    return "long"


def pip(sym):
    if sym in PIP:
        return PIP[sym]
    return 0.01 if sym.endswith("JPY") else 0.0001


def rnd(sym, v):
    n = 3 if sym.endswith("JPY") else 5 if len(sym) == 6 and sym[:3] not in ("XAU", "XAG", "BTC", "ETH") else 2
    return round(v, n)


def ts(s):
    s = s if "T" in s else s + "T00:00:00Z"
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def candles(cdir, sym):
    f = os.path.join(cdir, f"{sym}_H.json")
    if not os.path.exists(f):
        return []
    d = json.load(open(f))["d"]
    return [dict(k, T=ts(k["t"])) for k in d]


def entry_level(a):
    for v in a.get("levels", []):
        t = v.get("l", "")
        if not v.get("inv") and ("دەرفەتێکی تری" in t or "کڕین" in t or "فرۆشتن" in t):
            return float(v["p"])
    return None


def draws_pullback(a):
    s = (a.get("target_note") or "") + " " + (a.get("main") or "")
    return bool(re.search("گەڕانەوە", s) or (a.get("bias") == "down" and re.search("بەرزبوونەوەیەکی|کەمێک بەرز", s)))


def finished_before(t, K, pub):
    """True when the stop or target 1 came between the post and pub (the moment it goes into the app)."""
    at, buy = ts(t["at"]), t["dir"] == "buy"
    h0, live = at.replace(minute=0, second=0, microsecond=0), not t.get("pend")
    for k in K:
        if k["T"] < h0 or k["T"] + HOUR > pub:
            continue  # the hour it was published in: the app's own 5-minute check decides
        if k["T"] == h0:
            # part of this hour is from before the post, so only its close says something sure
            lo = hi = k["c"]
        else:
            lo, hi = k["l"], k["h"]
        if not live:
            if not (lo <= t["entry"] if buy else hi >= t["entry"]):
                continue
            live = True
        if (lo <= t["sl"] or hi >= t["tp"][0]) if buy else (hi >= t["sl"] or lo <= t["tp"][0]):
            return True
    return False


def make(a, cdir, entry=None, at=None, pull=None, nopull=False, pub=None):
    sym, bias = a["sym"], a.get("bias")
    if bias not in ("up", "down"):
        return None
    if "SESSION" in (a.get("tf") or "").upper():  # session views move too fast: shown as analyses only, no trade plan
        return None
    d = "buy" if bias == "up" else "sell"
    P = pip(sym)
    SLMAX, TPS = TIERS[tier(a.get("tf"))]
    we = entry_level(a)
    start = entry
    price = float(entry if entry is not None else a["price"])
    if we is None and pull is None and not nopull and draws_pullback(a):
        print("PULLBACK: the text says price first pulls back. No trade was added. Look at the chart again:\n"
              "- it draws a pullback: measure the price where the drawn pullback turns (from the price axis, the same way as a zone) and run\n"
              "  the same command again with --pull <price>. This number is only for the trade plan, never write it in a text.\n"
              "- it draws no pullback: run the same command again with --nopull.", file=sys.stderr)
        return None
    if we is None and pull is not None:
        right = pull < price if bias == "up" else pull > price
        if not right or abs(pull - price) / price > 0.03:
            print("PULLBACK: %s is on the wrong side of %s or too far from it, measure again. No trade was added." % (pull, price), file=sys.stderr)
            return None
        if abs(pull - price) / P > 5:
            we = float(pull)
    entry = we if we is not None else (entry if entry is not None else float(a["price"]))
    at = ts(at or a["created_at"])
    K = [k for k in candles(cdir, sym) if k["T"] < at][-24:]
    sl = None
    if K:
        if d == "buy":
            lows = [k["l"] for k in K if k["l"] < entry and (entry - k["l"]) / P <= SLMAX - 5]
            if lows:
                sl = min(lows) - 5 * P
        else:
            highs = [k["h"] for k in K if k["h"] > entry and (k["h"] - entry) / P <= SLMAX - 5]
            if highs:
                sl = max(highs) + 5 * P
    MIN = round(SLMAX * 0.6)  # a stop closer than this gets hit by normal noise
    if sl is None or abs(entry - sl) / P < MIN:
        sl = entry - SLMAX * P if d == "buy" else entry + SLMAX * P
    assert abs(entry - sl) / P < SLMAX + 5
    s = 1 if d == "buy" else -1
    tps = [entry + s * n * P for n in TPS]
    now = float(start if start is not None else a["price"])
    if (d == "buy" and tps[0] <= now) or (d == "sell" and tps[0] >= now):
        return None  # target 1 is already behind the price: the move has happened, no plan
    pub = pub or dt.datetime.now(dt.timezone.utc)
    t = {"dir": d, "entry": rnd(sym, entry), "sl": rnd(sym, sl), "tp": [rnd(sym, x) for x in tps],
         "tps": list(TPS), "pend": we is not None and abs(we - float(start if start is not None else a["price"])) / P > 5,
         "at": at.strftime("%Y-%m-%dT%H:%M:%SZ"), "pub": pub.strftime("%Y-%m-%dT%H:%M:%SZ")}
    if finished_before(t, candles(cdir, sym), pub):
        print("LATE: price already reached the stop or target 1 before this analysis got into the app. No trade plan: "
              "publish it as an analysis only, and do not call it a hit or a miss.", file=sys.stderr)
        return None
    return t


NOTE = {
    "hit": ("{d}: نرخ گەیشتە ئامانجی {n}، واتە {p} پیپ قازانج.", "{d}: وصل السعر إلى الهدف {n}، أي ربح {p} نقطة.", "{d}: price reached target {n}, a gain of {p} pips."),
    "miss": ("{d}: نرخ پێش ئامانجی یەکەم ستۆپی گرت، واتە {p} پیپ زەرەر.", "{d}: ضرب السعر وقف الخسارة قبل الهدف الأول، أي خسارة {p} نقطة.", "{d}: price hit the stop before target 1, a loss of {p} pips."),
    "cancel": ("{d}: نرخ نەگەیشتە ئینتری، بۆیە ئەم مامەڵەیە نەکرایەوە.", "{d}: لم يصل السعر إلى نقطة الدخول، فلم تُفتح هذه الصفقة.", "{d}: price never reached the entry, so this trade did not open."),
}


def check(a, cdir, now):
    t = a.get("trade")
    if not t or a.get("outcome"):
        return False
    sym, P = a["sym"], pip(a["sym"])
    buy = t["dir"] == "buy"
    at = ts(t["at"])
    end = at + dt.timedelta(days=7)  # every plan expires after one week: later candles never count
    h0 = at.replace(minute=0, second=0, microsecond=0)
    if t.get("pub") and finished_before(t, candles(cdir, sym), ts(t["pub"])):
        a.pop("trade")  # it was over before anyone could take it: no plan, no result
        return True
    K = [k for k in candles(cdir, sym) if h0 + dt.timedelta(hours=1) <= k["T"] < end]
    live = not t.get("pend")
    best, stop, res, when = 0, t["sl"], None, None
    # the hour the trade opened in: its high and low may be from before the post, so it is a stop only when the hour
    # also closed beyond the stop. Otherwise the app's live 5-minute check decides.
    if live:
        k0 = next((k for k in candles(cdir, sym) if k["T"] == h0), None)
        if k0 and ((buy and k0["c"] <= stop) or (not buy and k0["c"] >= stop)):
            K = []
            res, when = "miss", k0["T"]
    for k in K:
        if not live:
            if k["l"] <= t["entry"] <= k["h"]:
                live = True
            else:
                continue
        # the stop first when a candle touches both (the careful reading)
        if (buy and k["l"] <= stop) or (not buy and k["h"] >= stop):
            res, when = ("hit" if best else "miss"), k["T"]
            break
        for i, tp in enumerate(t["tp"]):
            if (buy and k["h"] >= tp) or (not buy and k["l"] <= tp):
                best = max(best, i + 1)
        if best:
            stop = t["entry"]
        if best == 3:
            res, when = "hit", k["T"]
            break
    t["state"] = "tp%d" % best if best else ("open" if live else "wait")
    age = now - at
    if res is None and age > dt.timedelta(days=7):
        if best:
            res, when = "hit", now
        else:  # never opened, or open with no target and no stop in a week: expired, no result, hidden by the app
            res, when = "cancel", now
    if res is None:
        return True
    if res == "cancel":  # never opened: no result, the app hides it once it is a week old
        t["state"] = "cancel"
        return True
    a["outcome"] = {"hit": "hit", "miss": "miss", "cancel": "cancel"}[res]
    TPS = t.get("tps") or TIERS[tier(a.get("tf"))][1]
    pips = TPS[best - 1] if res == "hit" else round(abs(t["entry"] - t["sl"]) / P)
    a["pips"] = pips if res == "hit" else (-pips if res == "miss" else 0)
    dd = "%d/%d" % (when.day, when.month)
    k, ar, en = NOTE[res]
    a["outcome_note"], a["outcome_note_ar"], a["outcome_note_en"] = (x.format(d=dd, n=best, p=f"{pips:,}") for x in (k, ar, en))
    a["outcome_at"] = when.strftime("%Y-%m-%dT%H:%M:%SZ")
    return True


def main():
    cmd, path = sys.argv[1], sys.argv[2]
    d = json.load(open(path))
    items = d.get("analyses", []) + d.get("markets", [])
    if cmd == "make":
        aid, cdir = sys.argv[3], sys.argv[4]
        a = next(x for x in items if x["id"] == aid)
        o = sys.argv[5:]
        t = make(a, cdir, pull=float(o[o.index("--pull") + 1].replace(",", "")) if "--pull" in o else None, nopull="--nopull" in o)
        if t:
            a["trade"] = t
        print(json.dumps(t, ensure_ascii=False))
    elif cmd == "check":
        cdir = sys.argv[3]
        now = dt.datetime.now(dt.timezone.utc)
        for a in items:
            if check(a, cdir, now):
                print(a["id"], (a.get("trade") or {"state": "late, plan removed"}).get("state"), a.get("outcome"), a.get("pips"))
    json.dump(d, open(path, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
