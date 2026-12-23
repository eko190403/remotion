"""Kata Menu Umpan: teks dari NASKAH.md (29 baris), waktu dari vo/kata_final.json (whisper atas vo/vo_final.wav).
   python vo/buat-kata.py  -> kata-menu.js  [kata, t0, t1, baris, penutur]"""
import json, re, difflib, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
baris = []
for l in open(os.path.join(R, "NASKAH.md"), encoding="utf8"):
    m = re.match(r"\| (\d+) \| [^|]* \| (.+?) \| ", l)
    if m and int(m.group(1)) == len(baris) + 1: baris.append(m.group(2).strip())
assert len(baris) == 29, len(baris)
PENUTUR = {10: "Bang Ucok", 29: "Bang Ucok"}
ANGKA = {"3000,": "tiga ribu,", "6000.": "enam ribu.", "5500.": "lima ribu lima ratus.", "6000,": "enam ribu,", "3000": "tiga ribu", "6000": "enam ribu", "5500,": "lima ribu lima ratus,", "5500": "lima ribu lima ratus", "100": "seratus", "32.": "tiga puluh dua.", "84.": "delapan puluh empat.", "0.": "nol."}
norm = lambda w: re.sub(r"[^a-z]", "", w.lower())
W = json.load(open(os.path.join(D, "kata_final.json"), encoding="utf8"))["vo_final.wav"]
wh = []   # (kata, t0, t1) dengan angka dipecah jadi kata, waktu dibagi rata
for a, b, w in W:
    k = ANGKA.get(w, w).split()
    for i, x in enumerate(k): wh.append((x, a + (b - a) * i / len(k), a + (b - a) * (i + 1) / len(k)))
NK = []
for i, l in enumerate(baris, 1):
    for w in l.split(): NK.append([w, None, None, i, PENUTUR.get(i, "Laras" if (i == 27 and "Habis" in w) else "Narator")])
sm = difflib.SequenceMatcher(None, [norm(k[0]) for k in NK], [norm(x[0]) for x in wh], autojunk=False)
for blk in sm.get_matching_blocks():
    for j in range(blk.size): NK[blk.a + j][1], NK[blk.a + j][2] = wh[blk.b + j][1], wh[blk.b + j][2]
cocok = sum(1 for k in NK if k[1] is not None)
# isi yang tak cocok: bagi rata di antara tetangga yang cocok
i = 0
while i < len(NK):
    if NK[i][1] is None:
        j = i
        while j < len(NK) and NK[j][1] is None: j += 1
        a = NK[i - 1][2] if i else 0; b = NK[j][1] if j < len(NK) else a + 0.4 * (j - i); n = j - i
        for q in range(n): NK[i + q][1] = a + (b - a) * q / n; NK[i + q][2] = a + (b - a) * (q + 1) / n
        i = j
    else: i += 1
for k in NK: k[1] = round(k[1], 2); k[2] = round(k[2], 2)
isi = "\n".join("  " + json.dumps(k, ensure_ascii=False).replace(",", ", ") + "," for k in NK)
open(os.path.join(R, "kata-menu.js"), "w", encoding="utf8").write(
  "/* KATA MENU UMPAN — teks dari NASKAH.md, waktu dari vo/vo_final.wav (whisper + difflib, vo/buat-kata.py). [kata, t0, t1, baris, penutur] */\n"
  "window.KATA_MENU = [\n" + isi.rstrip(",") + "\n];\n")
print("kata", len(NK), "cocok", cocok, "akhir", NK[-1][2])
for b in range(1, 30): L = [k for k in NK if k[3] == b]; print(b, L[0][1], "-", L[-1][2], " ".join(k[0] for k in L))
