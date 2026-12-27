# X banners, 5:2, saved at 2500 x 1000 (the middle 1250 x 500 of a 1500 x 500 layout, at 2x). The bottom-left corner stays quiet because the profile picture sits there.
# X can crop to about 2.5:1, so text and logos stay between x = 170 and x = 1330.
import random,math,re,os
from PIL import Image
from playwright.sync_api import sync_playwright as P
import animate as A
random.seed(11)
# --- pixel scene: a shift of little R miners at the ore face (300 x 100, drawn 5x) ---
W,H=300,100;im=Image.new('RGB',(W,H),(9,7,6));p=im.load()
def put(x,y,c):
    if 0<=x<W and 0<=y<H:p[x,y]=c
FL=74
def ore(x,y,crack=0,dim=1):
    rich=random.random()<.38
    for j,r in enumerate(A.ORE):
        for i,k in enumerate(r):
            if k!='.':
                if k=='g' and not rich:k='o'
                c=(0x12,10,5) if (i,j) in A.CRACK[crack] else A.OC[k];put(x+i,y+j,tuple(int(v*dim) for v in c))
face=lambda row:212+[0,-10,10,0,20,10,30][row]
for row in range(8):
    for col in range(12):
        x=face(min(row,6))+col*10;y=FL-10-row*10
        if x<W:
            d=(x-200)/100;ore(x,y,0 if col else random.choice((0,1,2)),max(.32,1-max(0,d)*.55-(row*.03)))
for x in range(W):
    for y in range(FL,H):
        n=random.random();put(x,y,(38,20,10) if y==FL else (24,14,8) if n<.12 else (17,10,7))
def miner(x,y,a,run=False):
    for (i,j),c in A.R.items():put(x+i,y-11+j,c)
    for l in(2,7):put(x+l,y-2,A.GOLD[3]);put(x+l+1,y-2,A.GOLD[3]);put(x+l,y-1,A.GOLD[3]);put(x+l+1,y-1,A.GOLD[3])
    for (i,j),c in A.pick(a).items():put(x+(12 if a<-60 else 9)+i,y-(4 if a<-60 else 6)+j,c)
    if run:
        for q in(1,4,7):
            for i in range(2,16):
                if (i+q)%4:put(x-i,y-11+q,A.GOLD[min(3,i//4)])
miner(188,FL,30);miner(166,FL,-70);miner(134,FL,-75,True);miner(100,FL,-75,True)
for _ in range(60):
    a=random.uniform(math.pi*.7,math.pi*1.65);k=random.uniform(3,36);c=random.choice(A.GOLD+[A.HOT,A.OC['g']]);z=random.choice((1,1,2))
    for i in range(z):
        for j in range(z):put(round(207+math.cos(a)*k)+i,round(FL-9+math.sin(a)*k*.9)+j,c)
im.resize((1500,500),0).save('/tmp/mine.png')
Lg=open('../public/logo.svg').read();src=open('../video/loops.html').read()
CSS="*{margin:0;box-sizing:border-box}body{width:1500px;height:500px;overflow:hidden;position:relative;font-family:'Inter Display',Inter,sans-serif;letter-spacing:-.045em;font-weight:700}div,svg,canvas{position:absolute}"
fn=src[src.index('<script>')+8:src.index('const T2=')]
def page(b,js=''):return f'<style>{CSS}</style><body>{b}<script>{js}</script>'
board=lambda w,h:f'<canvas id="c" width="{w*2}" height="{h*2}" style="left:0;top:0;width:{w}px;height:{h}px"></canvas>'
def big(vb):return Lg.replace('<svg ',f'<svg style="{vb}" ',1)
X={
'x-banner-1-board':page(f'''{board(1500,500)}<div style="left:180px;top:70px;font-size:96px;line-height:.98;color:#0b0b0a">Pick blocks.<br>Win RUSH.</div><div style="left:490px;top:392px;font-size:34px;color:#b84300;letter-spacing:-.03em">rushware.xyz</div>''',
 fn+"x.scale(2,2);x.fillStyle=BONE;x.fillRect(0,0,1500,500);board(935,78,56,k=>({o:[2,3,6,8,11,13,19].includes(k)?1:0,y:k===11?62:[2,3,6,8,13,19].includes(k)?12:0,w:false,a:1}));for(let i=0;i<34;i++){const g=rn(i+3)*6.28,d=60+rn(i+60)*230,z=7+rn(i+90)*14;x.fillStyle=['#ff6a13','#ffc75e','#19c9b8','#ffe23d','#ff2f3d',INK][i%6];x.fillRect(1010+Math.cos(g)*d*1.15,140+Math.sin(g)*d*.55-40,z,z)}"),
'x-banner-2-mine':page('<img src="file:///tmp/mine.png" style="position:absolute;inset:0;image-rendering:pixelated"><div style="left:180px;top:62px;font-size:88px;line-height:1;color:#f2f2ed">Rush in. Dig RUSH.</div><div style="left:184px;top:172px;font-size:32px;color:#ffb347;letter-spacing:-.02em">Free tickets on Sat Rush’s live rounds</div>'),
'x-banner-3-orange':page(f'<div style="inset:0;background:#ff6a13"></div>{big("left:862px;top:14px;width:480px")}<div style="left:180px;top:78px;font-size:104px;line-height:.95;color:#1c0a00">Hit 3 in a row.<br></div><div style="left:490px;top:352px;font-size:40px;line-height:1.2;color:#1c0a00;letter-spacing:-.03em">Win RUSH. Enter free.</div>'),
'x-banner-4-grid':page('<div style="inset:0;background:#000"></div>'+''.join(f'<div style="left:{(k-1)%7*118+514}px;top:{(k-1)//7*118+76}px;width:109px;height:109px;border-radius:17px;display:grid;place-items:center;font-size:50px;background:{"#ff6a13" if k in(3,5,9,11,14,16,20) else "#161615"};color:{"#1c0a00" if k in(3,5,9,11,14,16,20) else "#4d4d48"}">{k}</div>' for k in range(1,22))+'<div style="left:180px;top:70px;font-size:56px;line-height:1.02;color:#f2f2ed">21 blocks.<br>Pick 7.<br>Win RUSH.</div>'),
}
with P() as q:
    g=q.chromium.launch().new_page(viewport={'width':1500,'height':500},device_scale_factor=2)
    for n,h in X.items():
        open('/tmp/b.html','w').write('<meta charset="utf-8">'+h.replace('const L=','var L='));er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('file:///tmp/b.html');g.wait_for_timeout(400);g.screenshot(path=f'{n}.png',clip=dict(x=125,y=0,width=1250,height=500));print(n,er[:1])
S=Image.new('RGB',(1260*2,520*2),(90,90,90));from PIL import ImageDraw
for i,n in enumerate(X):                     # preview: X's tight crop with the profile picture
    j=Image.open(n+'.png').convert('RGB').resize((1250,500));ImageDraw.Draw(j).ellipse((33,358,318,643),fill=(0,0,0));S.paste(j,((i%2)*1260,(i//2)*520))
S.save('/home/claude/ban.png')
