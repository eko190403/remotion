# Ganti baris 15 ("...kendi Mbah?" -> "...kendi, Jang?") dengan potongan VO baru user. Hasil: vo/vo-gabung.wav (sumber sisip.py) + kata_asli.json baris 15 baru.
import json,glob,subprocess
POTONG=61.95   # tepat setelah "porinya ketutup." (sebelum kekeh lama)
src=glob.glob("ElevenLabs*.mp3")[0]
subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-i","vo/potong-b15-jang.mp3","-filter_complex",
  f"[0:a]atrim=0:{POTONG},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[a];[1:a]aresample=44100,aformat=channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1[o]","-map","[o]","vo/vo-gabung.wav"],check=True)
# waktu kata potongan (whisper + amplop: kekeh 0,3–0,9, kalimat mulai 1,1)
B15=[["Mau",1.1,1.26],["sewa",1.26,1.56],["kendi,",1.56,1.88],["Jang?",1.88,2.2],["Sejam",2.62,3.02],["sepuluh",3.02,3.42],["ribu.",3.42,3.8]]
K=[k for k in json.load(open("vo/kata_asli.json",encoding="utf8")) if k[3]!=15]
K+=[[w,round(POTONG+a,2),round(POTONG+b,2),15,"Mbah Darsih"] for w,a,b in B15]
json.dump(K,open("vo/kata_asli.json","w",encoding="utf8"),ensure_ascii=False); print("ok",K[-1])
