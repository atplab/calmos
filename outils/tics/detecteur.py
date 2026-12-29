import numpy as np, scipy.signal as s
def tics(x,sr=48000,seuil=.02,ratio=10):
    """clics isolés : impulsion aiguë brève, sans aigus autour. rend [(t, force)] ; force = saut estimé / niveau de la musique"""
    rms=np.sqrt(np.mean(x**2))+1e-9
    h=s.sosfilt(s.butter(6,9000,'hp',fs=sr,output='sos'),x); e=np.sqrt(np.convolve(h*h,np.ones(12)/12,'same'))
    n=int(.0055*sr); m=int(.0012*sr)
    # niveau aigu avant et après (médiane glissante approx : moyenne)
    c=np.cumsum(np.r_[0,e]); L=len(e); i=np.arange(L)
    def moy(a,b): a=np.clip(a,0,L); b=np.clip(b,0,L); return (c[b]-c[a])/np.maximum(1,b-a)
    av=moy(i-n,i-m); ap=moy(i+m,i+n); base=np.maximum(np.maximum(av,ap),rms*1e-4)
    r=e/base; f=e/rms
    pk,_=s.find_peaks(np.where((r>ratio)&(f>seuil*.2),e,0),distance=int(.01*sr))
    return [(p/sr,float(f[p]/.2)) for p in pk], rms
