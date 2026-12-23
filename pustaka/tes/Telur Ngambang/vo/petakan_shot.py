# Petakan waktu shot/efek dari VO v2.4 ke v2.5: jangkar = kata VO pertama yang mulai di/sesudah waktu shot.
# pakai: python vo/petakan_shot.py  (dari folder Telur Ngambang) -> cetak usulan, tidak mengubah file
import json, re, difflib
L = json.load(open("vo/arsip_v2.4/kata.json", encoding="utf8")); B = json.load(open("vo/kata.json", encoding="utf8"))
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
sm = difflib.SequenceMatcher(None, [n(k[0]) for k in L], [n(k[0]) for k in B], autojunk=False); M = {}
for a, b, c in sm.get_matching_blocks():
    for i in range(c): M[a + i] = b + i
def peta(t):
    i = next((i for i, k in enumerate(L) if k[1] >= t - 0.06), len(L) - 1)
    while i not in M and i < len(L) - 1: i += 1
    return round(B[M[i]][1] + (t - L[i][1]), 2), L[i][0], B[M[i]][0]
src = open("adegan_telur.js", encoding="utf8").read()
for t, nm in re.findall(r'\{ t: ([\d.]+), n: "([^"]+)"', src):
    t = float(t)
    if t <= 84.4: b, w0, w1 = peta(t); print(f"SHOT {t:7.2f} -> {b:7.2f}  [{w0} -> {w1}]  {nm[:45]}")
for t in re.findall(r'\{ t: ([\d.]+), d: [\d.]+, jenis', src):
    b, w0, w1 = peta(float(t)); print(f"EFEK {float(t):7.2f} -> {b:7.2f}  [{w0} -> {w1}]")
