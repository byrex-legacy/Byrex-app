# Probe (run 2): does the live server have the Pro key, and what does a free device get?
import json, urllib.request
r = urllib.request.urlopen(urllib.request.Request("https://byrex.byrexteam.workers.dev/api/content", headers={"User-Agent": "byrex-probe"}), timeout=20)
d = json.load(r)
print("k (server has PRO key):", d.get("k"), "| pro:", d.get("pro"))
for a in d.get("analyses", []) + d.get("markets", []):
    print(a["id"], "locked" if a.get("locked") else "open", "levels" in a, a.get("has"))
for n in d.get("news", []):
    print(n["id"], n.get("pred"))
