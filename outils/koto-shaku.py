# python3 outils/koto-shaku.py <dossier de github.com/sgossner/VCSL> : la dernière ligne = la table T de games/peche/son-cerisiers.js
# Koto et shakuhachi pour la Pêche (Cerisiers), depuis VCSL (CC0) : Dan Tranh (cithare sur table, cousine du koto) et flûte à bec ténor.
import soundfile as sf,numpy as np,scipy.signal as ss,subprocess,json,sys
V=sys.argv[1].rstrip('/')+'/'; DT=V+'Chordophones/Zithers/Dan Tranh/Normal/'; TR=V+'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Sustain/TenRecorder_Sus_'; SR=48000; OUT='musiques/matchalot/'
def lire(p):
    x,s=sf.read(p,always_2d=True); x=x.mean(1); return ss.resample_poly(x,SR//np.gcd(SR,s),s//np.gcd(SR,s)) if s!=SR else x
def haut(x,m,a,b): # hauteur fine : partiels 1 à 5 autour de la note attendue
    s=x[int(a*SR):int(b*SR)]; s=s*np.hanning(len(s)); n=1<<19; S=np.abs(np.fft.rfft(s,n)); L=[]
    for h in (1,2,3,4,5):
        f=440*2**((m-69)/12)*h; i,j=int(f*.965*n/SR),int(f*1.035*n/SR); k=i+S[i:j].argmax(); L.append((S[k],69+12*np.log2(k*SR/n/h/440)))
    p=np.array(L); w=p[:,0]/p[:,0].max(); w[w<.08]=0; o=np.argsort(p[:,1]); c=np.cumsum(w[o]); return p[o,1][np.searchsorted(c,c[-1]/2)],p[:,1].round(2),w.round(2)
def bande(nom,notes,dur,kb,tenu=False):
    B=[np.zeros(int(.03*SR))]; pos=.03; T=[]
    for f,m in notes:
        x=lire(f); x=ss.sosfiltfilt(ss.butter(2,max(60,440*2**((m-69)/12)*.6),'hp',fs=SR,output='sos'),x); pk=np.abs(x).max(); on=int(np.argmax(np.abs(x)>(.12 if tenu else .06)*pk)); on=max(0,on-int(.004*SR))
        d=dur if np.isscalar(dur) else dur(m); y=x[on:on+int(d*SR)].copy(); y=np.pad(y,(0,int(d*SR)-len(y)))
        h,ps,w=haut(y,m,.5 if tenu else .12,min(d,2.5) if tenu else min(d,.9))
        y=ss.sosfiltfilt(ss.butter(4,7500 if not tenu else 6000,'lp',fs=SR,output='sos'),y); q=np.sqrt(np.mean(y[-int(.6*SR):-int(.4*SR)]**2)); y/=np.sqrt(np.mean(y[int(.02*SR):int((2 if tenu else .45)*SR)]**2)); y*=.1
        if not tenu: y*=min(1,.8/np.abs(y).max())
        n=int(.003*SR); y[:n]*=.5-.5*np.cos(np.pi*np.arange(n)/n); n=int((.12 if tenu else .35)*SR); y[-n:]*=.5+.5*np.cos(np.pi*np.arange(n)/n)
        T.append([round(float(h),2),round(pos,5),round(d,3)]); print(nom,m,round(float(h),2),ps,w,'crete %.2f'%np.abs(y).max()); B+= [y,np.zeros(int(.08*SR))]; pos+=len(y)/SR+int(.08*SR)/SR
    x=np.concatenate(B); g=.85/np.abs(x).max(); sf.write('/tmp/b.wav',x*g,SR); print('gain',g)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/b.wav','-c:a','libopus','-b:a',kb,'-vbr','on','-application','audio',OUT+nom+'.ogg'],check=True); return T
K=[('B1_mf_1',47),('G#2_mf_1',56),('b2_mf_1',59),('D#3_mf_1',63),('G#3_mf_1',68),('B3_mf_1',71),('D#4_mf_1',75),('F#4_mf_1',78)]
S=[('E3',64),('G#3',68),('D4',74),('F#4',78),('G#4',80)]
r={'koto':bande('koto',[(DT+a+'.wav',m) for a,m in K],lambda m:2.6 if m<62 else 2.1 if m<74 else 1.5,'36k'),'shaku':bande('shaku',[(TR+a+'_rr1_Main.wav',m) for a,m in S],3.0,'30k',True)}
print(json.dumps(r))
