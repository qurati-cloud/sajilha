# soft "aah" choir pad, made from scratch: voices with vibrato through /a/ vowel formants, no instruments
import numpy as np,subprocess,json
SR=32000;DUR=json.load(open('timing.json'))['dur']+0.5;N=int(SR*DUR);t=np.arange(N)/SR
rng=np.random.default_rng(7)
def hz(n):return 440*2**((n-69)/12)
# D minor family, warm and calm: Dm, Bb, F, C, Dm(add9) ... (MIDI notes)
CH=[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64],[50,57,62,64],[46,53,58,62],[50,57,62,65]]
seg=DUR/len(CH)
F=[(750,90,1.0),(1150,110,.55),(2600,160,.22),(3300,200,.10)]
def formant(f):
    g=np.zeros_like(f)
    for c,b,a in F:g+=a/(1+((f-c)/b)**2)
    return g
out=np.zeros(N)
for ci,ch in enumerate(CH):
    a0=ci*seg-1.0;a1=(ci+1)*seg+1.0
    env=np.clip((t-a0)/1.6,0,1)*np.clip((a1-t)/1.6,0,1);env=np.sin(env*np.pi/2)**2
    idx=env>0
    tt=t[idx];e=env[idx]
    for n in ch:
        for s in range(3):
            f0=hz(n)*2**(rng.uniform(-8,8)/1200)
            vib=1+0.0045*np.sin(2*np.pi*rng.uniform(4.6,5.4)*tt+rng.uniform(0,6))+0.002*np.sin(2*np.pi*.3*tt+rng.uniform(0,6))
            ph=2*np.pi*np.cumsum(f0*vib)/SR+rng.uniform(0,6)
            v=np.zeros_like(tt)
            for h in range(1,int(4200/f0)+1):
                v+=np.sin(h*ph)*(h**-1.1)*formant(np.array(h*f0))
            out[idx]+=v*e*(0.8 if n<52 else 1.0)
# breath
noise=rng.standard_normal(N)
import scipy.signal as sg
b,a=sg.butter(2,[600/(SR/2),3000/(SR/2)],'band');br=sg.lfilter(b,a,noise)*0.02
out+=br*np.convolve(np.abs(out),np.ones(3200)/3200,'same')/ (np.abs(out).max()+1e-9)*4
out/=np.abs(out).max()*1.1
pcm=(out*32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg","-y","-v","error","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-af","aecho=0.8:0.85:120|190|270|360:0.35|0.28|0.2|0.14,lowpass=f=5000,highpass=f=110","-ar","48000","pad.wav"],input=pcm,check=True)
print('pad',DUR)
