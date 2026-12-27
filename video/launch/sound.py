# Chip soundtrack at 120 bpm, timed to launch.py. Writes sound.wav
import numpy as np,wave
SR=48000;D=25;L=np.zeros(SR*D);R=np.zeros(SR*D);rg=np.random.default_rng(2)
def add(t,x,g=1.,pan=0.):
    i=int(t*SR);x=x[:max(0,len(L)-i)];L[i:i+len(x)]+=x*g*(1-max(0,pan));R[i:i+len(x)]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*SR))/SR
def sq(f,d,duty=.5,dec=6):t=T(d);ph=(f*t)%1;x=np.where(ph<duty,1.,-1.);k=int(SR/9000)+1;return np.convolve(x,np.ones(k)/k,'same')*np.exp(-t*dec)*np.minimum(1,t*400)*np.minimum(1,(d-t)*200)
def tri(f,d,dec=4):t=T(d);return (2*np.abs(2*((f*t)%1)-1)-1)*np.exp(-t*dec)*np.minimum(1,t*300)*np.minimum(1,(d-t)*100)
def nz(d,dec,hp=True):t=T(d);x=rg.standard_normal(len(t));x=np.diff(x,prepend=0) if hp else np.convolve(x,np.ones(24)/24,'same')*3;return x*np.exp(-t*dec)
def kick():t=T(.28);return np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*34))/8.5*4))*np.exp(-t*13)
def clink():t=T(.3);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((2350,22),(3730,30),(5210,42)))*.34+nz(.3,60)*.25
def slide(a,b,d,duty=.5):t=T(d);f=a*(b/a)**(t/d);ph=np.cumsum(f)/SR%1;return np.where(ph<duty,1.,-1.)*np.exp(-t*2)*np.minimum(1,(d-t)*80)
N=lambda n:440*2**((n-69)/12)
roots=[45,45,41,43]                                   # Am Am F G
quiet=lambda t:t<1 or 15<=t<15.5 or t>=23
for b in range(50):
    t=b*.5
    if t>=22.5:break
    if not quiet(t):add(t,kick(),.62)
    if t>=1.5 and b%2:add(t,nz(.16,26),.16)
    for h in(.25,):
        if t>=1:add(t+h,nz(.05,90),.09,.3)
    ro=roots[int(t//2)%4]
    if t>=1:
        for q,o in((0,0),(.25,12)):add(t+q,tri(N(ro-12+o),.24,5),.34)
    ar=(0,3 if ro==45 else 4,7,12)
    if 3<=t<22:
        for i in range(4):add(t+i*.125,sq(N(ro+24+ar[(i+b)%4]),.11,.25,16),.052 if t<7 or 12<=t else .035,(-.5,.5)[i%2])
for i in range(24):add(.1+i*.12,nz(.05,70,False),.12,(-.2,.2)[i%2])          # footsteps
add(2.35,slide(180,1300,.62,.3),.1);add(2.95,nz(.5,8,False),.4);add(3,kick(),.7)
for i,t in enumerate((3.5,4,4.5,5,5.5,6,6.5)):add(t,clink(),.42,.1);add(t,sq(N(69+(0,3,5,7,10,12,15)[i]),.16,.25,14),.13)
for n,q in enumerate((8.,9.5,11.)):                    # draws
    for i in range(13):
        p=1-(1-i/13)**(1/1.7);add(q-.95+p*.95,sq(520+i*45,.035,.5,30),.07)
    for k,m in enumerate((72,76,79) if n==0 else (74,77,81) if n==1 else (76,79,84,88,91)):add(q+k*.07,sq(N(m),.34,.25,7),.12)
    add(q,nz(.5,9,False),.22 if n<2 else .42);add(q,clink(),.3)
for i in range(3):add(12.5+i*.5,sq(N((76,79,84)[i]),.4,.5,6),.12);add(12.5+i*.5,kick(),.5)
for i in range(3):add(15.7+i*.25,kick(),.5);add(15.7+i*.25,sq(N(67+i*5),.12,.25,14),.13)
for i in range(26):
    t=19.05+i*.085;add(t,sq(N(88 if i%2 else 83),.12,.25,16),.045,(-.4,.4)[i%2])
f=lambda k:21+(k-52)/25
for k in(61,):add(f(k),clink(),.42)
add(f(75),nz(.9,5,False),.5);add(f(75),kick(),.9)
add(f(84),slide(200,900,.2),.1);add(f(88),kick(),1.)
for m in(57,64,69,72,76):add(f(88),sq(N(m),2.1,.5 if m<65 else .25,1.7),.075,(m%3-1)*.4)
for i,m in enumerate((81,84,88,93)):add(f(88)+.12+i*.09,sq(N(m),.6,.25,5),.06)
x=np.stack([L,R],1);d=int(.25*SR);e=x.copy();e[d:]+=x[:-d][:,::-1]*.16;x=np.tanh(e*1.15)*.86;fade=np.minimum(1,(D-np.arange(len(x))/SR)/.5);x*=fade[:,None]
w=wave.open('sound.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x/np.abs(x).max()*.89*32767).astype('<i2').tobytes())
