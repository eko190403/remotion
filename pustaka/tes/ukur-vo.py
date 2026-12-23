"""Ukur cara membaca VO: tempo, nada, jeda, kekerasan, nada akhir kalimat (lihat VO_EKSPRESI.md).
pakai: python ukur-vo.py <nama> <file audio/video> [<nama2> <file2> ...]
hasil: _ukur_vo/<nama>.prosodi.json (+ ringkasan di layar). GPU: faster-whisper medium (cuda).
"""
import sys, json, subprocess, os, numpy as np, parselmouth
import nvidia
for sub in ("cublas","cudnn"):
    d=os.path.join(nvidia.__path__[0],sub,"bin"); os.add_dll_directory(d); os.environ["PATH"]=d+os.pathsep+os.environ["PATH"]
from faster_whisper import WhisperModel

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_ukur_vo")
os.makedirs(OUT, exist_ok=True)
model = WhisperModel(os.environ.get("WM","medium"), device="cuda", compute_type="float16")

def ukur(nama, path):
    wav = os.path.join(OUT, nama + ".wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000", wav], check=True)
    segs, _ = model.transcribe(wav, language="id", word_timestamps=True, vad_filter=False)
    kata = []
    kal = []
    for s in segs:
        kal.append({"a": s.start, "b": s.end, "t": s.text.strip()})
        for w in s.words:
            kata.append((w.start, w.end, w.word.strip()))
    snd = parselmouth.Sound(wav)
    p = snd.to_pitch(time_step=0.01, pitch_floor=70, pitch_ceiling=450)
    f0 = p.selected_array["frequency"]
    tt = p.xs()
    vo = f0 > 0
    st = 12 * np.log2(f0[vo] / np.median(f0[vo]))
    inten = snd.to_intensity(time_step=0.01)
    iv = inten.values[0]
    it = inten.xs()

    # per kalimat: rentang nada (p90-p10 semitone), tempo, keras rata
    rows = []
    for k in kal:
        m = (tt >= k["a"]) & (tt <= k["b"]) & (f0 > 0)
        n = len(k["t"].split())
        dur = max(0.01, k["b"] - k["a"])
        if m.sum() > 10:
            s2 = 12 * np.log2(f0[m] / np.median(f0[vo]))
            rng = float(np.percentile(s2, 90) - np.percentile(s2, 10))
            med = float(np.median(s2))
            akhir = float(np.median(s2[-15:]) - np.median(s2[:15]))
        else:
            rng = med = akhir = 0.0
        mi = (it >= k["a"]) & (it <= k["b"])
        db = float(np.mean(iv[mi])) if mi.any() else 0
        rows.append(dict(t=k["t"], dur=round(dur, 2), kps=round(n / dur, 2), rentang=round(rng, 1),
                         nada=round(med, 1), turunNaik=round(akhir, 1), dB=round(db, 1)))
    # jeda antar kata
    gaps = [kata[i + 1][0] - kata[i][1] for i in range(len(kata) - 1)]
    gaps = np.array([g for g in gaps if g > 0.12])
    # kata yang ditekan: intensitas kata > median+4 dB
    kdb = []
    for a, b, w in kata:
        mi = (it >= a) & (it <= b)
        kdb.append(float(np.max(iv[mi])) if mi.any() else 0)
    kdb = np.array(kdb)
    tekan = [kata[i][2] for i in range(len(kata)) if kdb[i] > np.median(kdb) + 4]
    total = kata[-1][1] - kata[0][0] if kata else 1
    ring = dict(
        nama=nama, durasi=round(total, 1), kata=len(kata), kps=round(len(kata) / total, 2),
        nada_sd_semiton=round(float(np.std(st)), 2),
        nada_rentang_p5_p95=round(float(np.percentile(st, 95) - np.percentile(st, 5)), 1),
        rentang_kalimat_rata=round(float(np.mean([r["rentang"] for r in rows if r["rentang"]])), 1),
        tempo_kalimat_sd=round(float(np.std([r["kps"] for r in rows if r["dur"] > 0.8])), 2),
        tempo_kalimat_min_max=[round(float(min(r["kps"] for r in rows if r["dur"] > 0.8)), 1),
                               round(float(max(r["kps"] for r in rows if r["dur"] > 0.8)), 1)],
        keras_kalimat_sd_dB=round(float(np.std([r["dB"] for r in rows])), 2),
        jeda_n=int(len(gaps)), jeda_median=round(float(np.median(gaps)), 2) if len(gaps) else 0,
        jeda_p90=round(float(np.percentile(gaps, 90)), 2) if len(gaps) else 0,
        jeda_gt_0_5=int((gaps > 0.5).sum()),
        akhir_turun_pct=round(100 * float(np.mean([r["turunNaik"] < -2 for r in rows if r["dur"] > 0.8])), 0),
        akhir_naik_pct=round(100 * float(np.mean([r["turunNaik"] > 2 for r in rows if r["dur"] > 0.8])), 0),
        kata_ditekan_pct=round(100 * len(tekan) / max(1, len(kata)), 1),
        contoh_tekan=tekan[:25],
    )
    json.dump(dict(ringkas=ring, kalimat=rows, teks=" ".join(r["t"] for r in rows)),
              open(os.path.join(OUT, nama + ".prosodi.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(json.dumps(ring, ensure_ascii=False))
    os.remove(wav)

args = sys.argv[1:]
for i in range(0, len(args), 2):
    ukur(args[i], args[i + 1])
