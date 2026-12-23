"""WAKTU SEMENTARA (sebelum VO ada): perkiraan waktu tiap kata dari URUTAN_RAKIT -> kata-alpukat.js + amplop-vo.js. Formatnya sama dengan hasil VO asli; begitu VO masuk, dua berkas ini ditimpa."""
import re, json, math
J = {'N': 'narator', 'I': 'ibu', 'L': 'lastri', 'D': 'dul', 'W': 'warga', 'P': 'pembeli', 'J': 'jus'}
t, K = 0.0, []
for l in open('URUTAN_RAKIT_ALPUKAT_GUNDUL.md', encoding='utf-8'):
    m = re.match(r'\| (\d+) \| ([A-Z])\d+ \| ([\d.]+) \| (.+) \|', l)
    if not m: continue
    t += float(m[3])
    for w in re.sub(r'\[.*?\] ?', '', m[4]).split():
        d = 0.13 + 0.042 * len(re.sub(r'\W', '', w)); K.append([w, round(t, 3), round(t + d, 3), int(m[1]), J[m[2]]]); t += d + (0.34 if w[-1] in '.!?…' else 0.16 if w[-1] == ',' else 0.01)
open('kata-alpukat.js', 'w', encoding='utf-8').write('// WAKTU SEMENTARA (perkiraan, bukan VO asli) [kata,mulai,akhir,klip,pembicara]\nwindow.KATA_ALPUKAT=' + json.dumps(K, ensure_ascii=False) + ';')
A = [0.0] * int((t + 2) * 100)
for w, a, b, *_ in K:
    for i in range(int(a * 100), int(b * 100)): A[i] = round(0.35 + 0.5 * abs(math.sin((i / 100 - a) * 17)), 2)
open('amplop-vo.js', 'w').write('// amplop sementara\nwindow.AMPLOP_ALPUKAT={hz:100,durasi:%.2f,data:%s};' % (t + 2, json.dumps(A, separators=(',', ':'))))
print('akhir VO perkiraan', round(K[-1][2], 1), 'dtk', len(K), 'kata')
