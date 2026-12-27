# Animated pixel logo: the R rushes in, mines a block, and the screen pays out. Writes rushware-logo.gif files.
import re,math,random
from PIL import Image
N=64;OX,OY=6,6                       # canvas and logo offset, in half-pixels of the 26 x 26 logo
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
G=[[None]*26 for _ in range(26)]
for c,x,y,w in re.findall(r'fill="(#\w+)" d="M(\d+) (\d+)h(\d+)v1',open('../public/logo.svg').read()):
    for i in range(int(w)):G[int(y)][int(x)+i]=hx(c)
R={(x-8,y-6):G[y][x] for y in range(6,15) for x in range(8,19) if sum(G[y][x])>330}
DASH={(x,y) for y,xs in((7,(6,7)),(10,(5,6,7)),(13,(5,))) for x in xs}
BG=((0x12,0x0a,5),(0x1b,0x0f,7))
screen=lambda x,y:5<=y<=15 and (4<=x<=21 if 7<=y<=14 else 5<=x<=20)   # full pixels
GOLD=[hx(c) for c in('#ffe0a0','#ffc75e','#ffb347','#ff9f2d')];HOT=hx('#ff6a13');WHITE=hx('#fff1cf')
ORE=["HHHHHHHHH.","HoooooooHs","HoggooooDs","HogoooooDs","HooooogoDs","HoooogggDs","HogooogoDs","HoooooooDs","HdddddddDs",".sssssssss"]
OC={'o':HOT,'H':hx('#ffb27f'),'g':hx('#ffe23d'),'s':hx('#b03f00'),'d':hx('#db5200'),'D':hx('#c94a00')}
CRACK=[[],[(4,1),(4,2),(3,3)],[(4,1),(4,2),(3,3),(3,4),(4,5),(6,4),(7,3)],[(4,1),(4,2),(3,3),(3,4),(4,5),(4,6),(3,7),(6,4),(7,3),(5,4),(1,5),(2,4),(6,6)]]
WOOD,IRON,EDGE=hx('#d9944a'),hx('#e2e2da'),hx('#ffffff')
def pick(a):                          # pickaxe pixels round the hand, a in degrees: -70 raised, 35 struck
    c,s=math.cos(math.radians(a)),math.sin(math.radians(a));P={}
    for i in range(16):P[round(i/2*c),round(i/2*s)]=WOOD
    for j in [k/2 for k in range(-9,10)]:
        r=8.5-abs(j)**2/8;
        for q in(0,.5,1,1.5):P[round((r-q)*c-j*s),round((r-q)*s+j*c)]=EDGE if q<1 else IRON
    return P
ease=lambda p:1-(1-min(1,max(0,p)))**3
random.seed(5);parts=[]
def chips(f,x,y,n,v,cols,up=1.0):
    for _ in range(n):
        a=random.uniform(-math.pi*.95,-math.pi*.05) if up else random.uniform(0,6.28);k=random.uniform(.4,1)*v
        parts.append((f,x,y,math.cos(a)*k,math.sin(a)*k,random.choice(cols),random.randint(9,20),random.choice((1,1,2))))
HITS=(47,61,75);BOOM=75;OREX,OREY=31,19;T=125
for h in HITS[:2]:chips(h,OREX+1,OREY+3,12,1.5,[HOT,OC['H'],OC['g'],OC['s']])
chips(BOOM,OREX+4,OREY+4,90,3.1,GOLD+[HOT,WHITE],0)
def frame(f):
    px={}
    sh=0
    for h in HITS:
        d=f-h
        if 0<=d<4:sh=(1,-1,1,0)[d]*(2 if h==BOOM else 1)
    if f in(88,89):sh=2 if f==88 else 1
    def put(x,y,c,clip=False):         # logo half-pixels
        if clip and not screen(x//2,y//2):return
        X,Y=x+OX+sh,y+OY+(1 if sh>1 else 0)
        if 0<=X<N and 0<=Y<N:px[X,Y]=c
    lit=sum(f>=h for h in HITS) if f<99 else 3
    if f<20:lit=3
    for y in range(26):
        for x in range(26):
            c=G[y][x]
            if c is None:continue
            if screen(x,y):
                c=BG[y%2==0]
                if (x,y) in DASH and (f<15 or f>=92):c=G[y][x]
            elif y in(18,19) and x in(14,15,17,18,20,21):
                i=(14,17,20).index(x if x in(14,17,20) else x-1)
                if i>=lit or(f>=99 and f<117 and (f//3)%3!=i):c=tuple(v*2//5 for v in c)
            for a in(0,1):
                for b in(0,1):put(x*2+a,y*2+b,c)
    def bigR(dx,streak=0):
        for (x,y),c in R.items():
            for a in(0,1):
                for b in(0,1):put((x+8)*2+a+dx,(y+6)*2+b,c,True)
        for y in range(9):
            row=[x for (x,q) in R if q==y];l=(min(row)+8)*2+dx
            for i in range(1,int(streak*(.6+.4*((y*7)%3)))):
                if (i+y)%3:put(l-i-1,(y+6)*2+(y%2),GOLD[min(3,i*4//max(1,int(streak)))],True)
    if f<15:
        bigR(0)
        for (x,y),c in R.items():      # glint
            if abs(x+y-(f*1.6-2))<1.1:
                for a in(0,1):
                    for b in(0,1):put((x+8)*2+a,(y+6)*2+b,WHITE,True)
    elif f<24:p=(f-15)/8;bigR(round(-3*math.sin(min(1,p*2.5)*math.pi)+42*max(0,p-.25)**2*2),18*p)
    elif f>=84:
        p=(f-84)/5;bigR(round(-40*(1-ease(p))) if p<1 else (2 if f<91 else 1 if f<93 else 0),max(0,20*(1-max(0,(f-86)/7))))
    if 24<=f<BOOM:                     # ore drops in
        q=min(1,(f-24)/8);oy=OREY-round(22*(1-q*q))-(1 if f in(33,34) else 0);n=sum(f>=h for h in HITS)
        jolt=1 if any(0<=f-h<2 for h in HITS) else 0
        for y,r in enumerate(ORE):
            for x,k in enumerate(r):
                if k!='.':put(OREX+x+jolt,oy+y,(0x12,10,5) if (x,y) in CRACK[n] else WHITE if any(f==h for h in HITS) else OC[k],True)
    if 28<=f<84:                       # the little miner
        run=ease((f-28)/12);x0=round(-14+24*run);moving=f<39;jump=0
        if f>=BOOM:jump=round(5*math.sin(min(1,(f-BOOM)/8)*math.pi))
        y0=18-(1 if moving and (f//2)%2 else 0)-jump
        for (x,y),c in R.items():put(x0+x,y0+y,c,True)
        for i,l in enumerate((2,7)):put(x0+l+((f//2+i)%2 if moving else 0),y0+9,GOLD[3],True);put(x0+l+1+((f//2+i)%2 if moving else 0),y0+9,GOLD[3],True)
        if moving:
            for y in(1,4,7):
                for i in range(2,12):
                    if (i+f+y)%4:put(x0-i,y0+y,GOLD[min(3,i//3)],True)
        a=-60
        for h in HITS:
            d=f-h
            if -4<=d<=0:a=(-95,-95,-80,-30,32)[d+4]
            elif 0<d<=3:a=32-d*6
            elif 3<d<=6:a=(-5,-35,-60)[d-4]
        if f>=39 or not moving:
            for (x,y),c in pick(a).items():put(x0+9+x,y0+5+y,c,True)
        else:
            for (x,y),c in pick(-110+8*((f//2)%2)).items():put(x0+7+x,y0+3+y,c,True)
        for y in range(29,30):
            for x in range(8,44):put(x,y,hx('#5a2606'),True)
    if BOOM<=f<BOOM+3:                 # flash
        for y in range(10,32):
            for x in range(8,44):
                if (x+y+f)%2 or f==BOOM:put(x,y,WHITE if f==BOOM else GOLD[1],True)
    for a,x,y,vx,vy,c,life,z in parts:
        d=f-a
        if 0<=d<life:
            X,Y=round(x+vx*d),round(y+vy*d+.055*d*d)
            for i in range(z):
                for j in range(z):put(X+i,Y+j,c)
    im=Image.new('RGB',(N,N),(255,0,255))
    for (x,y),c in px.items():im.putpixel((x,y),c)
    return im
if __name__=='__main__':
    F=[frame(f) for f in range(T)]
    def save(name,scale,bg=None):
        cols=[(255,0,255)]+sorted({c for im in F for _,c in im.getcolors(N*N)}-{(255,0,255)});assert len(cols)<256;ix={c:i for i,c in enumerate(cols)}
        flat=[v for c in([bg or cols[0]]+cols[1:]) for v in c];out=[]
        for im in F:
            q=Image.new('P',(N,N));q.putpalette(flat+[0]*(768-len(flat)));q.putdata([ix[c] for c in im.getdata()]);out.append(q.resize((N*scale,N*scale),0))
        out[0].save(name,save_all=True,append_images=out[1:],duration=40,loop=0,optimize=False,**({} if bg else dict(transparency=0,disposal=2)))
    save('rushware-logo.gif',8);save('rushware-logo-black.gif',12,(0,0,0));save('../public/logo.gif',3)
    S=Image.new('RGB',(8*200,4*200),(40,40,40))
    for i,f in enumerate((0,8,18,21,27,31,35,40,44,46,47,49,55,61,63,74,75,76,78,80,83,86,87,88,90,95,100,104,108,112,118,124)):
        j=F[f].resize((192,192),0);S.paste(j,((i%8)*200,(i//8)*200))
    S.save('/home/claude/gif.png')
