# "$WARE launched on Rushpad" graphic. Writes ../../brand/post-12-rushpad.png
from launch import *
a=Art();G=78;a.ground(G,30);r=random.Random(21);cx=128
for _ in range(34):a.put(r.randrange(84,160),r.randrange(2,50),r.choice(((70,60,52),(110,84,58),GOLD[2])))
yy,xx=np.mgrid[0:90,0:160];g=np.exp(-(((xx-cx)/17)**2+((yy-58)/19)**2))[...,None]*.42       # glow
a.a[:]=np.clip(a.a*(1-g)+np.array(HOT)*g,0,255).astype(np.uint8)
for i in range(6):a.ore(cx-30+i*10,G-10,True,i in(1,4),0)                                      # the pad
for s in(-1,1):                                                                                # gantries
    x=cx+s*27-1;a.rect(x,24,3,G-34,hx('#5a2c10'));a.rect(x,24,1,G-34,hx('#8a4a1e'))
    for y in range(28,G-12,8):a.rect(x-1,y,5,1,hx('#8a4a1e'))
    a.rect(x,22,3,2,A.OC['g']);a.rect(min(x,x+s*-7),34,9,2,hx('#8a4a1e'))
for y in range(38,G-10):                                                                       # flame
    p=(y-38)/(G-48);w=6.5*(1-p*.35)+math.sin(y*1.7)*1.1
    for x in range(-8,9):
        q=abs(x)/w
        if q<1:a.put(cx+x,y,A.WHITE if q<.28 and p<.6 else A.OC['g'] if q<.5 else GOLD[1] if q<.72 else HOT)
for i in range(64):                                                                            # smoke rolling off the pad
    s=r.choice((-1,1));d=r.random()**.8;z=r.choice((3,4,5,6));c=r.choice(((86,58,40),(120,78,48),(58,40,30),GOLD[3]))
    a.rect(cx+s*(5+d*27)-z/2,G-10-r.random()*(9-d*4)-z*.4,z,z,c)
a.r(cx-11,38,None,0,2)
F=a.big();line(F,9,'$WARE',110,80,230,0,99,GOLD[1]);line(F,9,'launched on',110,330,130,0);line(F,9,'Rushpad.',110,470,190,0)
line(F,9,'Paired with RUSH. Creator fees mine on Sat Rush.',112,740,42,0,99,(205,192,180),'l','SemiBold')
line(F,9,'rushware.xyz',110,972,52,0,99,GOLD[2],'l','SemiBold');line(F,9,'Not needed to play. 18+',1812,976,42,0,99,(185,170,160),'r','SemiBold')
Image.fromarray(cv2.resize(F,(1600,900),interpolation=cv2.INTER_AREA)).save('../../brand/post-12-rushpad.png')
