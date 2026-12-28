# Short clips and extra post graphics, using the launch.py world.
# python3 more.py stills | graphics | film NAME
from launch import *
import launch as LA
from ware import cells as WC,C as WS
OG=A.OC['g'];GREY=(163,163,156);LINK='rushware.xyz'
def S(F,s,x,y,sz,c=GREY,al='l',a=-9,b=99,t=9,st='SemiBold'):line(F,t,' '.join(s.split()),x,y,sz,a,b,c,al,st)
def flash(F,t,cuts):
    for c in cuts:
        if 0<=t-c<.06:F[:]=A.WHITE
    return F
def board(a,x0,y0,on,t=9,t0=-9,hot=(),lift={},sh=0):
    for k in sorted(range(1,22),key=lambda k:(lift.get(k,0),k)):
        i,j=(k-1)%7,(k-1)//7;p=back((t-t0-i*.03-(2-j)*.05)/.3)
        if p<=0:continue
        x,y=x0+i*10+sh,y0+j*10-(1-p)*60-lift.get(k,0);h=k in hot
        a.ore(x,y,k in on,False,0,1.,h);a.num(k,x+4.5,y+2,INK if k in on or h else hx('#c9c4ba'))
def ticket(a,x,y,c,w=21):
    a.rect(x,y,w,16,c);a.rect(x,y,w,1,A.WHITE);a.rect(x,y+15,w,1,tuple(v*6//10 for v in c))
    for yy in(3,7,11):a.put(x,y+yy,BG);a.put(x+w-1,y+yy,BG)
    for (m,n),_ in A.R.items():a.put(x+(w-11)//2+m,y+4+n,INK)

# 1. What's your 7?  (10 s)
SETS=[(0,(3,5,9,11,14,16,20)),(2.,range(1,8)),(3.5,(1,7,9,11,13,17,19)),(5.,(2,6,10,12,15,18,21))]
def your7(t):
    a=Art();a.ground(GY,60);n=max(i for i,(q,_) in enumerate(SETS) if t>=q);q,on=SETS[n];d=t-q;old=SETS[n-1][1] if n else ()
    on=set(on);show={k for k in on if d>=((k-1)%7)*.035+(.55 if n==0 else 0)}|{k for k in old if d<((k-1)%7)*.035}
    hot=[k for k in on if 0<=d-((k-1)%7)*.035-(.55 if n==0 else 0)<.07]
    if 5<=t<5.7:show={1+random.Random(int(t*15)*31+i).randrange(21) for i in range(7)};hot=()
    if 8.4<t<10:
        show=set(on)
    board(a,82,GY-30,show,t,0,hot)
    j=max([7*math.sin(cl((t-s)/.45)*math.pi) for s in(2,3.5,5,6.6,8.4)]);a.r(62,GY-j,-75,0)
    for s in(2.,3.5,5.7):burst(a,t,s,117,GY-28,34,int(s*9),85,True,GOLD+[HOT,A.WHITE],GY)
    F=a.big();line(F,t,"What's",110,90,200,.15,1.8);line(F,t,'your 7?',110,290,200,.25,1.8)
    line(F,t,'The top row?',110,110,140,2.,3.3);line(F,t,'A giant W?',110,110,150,3.5,4.8);line(F,t,'Pure chaos?',110,110,150,5.,6.4)
    line(F,t,'Every 7 has',110,100,140,6.6,8.2);line(F,t,'the same odds.',110,250,140,6.7,8.2,GOLD[1])
    line(F,t,'Drop yours',110,90,170,8.4);line(F,t,'below.',110,260,170,8.5);S(F,LINK+' · 18+',110,960,50,GOLD[2],a=8.7,t=t)
    return F

# 2. One ticket, five live rounds  (12 s)
JUMP=[2.2,3.4,4.6,5.8,7.2];SX=lambda i:62+i*19;SY=lambda i:66-i*10
def step(a,i,x=0,y=0,lit=False):
    for m in range(2):
        for h in range(SY(i),GY,10) if not(x or y) else (SY(i),):
            a.ore(SX(i)+m*9+x,h+y,lit,lit and h==SY(i) and m==1,0,1. if h==SY(i) else .55)
def streak(t):
    a=Art();a.ground(GY,20);miss=JUMP[4]
    for i in range(5):
        if i==4 and t>=miss:
            r=random.Random(4)
            for m in range(18):
                d=t-miss;vx,vy=r.uniform(-22,26),r.uniform(-34,4);x=SX(4)+(m%6)*3+vx*d;y=min(SY(4)+(m//6)*3+vy*d+95*d*d,GY-3);a.rect(x,y,3,3,(74,70,64) if m%2 else (52,49,45))
            for h in range(SY(4)+10,GY,10):
                for m in range(2):a.ore(SX(4)+m*9,h,False,False,2,.7)
            continue
        step(a,i,0,0,t>=JUMP[i])
    x,y,leg,k=26+out((t-.1)/.8)*14-20*(1-cl(t/.3)),GY,0,None
    for i,q in enumerate(JUMP):
        X,Y=SX(i)+4,SY(i);p=(t-q+.42)/.42
        if p<=0:break
        px,py=(40,GY) if i==0 else (SX(i-1)+4,SY(i-1))
        if i<4:
            p=cl(p);x=px+(X-px)*p;y=py+(Y-py)*p-14*math.sin(p*math.pi)
        else:
            if p<1:x=px+(X-px)*p;y=py+(Y-py)*p-10*math.sin(p*math.pi)
            else:
                g=cl((t-q)/.5);x=X+(px-X)*g;y=Y+(py-Y)*g-8*math.sin(g*math.pi)
                if g>=1 and t<q+1.1:x+=int(t*20)%2
    if t<1 :leg=(0,1,0,-1)[int(t*12)%4]
    for i,q in enumerate(JUMP[:4]):burst(a,t,q,SX(i)+9,SY(i),18+i*14,i+3,60+i*14,True,GOLD+[HOT,A.WHITE,OG],GY)
    a.r(x,y,-75,leg)
    if t>9.4:
        for i in range(12):
            d=(t-9.4-i*.12)/1.1
            if 0<=d<1:a.coin(SX(3)+4+(i*13)%22-6,-4+d*30,t*9+i,2)
    F=a.big();line(F,t,'One ticket.',110,90,150,.2,1.6);line(F,t,'Five live rounds.',110,240,96,.4,1.6,GOLD[2])
    for i,(s,u) in enumerate((('1 hit.','Keep going.'),('2 in a row.','One more for a prize.'),('3 in a row.','$1 won.'),('4 in a row.','$3 won.'))):
        e=JUMP[i+1]-.45;c=GOLD[1] if i>1 else BONE;line(F,t,s,110,90,140,JUMP[i],e,c);line(F,t,u,114,250,64,JUMP[i]+.1,e,GOLD[2],'l','SemiBold')
    line(F,t,'Miss.',110,90,190,miss+.05,8.95);line(F,t,'The ticket ends here.',114,320,56,miss+.4,8.95,GREY,'l','SemiBold')
    line(F,t,'You keep $3.',110,90,140,9.15,99,GOLD[1]);line(F,t,'4 in a row is a 1 in 81 shot.',114,250,50,9.4,99,GREY,'l','SemiBold')
    line(F,t,'Free to play.',114,330,50,9.8,99,BONE,'l','SemiBold');S(F,LINK+' · 18+',110,960,50,GOLD[2],a=10,t=t)
    return F

# 3. Tall how-it-works  (13 s)
TP=[(1.1,3),(1.4,5),(1.7,9),(2.,11),(2.3,14),(2.6,16),(2.9,20)];TD=[(5.,9),(6.4,20),(7.8,11)];TG=132
def tall(t):
    if t<8.8:
        a=Art(BG,90,160);a.ground(TG,90);on={k for q,k in TP if t>=q};hot=[k for q,k in TP+TD if 0<=t-q<.07];lift={}
        for q,k in TD:
            if q-.85<=t<q:i=int(12*(1-(1-(t-q+.85)/.85)**1.7));hot=[1+random.Random(i*7+int(q*10)).randrange(21)]
            if q<=t<q+.8:lift[k]=6*math.sin((t-q)/.8*math.pi)
        board(a,10,TG-30,on,t,.1,hot,lift)
        j=max([6*math.sin(cl((t-q)/.4)*math.pi) for q,_ in TP+TD]);bx=min(66,8+max(0,t-.6)*26) if t<3.4 else 66;a.r(bx if t<3.4 else 38,TG-30-j if t>=.5 else TG-30-(1-t/.5)*60,-75,(0,1,0,-1)[int(t*12)%4] if .6<t<2.8 else 0)
        for n,(q,k) in enumerate(TD):burst(a,t,q,14+((k-1)%7)*10,TG-28+((k-1)//7)*10,44+n*30,k,100,True,GOLD+[HOT,A.WHITE,OG],TG)
        for q,k in TP:burst(a,t,q,14+((k-1)%7)*10,TG-26+((k-1)//7)*10,14,k,55,True,None,TG)
        F=a.big();line(F,t,'Pick 7.',540,300,250,.2,3.6,BONE,'c');line(F,t,'21 blocks. Any 7 you like.',540,620,62,.5,3.6,GOLD[2],'c','SemiBold')
        line(F,t,'Then watch',540,300,170,3.9,4.95,BONE,'c');line(F,t,'live rounds.',540,480,170,4,4.95,BONE,'c')
        for n,(q,k) in enumerate(TD):line(F,t,('1 hit.','2 in a row.','3 in a row!')[n],540,340,180,q,TD[n+1][0]-.15 if n<2 else 8.6,GOLD[1] if n==2 else BONE,'c')
        if t>4.9:line(F,t,'Sat Rush draws every winner.',540,610,58,5.05,8.6,GOLD[2],'c','SemiBold')
        return F
    if t<11.2:
        F=np.empty((1920,1080,3),np.uint8);F[:]=HOT;line(F,t,'Win RUSH.',540,240,200,8.85,11,INK,'c')
        for i,(n,v,o) in enumerate((('3 in a row','$1','1 in 27'),('4 in a row','$3','1 in 81'),('5 in a row','$10','1 in 243'))):
            p=out((t-9.1-i*.3)/.35)
            if p<=0:continue
            y=620+i*290;w=int(920*p);cv2.rectangle(F,(80,y),(80+w,y+250),INK,-1);q=cl(p*2-1);blit(F,word(n,76,BONE)[0],130,y+44,q);blit(F,word(o,48,(190,140,110),'SemiBold')[0],132,y+148,q);im,ww=word(v,170,GOLD[1]);blit(F,im,960-ww,y+20,q)
        S(F,'$50 pot. Up to $10 paid a day.',540,1530,52,INK,'c',a=10.1,b=11,t=t);return F
    a=Art(BG,90,160);F=a.big();p=np.asarray(A.frame(min(124,52+int((t-11.2)*50)))).copy();m=(p[...,0]==255)&(p[...,1]==0)&(p[...,2]==255);p[m]=BG;F[330:1098,156:924]=cv2.resize(p,(768,768),interpolation=cv2.INTER_NEAREST)
    line(F,t,'Play free.',540,1110,200,11.9,99,BONE,'c');line(F,t,LINK,540,1370,84,12.1,99,HOT,'c','SemiBold');S(F,'18+ · Not affiliated with Sat Rush.',540,1560,38,GREY,'c',a=12.3,t=t);return F

# 4. $WARE is live  (7 s)
CA='J3hQnasGbtV7fgRSfEQDizU6aaWpbV5dnjJgKfHDRKsU'
def warecell(a,x,y,j,g,al=1.):
    b=[(255,150,40),(255,128,28),(255,106,19),(240,92,14),(226,80,10),(212,70,8),(198,62,6)][j]
    a.rect(x,y,WS,WS,b);a.rect(x,y,WS-1,1,tuple(min(255,int(v*1.12+38)) for v in b));a.rect(x,y+WS-1,WS,1,tuple(int(v*.62) for v in b));a.rect(x+WS-1,y,1,WS,tuple(int(v*.68) for v in b))
    if g:
        for p,q in((2,1),(1,2),(2,2),(3,2),(2,3)):a.put(x+p,y+q,OG)
def ware(t):
    a=Art();gy=80;a.ground(gy,70);sh=0;land=[1.0+n*.32 for n in range(5)]
    for q in land:
        if 0<=t-q<.1:sh=1 if int((t-q)*30)%2==0 else -1
    r=random.Random(12)
    for x,y,n,i,j in WC:
        g=r.random()<.18;q=land[n]-(6-j)*.02;d=(t-(q-.3))/.3
        if d<=0:continue
        yy=y-(1-min(1,d)**2)*85;shine=0<=t-3.2-(x/160)*.6<.09
        warecell(a,x,yy+sh,j,g)
        if shine:a.rect(x,yy,WS,WS,A.WHITE)
    for n,q in enumerate(land):burst(a,t,q,8+n*30+12,50,26,n+2,75,True,GOLD+[HOT,A.WHITE],gy)
    x=-18+t*62 if t<4 else 200
    f=int(t*30);
    if t<3.2:a.streaks(x,gy,f//2,20);a.r(x,gy-(f//3%2),-75,(0,1,0,-1)[f//3%4])
    if t>4.2:
        d=cl((t-4.2)/.45);a.r(131,15-(1-d)*30 if d<1 else 15-3*abs(math.sin((t-4.65)*2*math.pi)),None)
    F=a.big();line(F,t,'is live.',104,640,200,3.2);line(F,t,'The Rushware coin.',1816,700,54,3.6,99,GOLD[1],'r','SemiBold')
    im,w=word(CA,46,GOLD[2],'SemiBold');blit(F,im,104,978,cl((t-4)/.4));im,w=word('Not needed to play. 18+',38,(185,170,160),'SemiBold');blit(F,im,1816-w,984,cl((t-4.2)/.4));return F
CL=dict(your7=(your7,10),streak=(streak,12),tall=(tall,13.5),ware=(ware,7))
NAME=dict(your7='clip-1-whats-your-7',streak='clip-2-one-ticket',tall='clip-3-how-it-works-tall',ware='clip-4-ware-live')

def graphics():
    def fin(a,n):Image.fromarray(cv2.resize(a,(1600,900),interpolation=cv2.INTER_AREA)).save('../../brand/'+n)
    def foot(F,s=None):S(F,LINK,110,950,52,GOLD[2]);S(F,s or '18+',1812,954,44,(185,170,160),'r')
    # 6 prize staircase
    a=Art();a.ground(76,20)
    tops=(46,36,16)
    for i,y in enumerate(tops):
        a.rect(74+i*28,y+10,20,66-y,hx('#3a1a08'));a.rect(74+i*28,y+10,1,66-y,hx('#6b3110'));a.rect(93+i*28,y+10,1,66-y,hx('#241006'))
        for c in range(2):a.ore(74+i*28+c*10,y,True,True)
    a.r(133,16,-75);a.r(54,76,-75,1);a.streaks(54,76,1,20)
    F=a.big();line(F,9,'Stay alive.',110,90,150,0);line(F,9,'Climb higher.',110,240,150,0)
    for i,(v,u,y) in enumerate((('$1','3 in a row',46),('$3','4 in a row',36),('$10','5 in a row',16))):
        cx=(84+i*28)*12;line(F,9,v,cx,(y+11)*12+6,112,0,99,GOLD[1],'c')
        S(F,u,cx,838,40,BONE,'c')
    foot(F,'Odds: 1 in 27, 1 in 81, 1 in 243 · 18+');fin(F,'post-6-prize-steps.png')
    # 7 one miss
    a=Art();a.ground(76,60)
    for i in range(4):
        for h in range(46,76,10):a.ore(66+i*10,h,True,i==1 and h==46,0,1. if h==46 else .6)
    r=random.Random(9)
    for i in range(24):a.rect(108+r.random()*34,40+r.random()*34,r.choice((2,3,4)),r.choice((2,3,4)),r.choice(((74,70,64),(52,49,45),(38,36,33))))
    a.ore(110,48,False,False,3);a.ore(124,57,False,False,2);a.r(94,46,-75,1);a.streaks(92,46,2,24)
    F=a.big();line(F,9,'One miss',110,90,190,0);line(F,9,'and the rush is over.',110,290,104,0,99,GOLD[1]);foot(F,'Free to play. 18+');fin(F,'post-7-one-miss.png')
    # 8 who picks the winner
    F=np.empty((1080,1920,3),np.uint8);F[:]=HOT;line(F,9,"We don't pick",110,80,190,0,99,INK);line(F,9,'the winning block.',110,270,190,0,99,INK)
    cv2.rectangle(F,(110,570),(1810,840),INK,-1);line(F,9,'Sat Rush draws it, live on Solana.',170,610,76,0,99,GOLD[1]);S(F,'Your picks are locked on-chain before the first draw.',172,722,50,(225,205,190))
    S(F,LINK,110,930,54,INK);S(F,'Not affiliated with Sat Rush. 18+',1812,938,42,INK,'r');fin(F,'post-8-fair.png')
    # 9 three tickets
    a=Art();a.ground(76,10)
    for i in range(3):ticket(a,84+i*23,48-i*7+(i==1)*0,(HOT,GOLD[2],OG)[i])
    for i in range(3):a.rect(84+i*23,65-i*7,21,1,(60,34,16))
    a.r(60,76,-75,1);a.streaks(60,76,1,22);F=a.big();line(F,9,'3 free tickets.',110,90,180,0);line(F,9,'Every day.',110,280,180,0,99,GOLD[1]);foot(F,'While the $50 pot lasts · No stake · 18+');fin(F,'post-9-three-tickets.png')
    # 10 what's your 7 (giant W)
    a=Art();a.ground(GY,60);board(a,82,GY-30,{1,7,9,11,13,17,19});a.r(62,GY,-75);F=a.big();line(F,9,"What's",110,90,200,0);line(F,9,'your 7?',110,290,200,0);foot(F,'Every 7 has the same odds. 18+');fin(F,'post-10-whats-your-7.png')
    # 11 how it works
    a=Art();
    for i in range(3):a.rect(9+i*49,34,44,40,hx('#1b120b'));a.rect(9+i*49,34,44,1,HOT)
    for i in range(6):a.ore(17+(i%3)*10,42+(i//3)*10,i in(0,2,4),False)
    a.r(77,64,-75,1);a.streaks(77,64,1,16);a.coin(124,53,0,7);a.coin(136,55,0,5)
    F=a.big();line(F,9,'How to rush.',110,90,190,0)
    for i,(s,u) in enumerate((('Pick 7 blocks','from 21'),('Ride 5 rounds','live, about a minute each'),('Win RUSH','from 3 in a row'))):S(F,s,132+i*588,762,52,BONE);S(F,u,132+i*588,826,36,GREY)
    foot(F,'Free to enter. 18+');fin(F,'post-11-how-to-rush.png')

def sound(n,D):
    src=open('sound.py').read().split('roots=')[0].replace('D=25','D=%d'%math.ceil(D));g={};exec(src,g);add,kick,clink,nz,sq,tri,slide,N=[g[k] for k in('add','kick','clink','nz','sq','tri','slide','N')]
    end=D-1.2
    for b in range(int(end*2)):
        t=b*.5;ro=(45,45,41,43)[int(t//2)%4]
        if t<.5:continue
        add(t,kick(),.55);b%2 and add(t,nz(.16,26),.14);add(t+.25,nz(.05,90),.08,.3)
        for q,o in((0,0),(.25,12)):add(t+q,tri(N(ro-12+o),.24,5),.32)
        for i in range(4):add(t+i*.125,sq(N(ro+24+(0,3 if ro==45 else 4,7,12)[(i+b)%4]),.11,.25,16),.042,(-.5,.5)[i%2])
    def win(q,k=0):
        for i,m in enumerate(((72,76,79),(74,77,81),(76,79,84),(76,79,84,88,91))[k]):add(q+i*.07,sq(N(m),.34,.25,7),.12)
        add(q,clink(),.3);add(q,nz(.4,9,False),.2)
    def roll(q,L):
        for i in range(12):add(q-L+(1-(1-i/12)**.588)*L,sq(520+i*45,.035,.5,30),.07)
    if n=='your7':
        for i in range(7):add(.55+i*.035,clink(),.14)
        win(2,0);win(3.5,1);[add(5+i*.066,sq(500+(i*7%5)*90,.04,.5,30),.07) for i in range(10)];win(5.7,2);win(6.7,0);win(8.45,3)
    if n=='streak':
        for i,q in enumerate(JUMP[:4]):add(q-.42,slide(260+i*60,620+i*110,.3,.3),.08);win(q,i)
        add(6.78,slide(500,1060,.3,.3),.08);add(7.2,nz(.8,5,False),.5);add(7.25,slide(700,110,.6,.4),.13)
        win(9.15,3);[add(9.8+i*.12,sq(N(88 if i%2 else 83),.12,.25,16),.045) for i in range(12)]
    if n=='tall':
        for i,(q,_) in enumerate(TP):add(q,clink(),.36);add(q,sq(N(69+(0,3,5,7,10,12,15)[i]),.16,.25,14),.12)
        for i,(q,_) in enumerate(TD):roll(q,.85);win(q,(0,1,3)[i])
        for i in range(3):add(9.1+i*.3,sq(N((76,79,84)[i]),.4,.5,6),.12);add(9.1+i*.3,kick(),.5)
        win(11.9,3)
    if n=='ware':
        for i in range(5):add(1+i*.32,kick(),.8);add(1+i*.32,clink(),.3);add(1+i*.32,sq(N((69,72,76,79,84)[i]),.25,.25,8),.13)
        add(3.2,slide(700,2400,.6,.25),.05);win(3.3,3);add(4.65,clink(),.4)
    for m in(57,64,69,72,76):add(end,sq(N(m),1.15,.5 if m<65 else .25,2.4),.07,(m%3-1)*.4)
    add(end,kick(),.8);x=np.stack([g['L'],g['R']],1)[:int(D*48000)];e=x.copy();d=12000;e[d:]+=x[:-d][:,::-1]*.14;x=np.tanh(e*1.15);x*=np.minimum(1,(D-np.arange(len(x))/48000)/.4)[:,None]
    import wave;w=wave.open(n+'.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(48000);w.writeframes((x/np.abs(x).max()*.89*32767).astype('<i2').tobytes());w.close()
if __name__=='__main__':
    m=sys.argv[1]
    if m=='stills':
        for n,T in dict(your7=(.9,2.8,4.4,5.3,7.6,9.6),streak=(1.2,3.,5.2,6.4,7.45,10.8),ware=(1.5,2.4,3.6,5.,5.6,6.5),tall=(2.2,4.6,6.6,8.2,10.7,13.3)).items():
            h,w=(640,360) if n=='tall' else (360,640);c=6 if n=='tall' else 3;im=Image.new('RGB',(c*(w+8),(6//c)*(h+8)))
            for i,t in enumerate(T):im.paste(Image.fromarray(CL[n][0](t)).resize((w,h),Image.LANCZOS),((i%c)*(w+8),(i//c)*(h+8)))
            im.save(f'/home/claude/m-{n}.png')
    elif m=='graphics':graphics()
    else:
        n=sys.argv[2];fn,D=CL[n];sound(n,D);h,w=fn(1).shape[:2]
        p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s {w}x{h} -r 30 -i - -i {n}.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 18 -preset veryfast -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart {n}.tmp.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(int(D*30)):p.stdin.write(fn(i/30).tobytes())
        p.stdin.close();assert p.wait()==0;os.rename(n+'.tmp.mp4','../'+NAME[n]+'.mp4');os.remove(n+'.wav')
