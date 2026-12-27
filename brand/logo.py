import json
W,H=26,25
g=[[None]*W for _ in range(H)]
def lerp(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
hx=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5)); th=lambda c:'#%02x%02x%02x'%c
def ramp(t,stops):
    for (a,ca),(b,cb) in zip(stops,stops[1:]):
        if t<=b: return th(lerp(hx(ca),hx(cb),(t-a)/(b-a)))
    return stops[-1][1]
BODY=[(0,'#ffb03a'),(.45,'#ff8a1c'),(.8,'#ff6410'),(1,'#e8480c')]
def shape(x0,y0,x1,y1,steps):   # stepped-corner rect test
    def f(x,y):
        if not(x0<=x<=x1 and y0<=y<=y1): return False
        dx=min(x-x0,x1-x); dy=min(y-y0,y1-y)
        return dy>=len(steps) or dx>=steps[dy]
    return f
body=shape(1,1,24,21,[4,2,1,1]); scr=shape(4,4,21,16,[2,1])
for y in range(H):
    for x in range(W):
        if body(x,y):
            c=ramp((y-1)/20,BODY)
            if not body(x,y-1): c='#ffe0a0'                     # lit top edge
            elif not body(x-1,y): c='#ffc766' if y<15 else '#ff9440'
            elif not body(x,y+1) or not body(x+1,y): c='#c23a08' # shaded edge
            g[y][x]=c
        if scr(x,y): g[y][x]='#120a05' if y%2 else '#1b0f07'
for x in range(4,22):                                             # bezel depth
    for y in range(4,17):
        if scr(x,y) and not scr(x,y-1): g[y][x]='#050302'
for x in range(8,18): g[22][x]='#8f2606'
for x in range(6,20): g[23][x]='#ff6410' if x<14 else '#d9440b'
for x in range(6,20): g[24][x]='#a32d06'
R=["########.","#########","###...###","###...###","#########","########.","###.###..","###..###.","###...###"]
ox,oy=8,6
for j,row in enumerate(R):
    s=2-j//3
    for i,ch in enumerate(row):
        if ch=='#': g[oy+j][ox+i+s]=['#fff1cf','#ffdc94','#ffc75e','#ffb53c','#ffa42c','#ff9322','#ff811a','#ff6f14','#ff5d10'][j]
for y,x0,x1,c in [(7,6,8,'#a8480c'),(10,5,8,'#d95f10'),(13,5,6,'#a8480c')]:  # speed streaks
    for x in range(x0,x1): g[y][x]=c
for k,c in enumerate(['#19c9b8','#ffe23d','#ff2f3d']):            # three win lights
    for x in (14+k*3,15+k*3): g[18][x]=c; g[19][x]=c
for x in (5,7,9): g[18][x]=g[19][x]='#3a1303'
cells=[(x,y,g[y][x]) for y in range(H) for x in range(W) if g[y][x]]
json.dump(cells,open('logo.json','w'))
r=[]
for y in range(H):
    x=0
    while x<W:
        c=g[y][x]; n=1
        while c and x+n<W and g[y][x+n]==c:n+=1
        if c:r.append(f'<path fill="{c}" d="M{x} {y}h{n}v1h-{n}z"/>')
        x+=n
mark=''.join(r)
open('mark.txt','w').write(f'<svg viewBox="0 0 26 26" shape-rendering="crispEdges" aria-hidden="true">{mark}</svg>')
open('rushware-logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 26" shape-rendering="crispEdges">{mark}</svg>')
