# Probe: health check of the live BYREX app before handing it to clients
import json, time, urllib.request, urllib.error
B = "https://byrex.byrexteam.workers.dev"
RAW = "https://raw.githubusercontent.com/byrex-legacy/Byrex-app/"
def get(u, h=None, data=None):
    t = time.time()
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, data=data, headers={"User-Agent": "byrex-probe", **(h or {})}), timeout=25)
        b = r.read(); return r.status, b, round(time.time() - t, 2), r.headers
    except urllib.error.HTTPError as e:
        return e.code, e.read(), round(time.time() - t, 2), e.headers
    except Exception as e:
        return "ERR " + str(e)[:80], b"", round(time.time() - t, 2), {}
for p in ["/", "/app.js", "/config.js", "/sw.js", "/manifest.json", "/logo.png", "/icon-192.png", "/icon-512.png", "/worker.js", "/signals.js", "/pass.gen.js", "/tools/seal.py", "/admin"]:
    s, b, t, h = get(B + p)
    print(f"{p:20} {s} {len(b)}B {t}s {h.get('content-type','') if h else ''}")
s, b, t, _ = get(B + "/config.js"); print("config:", b.decode()[:300].replace("\n", " "))
s, b, t, _ = get(B + "/api/quotes"); 
try:
    q = json.loads(b); print("quotes", s, t, "s | keys:", list(q)[:8], "| items:", [(x.get("sym"), x.get("p"), x.get("delay")) for x in q.get("q", [])][:12])
except Exception as e: print("quotes", s, b[:200])
s, b, t, _ = get(B + "/api/content"); d = json.loads(b)
print("content", s, t, "s | k:", d.get("k"), "| analyses:", len(d.get("analyses", [])), "| markets:", len(d.get("markets", [])), "| news:", len(d.get("news", [])), "| notes:", len(d.get("notes", [])), "| updated:", d.get("updated"))
print("  leak check (free): levels in any analysis?", any("levels" in a for a in d.get("analyses", []) + d.get("markets", [])), "| pred values:", sorted({str(n.get("pred")) for n in d.get("news", [])}))
for p in ["key", "latest", "list"]:
    s, b, t, _ = get(B + "/api/push/" + p); print("push/" + p, s, t, b[:160])
s, b, t, _ = get(B + "/api/check", {"content-type": "application/json"}, json.dumps({"token": "x.y", "dev": "abcdefghij0123456789"}).encode()); print("check(bad)", s, b[:120])
s, b, t, _ = get(B + "/api/activate", {"content-type": "application/json"}, json.dumps({"code": "BYX-TEST-00000", "dev": "abcdefghij0123456789"}).encode()); print("activate(bad)", s, b[:120])
s, b, t, _ = get(B + "/api/admin/signals"); print("admin api without pass", s, b[:80])
for br, f in [("content", "world.json"), ("content", "data.json"), ("data", "quotes.json"), ("data", "status.json"), ("feeds", "posts.json")]:
    s, b, t, _ = get(RAW + br + "/" + f)
    try:
        j = json.loads(b); info = j.get("updated") if isinstance(j, dict) else (j[0].get("at") if j else None)
        extra = ("sealed" in j) if isinstance(j, dict) else len(j)
    except Exception: info, extra = b[:80], ""
    print(f"raw {br}/{f}: {s} updated={info} extra={extra}")
s, b, t, _ = get(RAW + "data/status.json")
try: print("status.json:", json.dumps(json.loads(b), ensure_ascii=False)[:900])
except Exception: pass
for sym in ["XAUUSD", "XAUUSD_H", "XAGUSD", "NAS100", "BTCUSD", "EURUSD", "CADCHF", "DXY", "USOIL"]:
    s, b, t, _ = get(RAW + "data/candles/" + sym + ".json")
    try: j = json.loads(b); print(f"candles {sym}: {s} n={len(j['d'])} last={j['d'][-1]}")
    except Exception: print(f"candles {sym}: {s}")
