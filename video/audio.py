import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
R=48000;N=42*R;L=np.zeros((N,2));rng=np.random.default_rng(4)
def add(t,y,g=1,pan=0):
    i=int(t*R)
    if i>=N:return
    y=y[:N-i];L[i:i+len(y),0]+=y*g*(1-max(0,pan));L[i:i+len(y),1]+=y*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*R))/R
m=lambda n:440*2**((n-69)/12)
lp=lambda y,f:sosfilt(butter(2,f,fs=R,output='sos'),y)
def pluck(n,d=.5):
    t=T(d);f=m(n);return lp(np.sign(np.sin(2*np.pi*f*t))*.35+np.sin(2*np.pi*f*t),2600)*np.exp(-t*8)*np.minimum(1,t*400)
def bell(n,d=1.2):
    t=T(d);f=m(n);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2*t)*np.exp(-t*5)+.12*np.sin(2*np.pi*f*4.01*t)*np.exp(-t*12))*np.exp(-t*4)*np.minimum(1,t*500)
def kick():
    t=T(.35);return np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*28))))*np.exp(-t*11)
def noise(d,f):
    y=rng.standard_normal(int(d*R));return y-lp(y,f)
hat=lambda:noise(.06,7000)*np.exp(-T(.06)*70)
clap=lambda:lp(noise(.2,900),5000)*np.exp(-T(.2)*24)
CH=[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]]
for b in range(84):                                   # 120 bpm
    t=b*.5;c=CH[int(t//2)%4];brk=17.9<=t<20.9;end=t>=39.5
    if t<1.5 or end:continue
    if not brk:
        add(t,kick(),.55)
        if b%2:add(t,clap(),.13)
        add(t+.25,hat(),.10,.2)
        for q in(0,.25):
            y=T(.24);add(t+q,lp(np.sign(np.sin(2*np.pi*m(c[0]-24+(0 if q else 0))*y)),420)*np.exp(-y*6),.26)
    for q in range(2):add(t+q*.25,pluck(c[(b*2+q)%4]+12),.10 if brk else .075,(.4 if q else -.4))
for k in range(21):                                   # soft pad
    t=T(2.4);c=CH[k%4];y=sum(np.sin(2*np.pi*m(n)*t*(1+d))for n in c for d in(-.002,.002))*np.clip(np.minimum(t/.5,(2.4-t)/.4),0,1);add(k*2,lp(y,1400),.022)
def whoosh(t,d=.8):
    x=T(d);add(t,lp(noise(d,500),3500)*np.sin(np.pi*x/d)**2,.16)
for t in(.05,3.1,24.9,31.1,37.1):whoosh(t)
for i in range(16):add(.15+i*.075,pluck(69+[0,3,5,7,10][i%5]+12*(i//8),.2),.09,(i%3-1)*.5)
for q in(0,.02):add(1.2+q,bell(76),.12)
for i in range(21):add(3.6+i*.045,pluck(48+i%5*2,.15),.06)
DR=[(5.0,.95,0),(13.9,1,1),(16.4,1,1),(21.2,1.3,2)]
for a,d,k in DR:
    for i in range(13):
        tt=a+d*(1-(1-i/13)**(1/1.7));add(tt,pluck(64+i,.12),.12)
    h=a+d;add(h,kick(),.7)
    for i,n in enumerate([[72,76],[72,76,79],[72,76,79,84,88]][k]):add(h+i*.09,bell(n),.17)
for i in range(10):add(8.5+i*.27,pluck([60,62,64,67,69,72,74,76,79,81][i],.3),.2)
add(20.7,pluck(67,.2),.25)
for i,n in enumerate([76,79,84,88]):add(27.3+i*.07,bell(n),.15)
for i in range(30):add(32.9+i*.085,bell(72+[0,2,4,7,9][i%5]+12*(i//15),.4),.055,(i%2-.5))
for n in(72,76,79,84):add(35.3,bell(n,2),.1)
for i,n in enumerate([60,64,67,72,76,84]):add(38.35+i*.06,bell(n,3),.14)
ir=rng.standard_normal((int(1.3*R),2))*np.exp(-np.arange(int(1.3*R))/R*4.5)[:,None]
W=np.stack([fftconvolve(L[:,i],ir[:,i])[:N]for i in(0,1)],1);W*=.13*np.sqrt((L**2).mean()/(W**2).mean())/.35
L=np.tanh((L+W)*1.25);f=np.ones(N);f[-2*R:]=np.linspace(1,0,2*R);L*=f[:,None];L*=.86/np.abs(L).max()
wavfile.write('a.wav',R,(L*32767).astype(np.int16))
