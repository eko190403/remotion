"""Kata Menu Umpan v3: teks dari naskah_elevenlabs.txt (14 paragraf = baris), waktu dari vo/kata_final.json (whisper atas vo/vo_final.wav).
   python vo/buat-kata.py  -> kata-menu.js  [kata, t0, t1, baris, penutur]
   Kutipan dalam tanda petik diberi penutur: Bang Ucok / Laras (lip-sync & wajah penutur)."""
import json, re, difflib, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
baris = [p.strip() for p in open(os.path.join(R, "naskah_elevenlabs.txt"), encoding="utf8").read().split("\n\n") if p.strip()]
assert len(baris) == 14, len(baris)
# penutur kutipan ke-n per baris (urutan kemunculan tanda petik)
KUTIP = {4: ["Bang Ucok"], 5: ["Laras", "Bang Ucok"], 14: ["Bang Ucok", "Laras"]}
norm = lambda w: re.sub(r"[^a-z]", "", w.lower().replace("gak", "nggak") if w.lower().startswith("gak") else w.lower())
W = json.load(open(os.path.join(D, "kata_final.json"), encoding="utf8"))["vo_final.wav"]
wh = [(w, a, b) for a, b, w in W]
NK = []
for i, l in enumerate(baris, 1):
    dalam, n = False, -1
    for w in l.split():
        buka = w.startswith('"')
        if buka: dalam, n = True, n + 1
        siapa = KUTIP.get(i, ["Narator"] * 9)[n] if dalam else "Narator"
        NK.append([w, None, None, i, siapa])
        if w.rstrip(".,?!").endswith('"') or re.search(r'"[.,?!]*$', w): dalam = False
sm = difflib.SequenceMatcher(None, [norm(k[0]) for k in NK], [norm(x[0]) for x in wh], autojunk=False)
for blk in sm.get_matching_blocks():
    for j in range(blk.size): NK[blk.a + j][1], NK[blk.a + j][2] = wh[blk.b + j][1], wh[blk.b + j][2]
cocok = sum(1 for k in NK if k[1] is not None)
i = 0
while i < len(NK):   # yang tak cocok: bagi rata di antara tetangga yang cocok
    if NK[i][1] is None:
        j = i
        while j < len(NK) and NK[j][1] is None: j += 1
        a = NK[i - 1][2] if i > 0 else 0.0; b = NK[j][1] if j < len(NK) else a + 0.4 * (j - i)
        for k in range(i, j): NK[k][1] = round(a + (b - a) * (k - i) / (j - i), 2); NK[k][2] = round(a + (b - a) * (k - i + 1) / (j - i), 2)
        i = j
    else: i += 1
out = ["/* KATA MENU UMPAN v3 — teks dari naskah_elevenlabs.txt, waktu dari vo/vo_final.wav (VO Denas, whisper + difflib, vo/buat-kata.py). [kata, t0, t1, baris, penutur] */", "window.KATA_MENU = ["]
out += [f'  [{json.dumps(k[0], ensure_ascii=False)},  {float(k[1])},  {float(k[2])},  {k[3]},  "{k[4]}"],' for k in NK]
out.append("];"); open(os.path.join(R, "kata-menu.js"), "w", encoding="utf8").write("\n".join(out) + "\n")
print(f"{cocok}/{len(NK)} kata cocok langsung")
for k in NK:
    if k[4] != "Narator": print(" ", k[4], k[0], k[1])
