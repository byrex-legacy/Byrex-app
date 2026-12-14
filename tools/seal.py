#!/usr/bin/env python3
"""Keeps the Pro parts of data.json locked in the public repository.

The Pro parts (analysis levels and texts of gold and other markets, news predictions, source notes) are encrypted with AES-256-GCM
into data.json["sealed"]. Only the BYREX server (Cloudflare, build secret PRO_KEY) and the scheduled tasks
(environment variable BYREX_PRO_KEY) know the key. The app gets the Pro parts from /api/content only with
a valid Pro code.

  python3 seal.py open  data.json  plain.json   # sealed file -> full file to read and edit (never commit it)
  python3 seal.py close plain.json data.json    # full file   -> sealed file to commit

Needs: pip install cryptography
"""
import base64, json, os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

A_PRO = ["levels", "zones", "trade", "res", "sup", "path", "body", "main", "invalid", "target_note", "src", "img"]
N_PRO = ["pred", "pred_note"]
# Arabic and English copies of the Pro texts are Pro too
A_PRO += [k + l for k in ("body", "main", "invalid", "target_note") for l in ("_ar", "_en")]
N_PRO += ["pred_note_ar", "pred_note_en"]


def key():
    k = os.environ.get("BYREX_PRO_KEY", "").strip()
    raw = base64.b64decode(k) if k else b""
    if len(raw) != 32:
        sys.exit("BYREX_PRO_KEY is missing or wrong")
    return raw


def open_(src, dst):
    d = json.load(open(src, encoding="utf-8"))
    s = d.pop("sealed", None)
    if s:
        box = json.loads(AESGCM(key()).decrypt(base64.b64decode(s["iv"]), base64.b64decode(s["ct"]), None))
        for a in d.get("analyses", []):
            a.update(box.get("a", {}).get(a.get("id"), {}))
        for a in d.get("markets", []):
            a.update(box.get("m", {}).get(a.get("id"), {}))
        for n in d.get("news", []):
            n.update(box.get("n", {}).get(n.get("id"), {}))
    json.dump(d, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def close(src, dst):
    d = json.load(open(src, encoding="utf-8"))
    if "sealed" in d:
        sys.exit("this file is still sealed: run open first, edit the opened copy, then close it")
    d.pop("sealed", None)
    box = {"a": {}, "m": {}, "n": {}}
    for group, part in (("analyses", "a"), ("markets", "m")):
        for a in d.get(group, []):
            p = {k: a.pop(k) for k in A_PRO if k in a}
            if p:
                box[part][a["id"]] = p
    for n in d.get("news", []):
        p = {k: n.pop(k) for k in N_PRO if k in n}
        if p:
            box["n"][n["id"]] = p
        n.pop("has_pred", None)
        if p.get("pred"):
            n["has_pred"] = True
    iv = os.urandom(12)
    ct = AESGCM(key()).encrypt(iv, json.dumps(box, ensure_ascii=False).encode(), None)
    d["sealed"] = {"v": 1, "iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(ct).decode()}
    json.dump(d, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("open", "close"):
        sys.exit(__doc__)
    (open_ if sys.argv[1] == "open" else close)(sys.argv[2], sys.argv[3])
