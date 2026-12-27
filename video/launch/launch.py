# Rushware launch film and graphics. A 160 x 90 pixel-art world drawn at 12x, with smooth type on top.
# python3 launch.py stills | film | graphics
import sys,math,random,subprocess,functools,glob
import os;_c=os.getcwd();os.chdir('../../brand');sys.path.insert(0,os.getcwd());import animate as A;os.chdir(_c)
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H,Z,FPS,DUR=160,90,12,30,25
hx=A.hx;BG=hx('#0b0b0a');HOT=hx('#ff6a13');INK=hx('#1c0a00');BONE=hx('#f2f2ed');GOLD=A.GOLD;DIRT=hx('#170d07');CRUST=hx('#4a2611')
FONT=[f for f in subprocess.check_output(['fc-list','-f','%{file}|%{index}|%{family}|%{style}\n']).decode().split('\n') if 'Inter Display' in f]
def face(st):
    for f in FONT:
        p=f.split('|')
        if st in p[3].split(','):return p[0],int(p[1])&0xffff
    raise SystemExit('no font '+st)
@functools.lru_cache(None)
def font(sz,st='Bold'):p=face(st);return ImageFont.truetype(p[0],sz,index=p[1])
@functools.lru_cache(None)
def word(t,sz,c,st='Bold'):                      # tight tracking, returns RGBA array, baseline-aligned box
    f=font(sz,st);tr=-sz*.035;w=sum(f.getlength(ch)+tr for ch in t)+sz*.2;im=Image.new('RGBA',(int(w)+4,int(sz*1.3)),c+(0,));d=ImageDraw.Draw(im);x=2
    for i,ch in enumerate(t):
        d.text((x,sz*.08),ch,font=f,fill=c+(255,));x+=f.getlength(t[i:i+2])-f.getlength(t[i+1:i+2])+tr if i+1<len(t) else 0
    return np.asarray(im),x+f.getlength(t[-1])
def blit(F,a,x,y,al=1.0,clip=None):
    x,y=round(x),round(y);h,w=a.shape[:2];x0,y0,x1,y1=max(0,x),max(0,y),min(F.shape[1],x+w),min(F.shape[0],y+h)
    if clip:y0,y1=max(y0,round(clip[0])),min(y1,round(clip[1]))
    if x1<=x0 or y1<=y0 or al<=0:return
    s=a[y0-y:y1-y,x0-x:x1-x];m=(s[...,3:].astype(np.uint16)*int(al*256)>>8);r=F[y0:y1,x0:x1];r[:]=((r*(255-m)+s[...,:3]*m)//255).astype(np.uint8)
cl=lambda v,a=0.,b=1.:min(b,max(a,v));out=lambda p:1-(1-cl(p))**4
def back(p):p=cl(p);return 1+2.7*(p-1)**3+1.7*(p-1)**2 if p>0 else 0
def line(F,t,s,x,y,sz,a,b=99,c=BONE,al='l',st='Bold'):   # words rise in, then lift away
    ws=[word(q,sz,c,st) for q in s.split(' ')];sp=sz*.2;tot=sum(w for _,w in ws)+sp*(len(ws)-1);u=x-(tot/2 if al=='c' else tot if al=='r' else 0)
    for i,(im,w) in enumerate(ws):
        p=out((t-a-i*.06)/.45);e=out((t-b-i*.03)/.35)
        if p>0 and e<1:blit(F,im,u,y+(1-p)*sz*1.15-e*sz*1.2,1,(y,y+sz*1.27))
        u+=w+sp
DIG={'0':'757','1':'262','2':'717'}
D35=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111']
class Art:
    def __init__(s,bg=BG,w=W,h=H):s.a=np.empty((h,w,3),np.uint8);s.a[:]=bg;s.w,s.h=w,h
    def put(s,x,y,c):
        x,y=int(round(x)),int(round(y))
        if 0<=x<s.w and 0<=y<s.h:s.a[y,x]=c
    def rect(s,x,y,w,h,c):
        x,y=int(round(x)),int(round(y));s.a[max(0,y):max(0,y+h),max(0,x):max(0,x+w)]=c
    def num(s,n,x,y,c):
        t=str(n);x-=(len(t)*4-1)/2
        for ch in t:
            for i,b in enumerate(D35[int(ch)]):
                if b=='1':s.put(x+i%3,y+i//3,c)
            x+=4
    def ground(s,y,sx=0,seed=3):
        s.rect(0,y,s.w,s.h-y,DIRT);s.rect(0,y,s.w,1,CRUST);r=random.Random(seed)
        for _ in range(130):
            x=(r.randrange(400)-sx)%400;s.put(x,y+2+r.randrange(max(1,s.h-y)),hx('#2a180c'))
    def ore(s,x,y,on=True,rich=False,crack=0,dim=1.,flash=False):
        for j,row in enumerate(A.ORE):
            for i,k in enumerate(row):
                if k=='.':continue
                if k=='g' and not rich:k='o'
                c=A.OC[k]
                if not on:g=(c[0]*.3+c[1]*.5+c[2]*.2)*.55;c=(g*1.02,g*.98,g*.92)
                if (i,j) in A.CRACK[crack]:c=(18,10,5)
                if flash:c=A.WHITE
                s.put(x+i,y+j,tuple(int(v*dim) for v in c))
    def r(s,x,y,a=None,leg=0,k=1):                # x left, y ground line; pickaxe angle a
        def p(i,j,c):s.rect(x+i*k,y+j*k,k,k,c)
        for (i,j),c in A.R.items():p(i,j-11,c)
        for l in(2,7):
            for i in(0,1):
                for j in(1,2):p(l+i+(leg if l==2 else -leg),-j,GOLD[3])
        if a is not None:
            for (i,j),c in A.pick(a).items():p((12 if a<-60 else 9)+i,-(4 if a<-60 else 6)+j,c)
    def streaks(s,x,y,f,n=26):
        for q in(1,4,7):
            for i in range(2,n):
                if (i+f+q)%4:s.put(x-i,y-11+q,GOLD[min(3,i*4//n)])
    def coin(s,x,y,f=0,r=4):
        w=abs(math.cos(f))*r
        for j in range(-r,r+1):
            for i in range(-r,r+1):
                if (i/max(.6,w))**2+(j/r)**2<=1.05:s.put(x+i,y+j,GOLD[0] if i<-w*.4 else GOLD[1] if j<r*.4 else GOLD[3])
    def big(s):return cv2.resize(s.a,(s.w*Z,s.h*Z),interpolation=cv2.INTER_NEAREST)
def swing(d):                                     # d seconds from the strike
    if d<-.3 or d>.32:return -75
    if d<-.12:return -86
    if d<0:return -86+(d+.12)/.12*118
    if d<.14:return 32
    return 32-(d-.14)/.18*107
def burst(a,t,t0,x,y,n,seed,v=60,up=True,cols=None,floor=None):
    d=t-t0
    if not 0<=d<1.1:return
    r=random.Random(seed);cols=cols or GOLD+[HOT,A.WHITE]
    for _ in range(n):
        g=r.uniform(-3.0,-.14) if up else r.uniform(0,6.283);k=r.uniform(.3,1)*v;c=r.choice(cols);z=r.choice((1,1,2));L=r.uniform(.45,1.1)
        if d<L:
            Y=y+math.sin(g)*k*d+75*d*d
            if floor:Y=min(Y,floor-z)
            a.rect(x+math.cos(g)*k*d,Y,z,z,c)
GY=74;BX,BY=82,GY-30;PICK=[(3.5,15),(4.,8),(4.5,17),(5.,3),(5.5,11),(6.,20),(6.5,6)];DRAW=[(8.,8),(9.5,20),(11.,11)]
def cell(k):return BX+((k-1)%7)*10,BY+((k-1)//7)*10
def scene(t):
    f=int(t*FPS)
    if t<3:                                       # rush in
        a=Art();sx=t*95+max(0,t-2)**2*60;a.ground(GY,sx)
        r=random.Random(8)
        for i in range(40):
            x=(i*11-sx*.55)%440-20;h=r.choice((0,0,10,20));rich=r.random()<.3
            for y in range(-2,h,10):a.ore(x,y,True,rich,0,.42)
        q=out(t/.9);x=-16+q*66+max(0,t-2.35)**3*700;a.streaks(x,GY-(f//3%2),f,12+int(q*22)+int(max(0,t-2)*30));a.r(x,GY-(f//3%2),-75,(0,1,0,-1)[f//3%4])
        F=a.big();line(F,t,'Rush in.',110,300,240,.35,2.55);return F
    if t<12:                                      # the board
        sh=0
        for q,_ in PICK+DRAW:
            if 0<=t-q<.1:sh=1 if int((t-q)*30)%2==0 else -1
        a=Art();a.ground(GY,240);on={k for q,k in PICK if t>=q};hop=0
        for q,k in DRAW:
            if q-.95<=t<q:i=int(13*(1-(1-(t-q+.95)/.95)**1.7));hop=1+random.Random(i*7+int(q*10)).randrange(21)
        rise=lambda k:0
        for k in sorted(range(1,22),key=lambda k:(max([1 for q,w in DRAW if w==k and q<=t<q+.8] or [0]),k)):
            x,y=cell(k);p=back((t-3.0-((k-1)%7)*.03-(2-(k-1)//7)*.05)/.3)
            if p<=0:continue
            y-=(1-p)*50;hot=any(w==k and 0<=t-q<.07 for q,w in PICK+DRAW);up=0
            for q,w in DRAW:
                if w==k and q<=t<q+.85:up=5*math.sin(cl((t-q)/.85)*math.pi)
            a.ore(x+sh,y-up,k in on,False,0,1.,hot or hop==k)
            a.num(k,x+4.5+sh,y+2-up,INK if (k in on and not hot) or hop==k else hx('#c9c4ba') if k not in on else INK)
        nx=min(PICK,key=lambda q:abs(q[0]-t))[0] if t<7 else 0;x=60-(1-out((t-3)/.4))*80
        if t<7:a.r(x,GY,swing(t-nx),0)
        else:
            j=max([5*math.sin(cl((t-q)/.45)*math.pi) for q,_ in DRAW]);a.r(60,GY-j,-75,0)
        for q,k in PICK:
            x,y=cell(k);burst(a,t,q,x+4,y+4,16,k,55,True,None,GY)
        for q,k in DRAW:
            x,y=cell(k);burst(a,t,q,x+4,y+2,46 if q<11 else 110,k+50,95 if q<11 else 130,True,GOLD+[HOT,A.WHITE,A.OC['g']],GY)
        F=a.big();line(F,t,'Pick 7 blocks.',110,90,170,3.1,6.9)
        for n,(q,k) in enumerate(DRAW):
            e=DRAW[n+1][0]-.1 if n<2 else 11.75;line(F,t,('1 hit.','2 in a row.','3 in a row!')[n],110,90,170 if n<2 else 200,q,e,GOLD[1] if n==2 else BONE)
        if t>=7:line(F,t,'Sat Rush draws the winner, live.',116,330,52,7.05,10.85,GOLD[2],'l','SemiBold')
        return F
    if t<15:                                      # prizes, on orange
        F=np.empty((1080,1920,3),np.uint8);F[:]=HOT;line(F,t,'Win real RUSH.',110,90,200,12.05,14.8,INK)
        for i,(n,v,o) in enumerate((('3 in a row','$1','1 in 27'),('4 in a row','$3','1 in 81'),('5 in a row','$10','1 in 243'))):
            p=out((t-12.5-i*.5)/.35);e=out((t-14.75-i*.04)/.3)
            if p<=0:continue
            w=int((900+i*400)*p);y=410+i*200+int(e*900);cv2.rectangle(F,(110,y),(110+w,min(1079,y+172)),INK,-1) if y<1079 else None
            if p>.5 and y<1000:blit(F,word(n,76,BONE)[0],160,y+38,(p-.5)*2);im,ww=word(v,130,GOLD[1]);blit(F,im,110+w-ww-46,y+2,(p-.5)*2);
            if p>.5 and y<1000:blit(F,word(o,40,(190,140,110),'SemiBold')[0],560,y+62,(p-.5)*2)
        return F
    if t<18:                                      # free
        a=Art();a.ground(GY,60)
        for i in range(3):
            q=15.45+i*.25;d=t-q
            if d<0:continue
            y=GY-17-(max(0,1-d/.3)**1)*70-(6*math.sin((d-.3)/.25*math.pi) if .3<d<.55 else 0)*.6;x=82+i*25;c=(HOT,GOLD[2],A.OC['g'])[i]
            a.rect(x,y,21,16,c);a.rect(x,y,21,1,A.WHITE);a.rect(x,y+15,21,1,tuple(v*6//10 for v in c))
            for yy in(3,7,11):a.put(x,y+yy,BG);a.put(x+20,y+yy,BG)
            for (m,n),_ in A.R.items():a.put(x+5+m,y+4+n,INK)
        j=3*abs(math.sin((t-15)*2*math.pi));a.r(56,GY-j,-75,0)
        F=a.big();line(F,t,'Free to enter.',110,90,190,15.05,17.8);line(F,t,'Nothing to stake. Three tickets a day.',116,320,62,15.6,17.8,GOLD[2],'l','SemiBold');return F
    if t<21:                                      # token pot
        a=Art();a.ground(GY,130)
        for i in range(26):
            q=18.3+i*.085;d=(t-q)/.75
            if 0<=d<1:a.coin(27+(i*17)%30,-5+d*d*25,t*9+i,3)
        fr=A.frame(100+int((t*8)%8));p=np.asarray(fr);b=1 if int((t-18.9)*8)%2==0 and t>18.9 else 0
        m=~((p[...,0]==255)&(p[...,1]==0)&(p[...,2]==255));y0,x0=GY-57-b,8;s=a.a[y0:y0+64,x0:x0+64][:min(64,90-y0)];mm=m[:s.shape[0]];s[mm]=p[:s.shape[0]][mm]
        F=a.big();line(F,t,'Token rounds next.',850,250,112,18.05,20.8);line(F,t,'Coin trading fees fill the pot.',854,400,54,18.5,20.8,GOLD[2],'l','SemiBold');line(F,t,'You never need the coin to play.',854,476,54,19,20.8,hx('#a3a39c'),'l','SemiBold');return F
    a=Art();F=a.big();fr=min(124,52+int((t-21)*25)) # the logo mines itself
    p=np.asarray(A.frame(fr)).copy();m=(p[...,0]==255)&(p[...,1]==0)&(p[...,2]==255);p[m]=BG;s=10;q=cv2.resize(p,(640,640),interpolation=cv2.INTER_NEAREST);F[20:660,640:1280]=q
    line(F,t,'Rushware',960,640,210,22.45,99,BONE,'c');line(F,t,'rushware.xyz',960,880,64,22.9,99,HOT,'c','SemiBold');im,w=word('Free prize draws for over-18s. Not affiliated with Sat Rush.',30,(150,146,138),'SemiBold');blit(F,im,960-w/2,1000,cl((t-23.3)/.4));return F
def frame(t):
    F=scene(t)
    for c in(3.,12.,15.,18.,21.):                 # one-frame flashes on the cuts
        if 0<=t-c<.06:F=np.full_like(F,255 if c==12. else 0);F[:]=A.WHITE if c in(3.,12.) else HOT if c==15. else BG
    return F
def png(a,p):Image.fromarray(a).save(p)
def graphics():
    G='../../brand/'
    def fin(a,n):Image.fromarray(cv2.resize(a,(1600,900),interpolation=cv2.INTER_AREA)).save(G+n)
    def tag(F,c=GOLD[2]):line(F,9,'rushware.xyz',110,930,58,0,99,c,'l','SemiBold')
    a=Art();a.ground(GY,40);r=random.Random(5)
    for row in range(8):
        for col in range(8):
            x=108+(0,-10,10,0,20,10,30,20)[row]+col*10
            if x<W:a.ore(x,GY-10-row*10,True,r.random()<.35,r.choice((0,0,0,1)),max(.35,1-(x-100)/90-row*.03))
    a.r(84,GY,30);a.r(54,GY,-75);a.streaks(20,GY,1,18);a.r(20,GY,-75,1)
    for i in range(3):burst(a,.12+i*.13,0,102,GY-8,40,i+2,80,True,None,GY)
    F=a.big();line(F,9,'Free tickets',110,80,170,0);line(F,9,'are open.',110,250,170,0);tag(F);fin(F,'post-1-open.png')
    F=scene(14.4).copy();line(F,9,'Free to enter',1812,470,52,0,99,INK,'r','SemiBold');line(F,9,'rushware.xyz',1812,540,52,0,99,INK,'r','SemiBold');fin(F,'post-2-prizes.png')
    F=scene(6.9).copy();b=Art();F[60:330]=BG;line(F,9,'21 blocks. Pick 7.',110,90,170,0);tag(F);fin(F,'post-3-board.png')
    F=scene(20.3).copy();tag(F);fin(F,'post-4-token-rounds.png')
    a=Art(BG,54,54)                              # coin image
    for y in range(54):
        for x in range(54):
            d=math.hypot(x-26.5,y-26.5);a.a[y,x]=HOT if d>=26.6 else (GOLD[1] if (x+y)<46 else hx('#b03f00')) if d>=24.4 else hx('#170d07')
    a.r(7,38,-75,0,2);im=cv2.resize(a.a,(1080,1080),interpolation=cv2.INTER_NEAREST);Image.fromarray(im).resize((1000,1000),Image.LANCZOS).save(G+'coin.png')
if __name__=='__main__':
    m=sys.argv[1]
    if m=='stills':
        T=(1.4,2.6,4.05,6.75,8.15,9.2,11.25,14.3,16.6,19.8,21.95,24.5);S=Image.new('RGB',(3*650,4*370))
        for i,t in enumerate(T):S.paste(Image.fromarray(frame(t)).resize((640,360),Image.BOX),((i%3)*650,(i//3)*370))
        S.save('/home/claude/ls.png')
    elif m=='graphics':graphics()
    else:
        a,b,n=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 18 -preset veryfast -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 {n}.tmp.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(a,b):p.stdin.write(frame(i/FPS).tobytes())
        p.stdin.close();assert p.wait()==0;os.rename(n+'.tmp.mp4',n+'.mp4')
