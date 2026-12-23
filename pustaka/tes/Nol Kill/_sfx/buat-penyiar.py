import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D, out = sys.argv[1], sys.argv[2]; k = Kokoro(D + "/model.onnx", D + "/voices.bin")
L = dict(welcome=("wˈɛlkʌm tə mˈoʊbil lˈɛʤɛn!", .95, 1), legendary=("Legendary!", .85, 0), turret=("Turret destroyed!", .95, 0), slain=("You have been slain!", .95, 0), double=("Double kill!", .95, 0), triple=("Triple kill!", .9, 0), shutdown=("Shut down!", .85, 0), victory=("Victory!", .75, 0))
v = k.get_voice_style("af_bella") * .6 + k.get_voice_style("af_kore") * .4
for n, (t, s, ph) in L.items():
    x, sr = k.create(t, voice=v, speed=s, lang="en-us", is_phonemes=bool(ph)); i = np.flatnonzero(np.abs(x) > .03 * np.abs(x).max()); x = x[max(0, i[0] - 200): i[-1] + 1200]; sf.write(f"{out}/tts_{n}.wav", x, sr); print(n, round(len(x) / sr, 2))
