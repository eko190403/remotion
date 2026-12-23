"""CEK NASKAH — ukur otomatis semua aturan naskah yang BISA dihitung (lihat PEMERIKSAAN.md bagian B).
pakai: python cek-naskah.py <naskah.md|txt> [--kata vo/kata.json] [--banding "Folder A" "Folder B"]
  22 Des 2026: disesuaikan dengan FORMAT_NASKAH 10 bagian (angka & porsi penjelasan jadi info, + cek 10 bagian, durasi, Gen Z, frasa berulang).
  - Tanpa --kata, waktu diperkirakan 2,79 kata/dtk termasuk jeda (tempo VO nyata Jangan Rush: 317 kata = 113,5 dtk).
  - Tanpa --banding, dibandingkan dengan 2 NASKAH_BERSIH.md lain yang paling baru diubah.
  - Baris diawali '#' atau '>' diabaikan. Dialog = teks di dalam "…".
Yang TIDAK bisa diukur mesin (Uji Tebak, rasa, logika) tetap dinilai manual lewat rubrik di PEMERIKSAAN.md.
"""
import sys, re, json, argparse, glob, os

ap = argparse.ArgumentParser(); ap.add_argument("naskah"); ap.add_argument("--kata"); ap.add_argument("--banding", nargs="*")
A = ap.parse_args()
paragraf = [l for l in open(A.naskah, encoding="utf8").read().splitlines() if l.strip() and not l.lstrip().startswith(("#", ">", "---", "|"))]
teks = "\n".join(l for l in open(A.naskah, encoding="utf8").read().splitlines() if l.strip() and not l.lstrip().startswith(("#", ">", "---", "|")))
teks = re.sub(r"\*\*|__|`", "", teks)

# ---- kalimat & kata (dengan waktu) ----
kal = [k.strip() for k in re.split(r"(?<=[.!?…])\s+|\n+", teks) if re.search(r"\w", k)]
kata_k = [re.findall(r"[\w\-']+|\d[\d.,]*", k) for k in kal]
N = sum(len(k) for k in kata_k)
if A.kata:
    KJ = json.load(open(A.kata, encoding="utf8")); DUR = KJ[-1][2]
    # petakan kalimat ke waktu berdasarkan urutan kata (toleran: pakai indeks kata kumulatif)
    tt = [w[1] for w in KJ]; skala = len(tt) / max(1, N)
    def waktu(i_kata): return tt[min(len(tt) - 1, int(i_kata * skala))]
else:
    DUR = N / 2.79   # tempo VO nyata terakhir (Jangan Rush 317 kata = 113,5 dtk), termasuk jeda
    def waktu(i_kata): return i_kata / N * DUR
mulai = []; c = 0
for k in kata_k: mulai.append(waktu(c)); c += len(k)

def lapor(ok, judul, isi=""):
    print(f"  {'✓' if ok else '✗'} {judul}" + (f"  — {isi}" if isi else ""))
    return ok

print(f"\n=== CEK NASKAH: {A.naskah}")
print(f"  {N} kata · {len(kal)} kalimat · durasi {'VO' if A.kata else 'perkiraan'} {DUR:.1f} dtk · tempo {N / DUR:.2f} kata/dtk\n")
hasil = {}

# H/§5.1 kalimat pertama
k1 = kata_k[0]
hasil["kalimat1"] = lapor(len(k1) <= 14, "Kalimat 1 ≤ 14 kata (NASKAH_PENASARAN §5.1)", f"{len(k1)} kata: \"{kal[0]}\"")

# S6/U5 angka
ANGKA_KATA = r"\b(satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus|seribu|ribu|sejuta|juta|setengah|separuh|gopek|ceban|goceng|noban|sepasang|selusin|lusin|persen)\b"
angka = [(i, m.group(0)) for i, k in enumerate(kal) for m in re.finditer(r"\d[\d.,]*|" + ANGKA_KATA, k, re.I)]
print(f"  · angka di VO: {len(angka)} (info saja; hitungan uang wajib di format, cek manual jumlah × harga)")

# format 10 bagian
hasil["10bagian"] = lapor(len(paragraf) == 10, "Format 10 bagian = 10 paragraf (FORMAT_NASKAH)", f"{len(paragraf)} paragraf")

# durasi
hasil["durasi"] = lapor(DUR <= 130, "Durasi ≤ 130 dtk (maks 2:10, user 22 Des)", f"{DUR:.0f} dtk")

# kalimat panjang (telinga)
pj = [(i, len(k)) for i, k in enumerate(kata_k) if len(k) > 14]
hasil["panjang"] = lapor(not pj, "Tiap kalimat ≤ 14 kata (ramah telinga)", "; ".join(f"@{mulai[i]:.0f}s {n} kata" for i, n in pj))

# pertanyaan retoris (narator, bukan dialog)
tanya = [i for i, k in enumerate(kal) if k.endswith("?") and '"' not in k and "“" not in k]
hasil["retoris"] = lapor(len(tanya) <= 3, "Pertanyaan retoris narator ≤ 3 (§5.5)", f"{len(tanya)}: " + ", ".join(f"@{mulai[i]:.0f}s" for i in tanya))

# U2 tangga pertanyaan: jarak antar 'kait' (pembelok, pertanyaan, ejekan/dialog, kejutan)
PEMBELOK = r"\b(plot twist|eh|akhirnya|kemudian|rugi|tapi|padahal|sementara|masalahnya|anehnya|ternyata|justru|malah|sebagian|kenapa|gimana|lho|kok|sisanya|cuma|kosong|sekarang|besoknya)\b"
kait = [i for i, k in enumerate(kal) if re.search(PEMBELOK, k, re.I) or k.endswith("?") or '"' in k or "“" in k or "!" in k]
celah = []; t0 = 0.0
for i in kait + [None]:
    t = DUR if i is None else mulai[i]
    if t - t0 > 20: celah.append((t0, t))
    t0 = t
hasil["U2"] = lapor(not celah, "Kait: tak ada celah > 20 dtk tanpa belokan (tapi/rugi/plot twist/lompat waktu)", "; ".join(f"{a:.0f}–{b:.0f}s ({b - a:.0f} dtk)" for a, b in celah))

# kata viral Gen Z (FORMAT_NASKAH: 4–6)
GENZ = ["plot twist","skill issue","red flag","green flag","auto","no debat","cuan","gaskeun","gas","worth it","valid","spill","fomo","literally","vibes","glow up","healing","salty","flexing","gabut","mager","santuy","receh","bestie","slay","cringe","ngab","sultan","jamet","nolep","overthinking","farming","push rank","jangan rush","grinding","sus","goks","anjay","bjir","kocak","w","big l","rizz","delulu","nt","gg","op","war","squad","underrated"]
tl = " " + re.sub(r"[^\w\s]", " ", teks.lower()) + " "
gz = [(g, len(re.findall(r"(?<!\w)" + re.escape(g) + r"(?!\w)", tl))) for g in GENZ]
gz = [(g, n) for g, n in gz if n]
tot = sum(n for _, n in gz)
hasil["genz"] = lapor(4 <= tot <= 6, "Kata viral Gen Z 4–6", f"{tot}: " + ", ".join(f"{g}×{n}" if n > 1 else g for g, n in gz))

# frasa berulang dengan 2 naskah terakhir (frasa kerangka format diabaikan)
KERANGKA = {"padahal modalnya","masih rugi","buka buku","buku catatan","catatannya lagi","dipotong semua","semua biaya","biaya sama","nutup rugi","rugi yang","yang kemarin","rugi kemarin","malah itu","itu yang","punya cara","cara biar","ini namanya","dia hitung","hitung uangnya","nggak ada lagi","yang kebuang","dulu nggak","nggak ada yang","yang mau","besoknya dia","dia beli lagi","sampai tangannya","cepat laku","laku tapi","bersih besoknya"}
def tri(t):
    w = re.findall(r"[a-z]+", t.lower()); return {" ".join(w[i:i + 3]) for i in range(len(w) - 2)}
sini = os.path.abspath(A.naskah)
if A.banding is not None and A.banding: lain = [os.path.join(f, "NASKAH_BERSIH.md") for f in A.banding]
else:
    lain = sorted((f for f in glob.glob(os.path.join(os.path.dirname(os.path.dirname(sini)), "*", "NASKAH_BERSIH.md")) if os.path.abspath(f) != sini), key=os.path.getmtime, reverse=True)[:2]
sama = []
for f in lain:
    if not os.path.exists(f): print(f"  ! tak ditemukan: {f}"); continue
    tt = "\n".join(l for l in open(f, encoding="utf8").read().splitlines() if l.strip() and not l.lstrip().startswith(("#", ">")))
    ss = sorted(x for x in tri(teks) & tri(tt) if not any(k in x for k in KERANGKA))
    if ss: sama.append(f"{os.path.basename(os.path.dirname(f))}: " + ", ".join(ss))
hasil["frasa"] = lapor(not sama, "Frasa tak sama dengan 2 naskah terakhir (kerangka format boleh)", " | ".join(sama) or ", ".join(os.path.basename(os.path.dirname(f)) for f in lain))

# dialog & ejekan
dlg = re.findall(r"[\"“]([^\"”]+)[\"”]", teks)
print(f"  · dialog: {len(dlg)} baris, {sum(len(d.split()) for d in dlg)} kata ({sum(len(d.split()) for d in dlg) / N * 100:.0f}% naskah)")

# S5 callback: kata isi di 10 dtk pertama yang muncul lagi di 15% terakhir
STOP = set("yang dan di ke dari ini itu nya aja juga buat sama lagi udah nggak ga tapi pas mau ada jadi kalau kalo biar dia nya saya kamu kan semua sendiri".split())
isi = lambda ks: {w.lower().strip(".,!?…\"") for k in ks for w in k} - STOP
awal = isi(k for k, m in zip(kata_k, mulai) if m <= 10); akhir = isi(k for k, m in zip(kata_k, mulai) if m >= DUR * 0.85)
cb = sorted(w for w in awal & akhir if len(w) > 3)
hasil["S5"] = lapor(bool(cb), "S5 callback: kata dari 10 dtk pertama muncul lagi di 15% akhir", ", ".join(cb) or "tak ada")

# penutup: kalimat setelah penjelasan / kalimat terakhir
jenis = "kalimat tokoh" if ('"' in kal[-1] or "“" in kal[-1]) else "narasi/aksi"
print(f"  · kalimat terakhir: “{kal[-1]}” ({jenis})")

# tokoh: kata kapital bukan awal kalimat
nama = {}
for k in kal:
    for w in re.findall(r"(?<![.!?]\s)(?<!^)\b([A-Z][a-z]{2,})\b", k): nama[w] = nama.get(w, 0) + 1
print("  · calon nama tokoh: " + ", ".join(f"{w}×{n}" for w, n in sorted(nama.items(), key=lambda x: -x[1])[:8]))

lolos = sum(1 for v in hasil.values() if v)
print(f"\n  OTOMATIS: {lolos}/{len(hasil)} lolos. Lanjut rubrik manual (PEMERIKSAAN.md bagian B2, versi 22 Des).\n")
