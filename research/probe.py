# Reads the latest posts of a public Telegram channel (web preview) and prints text + image links.
import re, html, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
def page(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20) as r:
        return r.read().decode("utf-8", "replace")
seen = 0
for url in ["https://t.me/s/nrxuhwall", "https://t.me/s/YarGold_Co"]:
  for _ in range(1):
    p = page(url)
    blocks = p.split('tgme_widget_message_wrap')[1:]
    for blk in blocks:
        pid = re.search(r'data-post="([^"]+)"', blk)
        tm = re.search(r'<time[^>]*datetime="([^"]+)"', blk)
        tx = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', blk, re.S)
        imgs = re.findall(r"background-image:url\('([^']+)'\)", blk)
        text = html.unescape(re.sub(r'<br/?>', '\n', re.sub(r'<(?!br)[^>]+>', '', tx.group(1)))) if tx else ''
        print("=====", pid.group(1) if pid else '?', tm.group(1) if tm else '?', "| images:", len([i for i in imgs if 'telesco' in i or 'cdn' in i]))
        print(text[:700])
        seen += 1
    m = re.search(r'<link rel="prev" href="([^"]+)"', p)
    if not m: break
    url = "https://t.me" + m.group(1) if m.group(1).startswith('/') else m.group(1)
print("posts read", seen)
