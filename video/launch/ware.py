# "$WARE is live" graphic: the ticker built from ore blocks. Writes ../../brand/post-5-ware-live.png
from launch import *
L={'$':['..#..','.####','#.#..','.###.','..#.#','####.','..#..'],'W':['#...#','#...#','#...#','#.#.#','#.#.#','##.##','#...#'],'A':['.###.','#...#','#...#','#####','#...#','#...#','#...#'],'R':['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],'E':['#####','#....','#....','####.','#....','#....','#####']}
a=Art();GY2=78;a.ground(GY2,70);r=random.Random(12);C=5;X0,Y0=8,15
glow=np.zeros((90,160),np.float32);cells=[]
for n,ch in enumerate('$WARE'):
    for j,row in enumerate(L[ch]):
        for i,v in enumerate(row):
            if v=='#' and not(ch=='E' and (i,j) in((4,0),)):cells.append((X0+n*6*C-0+i*C,Y0+j*C,n,i,j))
for x,y,*_ in cells:glow[y:y+C,x:x+C]=1
g=cv2.GaussianBlur(glow,(0,0),9)[...,None]*.5;a.a[:]=np.clip(a.a*(1-g)+np.array(HOT)*g*.75,0,255).astype(np.uint8);a.rect(0,GY2,160,1,CRUST)
for x,y,n,i,j in cells:
    top=GOLD[1];base=[(255,150,40),(255,128,28),(255,106,19),(240,92,14),(226,80,10),(212,70,8),(198,62,6)][j]
    a.rect(x,y,C,C,base);a.rect(x,y,C-1,1,tuple(min(255,int(v*1.12+38)) for v in base));a.rect(x,y,1,C-1,tuple(min(255,int(v*1.08+22)) for v in base));a.rect(x,y+C-1,C,1,tuple(int(v*.62) for v in base));a.rect(x+C-1,y,1,C,tuple(int(v*.68) for v in base))
    if r.random()<.3:
        for p,q in((2,1),(1,2),(2,2),(3,2),(2,3)) if r.random()<.5 else ((1,1),(3,3)):a.put(x+p,y+q,A.OC['g'])
ex,ey=X0+4*6*C+4*C,Y0                                   # the corner being knocked off the E
burst(a,.2,0,ex+1,ey+3,60,9,62,True,GOLD+[HOT,A.WHITE,A.OC['g']])
for i,(dx,dy) in enumerate(((5,-5),(9,1),(3,-9))):a.rect(ex+dx,ey+dy,3-i%2,3-i%2,(HOT,GOLD[2],GOLD[1])[i])
a.r(X0+4*6*C+3,ey,None);                                 # miner on top of the E
for (i,j),c in A.pick(34).items():a.put(X0+4*6*C+3+10+i,ey-6+j,c)
a.r(134,GY2,-75);a.r(112,GY2,-75,1);a.streaks(112,GY2,1,20)
F=a.big();line(F,9,'is live.',104,650,210,0)
line(F,9,'Fees fill the prize pot.',1816,632,54,0,99,GOLD[1],'r','SemiBold')
line(F,9,'rushware.xyz',104,960,54,0,99,GOLD[2],'l','SemiBold');line(F,9,'You never need the coin to play. 18+',1816,966,40,0,99,(185,170,160),'r','SemiBold')
Image.fromarray(cv2.resize(F,(1600,900),interpolation=cv2.INTER_AREA)).save('../../brand/post-5-ware-live.png')
