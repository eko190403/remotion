# Transkrip VO Kiper Diam -> mentah.json [(kata, mulai, akhir)] + segmen.json
import os, glob, json, nvidia
for sub in ("cublas", "cudnn"):
    p = os.path.join(nvidia.__path__[0], sub, "bin")
    if os.path.isdir(p): os.add_dll_directory(p); os.environ["PATH"] = p + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel
d = os.path.dirname(os.path.abspath(__file__)); f = glob.glob(d + "/ElevenLabs*.mp3")[0]
try: m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16")
except Exception as e: print("cuda gagal", e); m = WhisperModel("medium", device="cpu", compute_type="int8")
seg, _ = m.transcribe(f, language="id", word_timestamps=True, condition_on_previous_text=False,
    initial_prompt="Bejo, Raka, Jo, Real Mandi, Barcelana, adu penalti, kiper, nginjek-nginjek lumpur, belepotan, nyorakin, jemuran, hoki, ketepis, sejengkal, kepancing, nyamperin, nyengir.")
S, H = [], []
for s in seg:
    S.append([round(s.start, 2), round(s.end, 2), s.text.strip()]); H += [(w.word.strip(), round(w.start, 2), round(w.end, 2)) for w in s.words]
json.dump(H, open(d + "/mentah.json", "w", encoding="utf8"), ensure_ascii=False)
json.dump(S, open(d + "/segmen.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
for s in S: print(f"{s[0]:7.2f} {s[1]:7.2f}  {s[2]}")
