# Footer art: a looping mine scene and a running R, one image pixel per art pixel (CSS scales them up).
import random,math
from PIL import Image
import animate as A
random.seed(4);W,H,FL,T=190,46,38,28
CLEAR=(255,0,255)
def save(name,F):
    w,h=F[0].size;cols=[CLEAR]+sorted({c for im in F for _,c in im.getcolors(w*h)}-{CLEAR});assert len(cols)<256;ix={c:i for i,c in enumerate(cols)};flat=[v for c in cols for v in c];out=[]
    for im in F:
        q=Image.new('P',(w,h));q.putpalette(flat+[0]*(768-len(flat)));p=im.load();q.putdata([ix[p[x,y]] for y in range(h) for x in range(w)]);out.append(q)
    out[0].save(name,save_all=True,append_images=out[1:],duration=60,loop=0,optimize=False,transparency=0,disposal=2)
def miner(put,x,y,a,step=0):
    for (i,j),c in A.R.items():put(x+i,y-11+j,c)
    for l in(2,7):
        for i in(0,1):
            for j in(1,2):put(x+l+i+(step if l==2 else -step),y-j,A.GOLD[3])
    for (i,j),c in A.pick(a).items():put(x+(12 if a<-60 else 9)+i,y-(4 if a<-60 else 6)+j,c)
wall=[(col*10+W-60+{0:0,1:-10,2:10,3:20}[r],FL-10-r*10,random.random()<.4,r,col) for r in range(4) for col in range(8)]
bits=[(random.uniform(-math.pi*.95,-math.pi*.3),random.uniform(.6,1.9),random.choice(A.GOLD+[A.HOT]),random.choice((1,1,2))) for _ in range(12)]
swing=lambda f:(-75,-78,-80,-82,-84,-86,-86,-60,-20,30,32,28,-10,-50)[f%14]
F=[]
for f in range(T):
    im=Image.new('RGB',(W,H),CLEAR);p=im.load()
    def put(x,y,c):
        x,y=round(x),round(y)
        if 0<=x<W and 0<=y<H:p[x,y]=c
    for x,y,rich,r,col in wall:
        hit=(r==0 and col==0 and f%14 in(9,10)) or (r==1 and col==0 and (f+7)%14 in(9,10))
        dim=max(.45,1-col*.09)
        for j,row in enumerate(A.ORE):
            for i,k in enumerate(row):
                if k!='.':
                    if k=='g' and not rich:k='o'
                    c=A.OC['g'] if hit and k=='o' and (i+j)%3==0 else tuple(int(v*dim) for v in A.OC[k]);put(x+i+(1 if hit else 0),y+j,c)
    miner(put,W-84,FL,swing(f));miner(put,W-112,FL,swing(f+7))
    for s,ox in((0,W-62),(7,W-90)):
        d=(f+s)%14-9
        if d<0:d+=14
        if d<11:
            for n,(a,v,c,z) in enumerate(bits):
                if n%2==(s>0):continue
                for i in range(z):
                    for j in range(z):put(ox+math.cos(a)*v*d+i,min(FL-1,FL-7+math.sin(a)*v*d+.12*d*d)+j,c)
    for x in range(W):put(x,FL,(58,28,12))
    F.append(im)
save('../public/mine.gif',F)
F=[]
for f in range(4):
    im=Image.new('RGB',(44,18),CLEAR);p=im.load()
    def put(x,y,c):
        if 0<=x<44 and 0<=y<18:p[x,y]=c
    miner(put,18,17-(f in(1,3)),-75,(0,1,0,-1)[f])
    for q in(6,9,12):
        for i in range(2,16):
            if (i+f+q)%4:put(18-i,q,A.GOLD[min(3,i//4)])
    F.append(im)
save('../public/runner.gif',F)
