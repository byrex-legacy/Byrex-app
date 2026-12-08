# Probe: read the latest public posts of a Telegram channel (t.me/s/arampi1)
import re, html, urllib.request
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=25).read().decode("utf-8", "replace")
pages, before = [], None
for _ in range(4):
    s = get("https://t.me/s/arampi1" + (f"?before={before}" if before else ""))
    pages.append(s)
    ids = [int(x) for x in re.findall(r'data-post="arampi1/(\d+)"', s)]
    if not ids: break
    before = min(ids)
seen = set()
for s in reversed(pages):
    for blk in re.split(r'<div class="tgme_widget_message_wrap', s)[1:]:
        m = re.search(r'data-post="arampi1/(\d+)"', blk)
        if not m or m.group(1) in seen: continue
        seen.add(m.group(1))
        t = re.search(r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>', blk, re.S)
        txt = html.unescape(re.sub(r"<br/?>", " / ", re.sub(r"<(?!br)[^>]+>", "", t.group(1)))) if t else ""
        when = re.search(r'datetime="([^"]+)"', blk)
        photo = "photo" if "tgme_widget_message_photo" in blk else ("video" if "video" in blk else "")
        views = re.search(r'tgme_widget_message_views">([^<]+)', blk)
        print(f"#{m.group(1)} {when.group(1)[:16] if when else ''} [{photo}] views={views.group(1) if views else ''} | {txt[:400]}")
print("posts:", len(seen))
