# Sisipkan VO tambahan "Tiap hujan turun, air pertamanya malah dia buang. Kenapa?" menggantikan "Kenapa yang pertama dibuang?"
# Sumber: vo_susun_lama.wav + kata_lama.json -> vo_susun.wav, kata.json, ../kata-hujan.js, ../geser-hujan.json {c0, delta}
import os, json, subprocess, numpy as np, nvidia
from scipy.io import wavfile; from scipy.signal import resample_poly
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR = 44100
for sub in ("cublas", "cudnn"):
    p = os.path.join(nvidia.__path__[0], sub, "bin"); os.add_dll_directory(p); os.environ["PATH"] = p + os.pathsep + os.environ["PATH"]
sr, A = wavfile.read("vo_susun_lama.wav"); A = A.astype(np.float64) / 32768.0
if A.ndim > 1: A = A.mean(1)
K = json.load(open("kata_lama.json", encoding="utf8"))
i0 = next(i for i, k in enumerate(K) if k[0] == "Kenapa" and 23 < k[1] < 26); i1 = i0 + 3; assert K[i1][0] == "dibuang?", K[i1]
c0 = K[i0][1] - 0.04; c1 = min(K[i1][2] + 0.04, K[i1 + 1][1] - 0.15); par = K[i0][3]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "tambahan_air_pertama_dibuang.mp3", "-ac", "1", "-ar", str(SR), "-af", "atempo=1.18,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=120", "_t.wav"], check=True)
B = wavfile.read("_t.wav")[1].astype(np.float64) / 32768.0; os.remove("_t.wav")
h = 220; E = np.sqrt(np.convolve(B ** 2, np.ones(4 * h) / (4 * h), "same")[::h]); on = np.where(E > 0.008)[0]
B = B[max(0, on[0] * h - int(0.02 * SR)): on[-1] * h + int(0.03 * SR)]
# rapatkan jeda dalam > 0,22 dtk (antara "buang." dan "Kenapa?")
E = np.sqrt(np.convolve(B ** 2, np.ones(4 * h) / (4 * h), "same")[::h]); S = E < 0.008; out = []; p = 0; i = 0
while i < len(S):
    if S[i]:
        j = i
        while j < len(S) and S[j]: j += 1
        a, b = i * h / SR, j * h / SR
        if b - a > 0.13 and j < len(S): out.append(B[int(p * SR):int((a + 0.065) * SR)]); p = b - 0.065
        i = j
    else: i += 1
out.append(B[int(p * SR):]); B = np.concatenate(out)
def rms_bicara(x): w = 2205; m = np.sqrt((x[: len(x) // w * w] ** 2).reshape(-1, w).mean(1)); return np.percentile(m[m > 0.02], 80)
B *= rms_bicara(A[int(15 * SR):int(35 * SR)]) / rms_bicara(B)
B = np.concatenate([np.zeros(int(0.03 * SR)), B, np.zeros(int(0.02 * SR))])
r = int(0.006 * SR); B[:r] *= np.linspace(0, 1, r); B[-r:] *= np.linspace(1, 0, r)
Y = np.concatenate([A[:int(c0 * SR)], B, A[int(c1 * SR):]]); delta = len(B) / SR - (c1 - c0)
wavfile.write("vo_susun.wav", SR, (np.clip(Y, -1, 1) * 32767).astype(np.int16))
from faster_whisper import WhisperModel
y = resample_poly(B, 160, 441).astype(np.float32); m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16")
W = [w for s in m.transcribe(y, language="id", word_timestamps=True, condition_on_previous_text=False)[0] for w in s.words]
nas = "Tiap hujan turun, air pertamanya malah dia buang. Kenapa?".split(); assert len(W) == len(nas), [w.word for w in W]
baru = [[t, round(c0 + w.start, 3), round(c0 + w.end, 3), par, "narator"] for t, w in zip(nas, W)]
K2 = K[:i0] + baru + [[k[0], round(k[1] + delta, 3), round(k[2] + delta, 3)] + k[3:] for k in K[i1 + 1:]]
json.dump(K2, open("kata.json", "w", encoding="utf8"), ensure_ascii=False)
open("../kata-hujan.js", "w", encoding="utf8").write("// [kata,mulai,akhir,klip,pembicara] dari vo/susun.py + vo/sisip.py\nwindow.KATA_HUJAN=" + json.dumps(K2, ensure_ascii=False) + ";\n")
json.dump({"c0": round(c0, 3), "delta": round(delta, 3), "dur": round(len(Y) / SR, 3)}, open("../geser-hujan.json", "w"))
print("c0", round(c0, 3), "c1", round(c1, 3), "delta", round(delta, 3), "TOTAL", round(len(Y) / SR, 2)); print(baru)
