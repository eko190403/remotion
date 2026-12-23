"""CEK SHOT — tempo & pengulangan kamera dari file adegan (PEMERIKSAAN.md bagian E).
pakai: python cek-shot.py "<Folder>/adegan_*.js"
Membaca SHOT = [{ t: <detik>, n: "<nama>", ... c: <kamera> }] dan const DUR.
  - shot < 1,5 dtk: sulit terbaca (boleh untuk sisipan aksi kilat, tulis alasannya)
  - shot > 6,5 dtk: rawan statis (memo tempo-santai: 3–6 dtk)
  - kamera identik dipakai > 1 kali: melanggar "jangan ulang angle sama"
"""
import sys, re
src = open(sys.argv[1], encoding="utf8").read()
SH = [(float(t), n) for t, n in re.findall(r'\{ t: ([\d.]+), n: "([^"]+)"', src)]
DUR = float(re.search(r"const DUR = ([\d.]+)", src).group(1))
kam = re.findall(r"\n\s*c: (.+?) \},?\s*\n", src)
print(f"\n=== CEK SHOT: {sys.argv[1]}  ({len(SH)} shot, {DUR} dtk)")
d = [((SH[i + 1][0] if i + 1 < len(SH) else DUR) - t, t, n) for i, (t, n) in enumerate(SH)]
cepat = [x for x in d if x[0] < 1.5]; lama = [x for x in d if x[0] > 6.5]
print(f"  rata-rata {sum(x[0] for x in d) / len(d):.2f} dtk · median {sorted(x[0] for x in d)[len(d) // 2]:.2f} dtk · sisipan {sum('SISIP' in n for _, _, n in d)}")
print(f"  {'✓' if not cepat else '·'} shot < 1,5 dtk: {len(cepat)}"); [print(f"      {x[0]:.2f}s @{x[1]:.1f} {x[2]}") for x in cepat]
print(f"  {'✓' if not lama else '✗'} shot > 6,5 dtk: {len(lama)}"); [print(f"      {x[0]:.2f}s @{x[1]:.1f} {x[2]}") for x in lama]
seen = {}
for i, c in enumerate(kam[:len(SH)]):
    if c.startswith("(s"): continue   # kamera ikut tokoh (fungsi), tak dibandingkan
    seen.setdefault(c.strip(), []).append(SH[i][1][:40] if i < len(SH) else "?")
dup = {k: v for k, v in seen.items() if len(v) > 1}
print(f"  {'✓' if not dup else '✗'} kamera identik dipakai ulang: {len(dup)}"); [print("      " + " | ".join(v)) for v in dup.values()]
print()
