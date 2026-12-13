# Collects gold analysis posts (text + chart images) from public Telegram channels for the BYREX analysis task.
# Output (branch "feeds"): posts.json and img/<channel>_<post>_<n>.(jpg|png). Keeps the last 10 days.
import html, json, os, re, sys, time, urllib.request, datetime as dt

OUT = sys.argv[1] if len(sys.argv) > 1 else "feeds"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
CHANNELS = {
    # gold_only=True: keep only posts that mention gold. False: keep everything except posts only about other markets
    # Barham wants everything these two channels say, on any market; the analysis task skips adverts.
    "livemarketoutlook": {"all": True},
    "tradertheory": {"all": True},
}
GOLD = re.compile(r"gold|xau|زێڕ|ذهب", re.I)
OTHER = re.compile(r"\b(nasdaq|us30|us100|nas100|btc|bitcoin|eth|eurusd|gbpusd|cadchf|eurchf|usdjpy|audusd|silver|xag|oil|spx|s&p|crypto|liquidations)\b", re.I)
KEEP_DAYS = 10
os.makedirs(os.path.join(OUT, "img"), exist_ok=True)


def get(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        data = r.read()
    return data if binary else data.decode("utf-8", "replace")


def parse(page, ch):
    posts = []
    for blk in page.split("tgme_widget_message_wrap")[1:]:
        pid = re.search(r'data-post="[^"/]+/(\d+)"', blk)
        tm = re.search(r'<time[^>]*datetime="([^"]+)"', blk)
        if not pid or not tm:
            continue
        tx = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', blk, re.S)
        raw = tx.group(1) if tx else ""
        links = re.findall(r'href="(https://www\.tradingview\.com/x/[A-Za-z0-9]+/?)"', raw)
        text = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<br\s*/?>", "\n", raw))).strip()
        imgs = [u for u in re.findall(r"background-image:url\('([^']+)'\)", blk) if "telesco.pe" in u or "cdn" in u]
        posts.append({"ch": ch, "id": int(pid.group(1)), "url": f"https://t.me/{ch}/{pid.group(1)}",
                      "at": dt.datetime.fromisoformat(tm.group(1)).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                      "text": text, "tg_imgs": imgs, "tv": sorted(set(links))})
    prev = re.search(r'<link rel="prev" href="([^"]+)"', page)
    return posts, prev.group(1) if prev else None


def wanted(p, cfg):
    t = p["text"]
    if cfg.get("all"):
        return bool(t or p.get("tg_imgs", []) or p.get("tv", []))
    gold_only = cfg.get("gold_only")
    if GOLD.search(t):
        return True
    if gold_only:
        return False
    if OTHER.search(t):
        return False  # clearly about another market only
    # everything else from a gold channel: charts without captions, news comments, trading plans.
    # the analysis task decides what is useful and skips adverts.
    return bool(t or p.get("tg_imgs", []) or p.get("tv", []))


def tv_png(link):
    sid = link.rstrip("/").split("/")[-1]
    return f"https://s3.tradingview.com/snapshots/{sid[0].lower()}/{sid}.png"


old = {}
try:
    for p in json.load(open(os.path.join(OUT, "posts.json")))["posts"]:
        old[(p["ch"], p["id"])] = p
except Exception:
    pass

cut = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
errors, fresh, seen = [], {}, {}
for ch, cfg in CHANNELS.items():
    url = f"https://t.me/s/{ch}"
    for _ in range(4):
        try:
            posts, prev = parse(get(url), ch)
        except Exception as e:
            errors.append(f"{ch}: {e}"); break
        for p in posts:
            seen[ch] = seen.get(ch, 0) + 1
            if p["at"] >= cut and wanted(p, cfg):
                fresh[(ch, p["id"])] = p
            elif p["at"] >= cut:
                print(f"  skip {ch}/{p['id']} {p['at']}: {p['text'][:70]!r} imgs={len(p.get('tg_imgs', []))} tv={len(p.get('tv', []))}")
        if not prev or not posts or min(p["at"] for p in posts) < cut:
            break
        url = "https://t.me" + prev if prev.startswith("/") else prev
        time.sleep(1)

keep = {}
for key, p in {**{k: v for k, v in old.items() if v["at"] >= cut}, **fresh}.items():
    o = old.get(key, {})
    files = o.get("files", [])
    if not files:  # download the images once
        n = 0
        for u in p.get("tg_imgs", []):
            try:
                name = f"img/{p['ch']}_{p['id']}_{n}.jpg"; open(os.path.join(OUT, name), "wb").write(get(u, True)); files.append(name); n += 1
            except Exception as e:
                errors.append(f"img {p['ch']}/{p['id']}: {e}")
        for link in p.get("tv", []):
            try:
                name = f"img/{p['ch']}_{p['id']}_{n}.png"; open(os.path.join(OUT, name), "wb").write(get(tv_png(link), True)); files.append(name); n += 1
            except Exception as e:
                errors.append(f"tv {link}: {e}")
    if p.get("text") != o.get("text") and o:
        p["edited"] = True  # the channel changed the post text (an update)
    p["files"] = files
    p.pop("tg_imgs", None)
    keep[key] = p

used = {f for p in keep.values() for f in p["files"]}
for f in os.listdir(os.path.join(OUT, "img")):
    if f"img/{f}" not in used:
        os.remove(os.path.join(OUT, "img", f))

posts = sorted(keep.values(), key=lambda p: p["at"], reverse=True)
json.dump({"updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "errors": errors[:20], "posts": posts},
          open(os.path.join(OUT, "posts.json"), "w"), ensure_ascii=False, indent=1)
print("seen per channel:", seen)
print(len(posts), "posts kept,", len(used), "images,", len(errors), "errors")
for e in errors[:10]:
    print(" ", e)
