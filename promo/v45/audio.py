import json,subprocess
SRC={0:1,1:1}  # the first sentence comes from the second recording
S=[(1.00,2.54),(3.09,4.00),(2.97,4.85),(5.56,7.97),(8.82,10.10),(10.63,11.60),(12.14,12.85),(13.34,14.73),(15.43,17.06),(17.63,18.24),(18.47,19.84),(20.41,21.06),(21.46,22.70),(23.36,25.30),(25.77,26.55),(26.94,28.78),(29.40,31.38),(31.74,34.54),(34.90,36.85),(37.97,39.86),(40.62,41.51),(42.08,43.25)]
# sentence lines -> which recorded pieces belong to them
L=[([0,1],'إذا عندك دكانة،','هالفيديو إلك.'),([2],'','بعدك عم تسجّل الديون عالدفتر؟'),([3],'','وآخر الشهر بتضيع: مين دفع، ومين لأ؟'),
 ([4,5],'مع «سجّلها عالدفتر»،','كل دين بكبسة،'),([6,7],'','والتذكير بيوصل للزبون عالواتساب.'),([8],'','بتبيع بمسحة باركود،'),([9,10],'','والتطبيق بيجمع الحساب لحالو،'),
 ([11,12],'','وبيحسب شو بقي عندك بضاعة.'),([13],'','ابعت لزباينك لائحة الأسعار،'),([14,15],'','واللي بيخلص، بيطلعلن «نفد» لحالو.'),([16],'','وكل يوم، «أخبار الدكان»'),
 ([17],'','بتقلّك مين متأخّر بالدفع، وأقوى يوم بيع،'),([18],'','وبتتابع موظفينك ودواماتهم.'),([19],'','وكلّو بيشتغل بلا إنترنت.'),([20,21],'بدك التطبيق؟','تواصل معنا على واتساب')]
PAD=.07;IN=.16;BETWEEN=.30;LEAD=.25;TAIL=2.6
line_of={i:k for k,(ix,_,_) in enumerate(L) for i in ix}
t=LEAD;parts=[];newS=[]
for i,(a,b) in enumerate(S):
    if i>0:t+=IN if line_of[i]==line_of[i-1] else BETWEEN
    a2,b2=max(0,a-PAD),b+PAD;newS.append((t,t+b2-a2));parts.append((a2,b2));t+=b2-a2
dur=t+TAIL
lines=[]
for k,(ix,small,big) in enumerate(L):
    s0=newS[ix[0]][0];e0=newS[ix[-1]][1]
    lines.append({'t0':round(s0,3),'t1':round(e0,3),'small':small,'big':big,'pieces':[[round(newS[i][0],3),round(newS[i][1],3)] for i in ix]})
json.dump({'dur':round(dur,2),'lines':lines},open('timing.json','w'),ensure_ascii=False,indent=0)
# build the cut audio: pieces + silence gaps, cleaned and evened out
f=[];cat=[];k=0;prev=0
for i,(a,b) in enumerate(parts):
    gap=newS[i][0]-(newS[i-1][1] if i else 0)
    f.append(f"anullsrc=r=44100:cl=mono,atrim=0:{gap:.3f}[g{i}]");f.append(f"[{SRC.get(i,0)}:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,"+("volume=4dB," if SRC.get(i) else "")+f"afade=t=in:d=0.03,afade=t=out:st={b-a-0.04:.3f}:d=0.04[p{i}]");cat+= [f"[g{i}]",f"[p{i}]"]
f.append(f"anullsrc=r=44100:cl=mono,atrim=0:{TAIL}[gt]");cat.append("[gt]")
f.append("".join(cat)+f"concat=n={len(cat)}:v=0:a=1,highpass=f=80,afftdn=nf=-28,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=9[o]")
subprocess.run(["ffmpeg","-y","-v","error","-i","voice.m4a","-i","first.m4a","-filter_complex",";".join(f),"-map","[o]","-ar","48000","-ac","1","voice_cut.wav"],check=True)
print('new length',round(dur,2))
