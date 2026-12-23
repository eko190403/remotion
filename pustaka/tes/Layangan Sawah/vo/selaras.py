"""VO Layangan Sawah (Denas): whisper per kata atas vo_final.wav -> kata_final.json {"vo_final.wav": [[t0, t1, kata], ...]}"""
import os, json, nvidia
for sub in ("cublas", "cudnn"):
    d = os.path.join(nvidia.__path__[0], sub, "bin"); os.add_dll_directory(d); os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__))
naskah = open(os.path.join(D, "..", "naskah_elevenlabs.txt"), encoding="utf8").read()
m = WhisperModel("medium", device="cuda", compute_type="float16")
segs, _ = m.transcribe(os.path.join(D, "vo_final.wav"), language="id", word_timestamps=True, initial_prompt=naskah[:800], vad_filter=False)
W = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
json.dump({"vo_final.wav": W}, open(os.path.join(D, "kata_final.json"), "w", encoding="utf8"), ensure_ascii=False)
print(len(W), "kata, akhir", W[-1])
