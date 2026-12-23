import sys,json,re,os
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=6)
if sys.argv[1]=="mix":
    s,_=m.transcribe("vo/vo_susun.wav",language="id",beam_size=1,condition_on_previous_text=False); s=list(s); h=re.findall(r"[a-z0-9-]+"," ".join(x.text for x in s).lower())
    import difflib; k=[re.sub(r"[^a-z0-9-]","",q[0].lower()) for q in json.load(open("vo/kata.json",encoding="utf8"))]
    sm=difflib.SequenceMatcher(None,k,h,False); print("cocok",sum(b.size for b in sm.get_matching_blocks()),"/",len(k))
    for o in sm.get_opcodes():
        if o[0]!="equal": print(" ".join(k[o[1]:o[2]]),"=>"," ".join(h[o[3]:o[4]]))
else:
    for n in "legendary turret slain double triple shutdown victory".split():
        s,_=m.transcribe(f"_sfx/p_{n}.wav",language="en",beam_size=3); print(n,[x.text for x in s])
