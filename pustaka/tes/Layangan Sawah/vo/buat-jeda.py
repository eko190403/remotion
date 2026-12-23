"""Sisip hening di VO: [detik_asli, tambahan] -> vo_jeda.wav. Waktu kata digeser di buat-kata.py (JEDA sama)."""
import subprocess, os
D = os.path.dirname(os.path.abspath(__file__))
JEDA = [(78.40, 0.25), (95.70, 0.35)]   # "Galahnya? | Umpan." · "...Bang Juki. | Dari halamannya."
pot, a = [], 0.0
for t, d in JEDA: pot += [(a, t), ("sil", d)]; a = t
pot.append((a, None))
f, n = [], 0
for p in pot:
    if p[0] == "sil": f.append(f"anullsrc=r=44100:cl=mono,atrim=0:{p[1]}[s{n}]")
    else: f.append(f"[0:a]atrim={p[0]}" + (f":{p[1]}" if p[1] else "") + f",asetpts=PTS-STARTPTS[s{n}]")
    n += 1
f.append("".join(f"[s{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1[o]")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(D, "vo_final.wav"), "-filter_complex", ";".join(f), "-map", "[o]", "-ar", "44100", "-ac", "1", os.path.join(D, "vo_jeda.wav")], check=True)
print("ok")
