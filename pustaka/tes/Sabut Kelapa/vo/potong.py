# buang kalimat "Begitu seratnya terkumpul, ..." dari vo_susun.mp3 -> vo_final.mp3 + kata.json
import json,subprocess,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
K=json.load(open('mentah.json'))
i=next(i for i,k in enumerate(K) if k[0].startswith('Begitu')); j=next(j for j in range(i,len(K)) if K[j][0].startswith('Tapi'))
a=(K[i-1][2]+K[i][1])/2; b=(K[j-1][2]+K[j][1])/2
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','vo_susun.mp3','-filter_complex',f'[0]atrim=0:{a},asetpts=N/SR/TB[x];[0]atrim={b},asetpts=N/SR/TB[y];[x][y]concat=n=2:v=0:a=1','-b:a','192k','vo_final.mp3'],check=True)
json.dump(K[:i]+[[w,round(s-(b-a),3),round(e-(b-a),3),p] for w,s,e,p in K[j:]],open('kata.json','w'),ensure_ascii=False)
for x in K[i:j]: print(x[0],end=' ')
print('| dibuang',round(b-a,2))
