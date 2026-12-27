import base64,subprocess,io,sys
from playwright.sync_api import sync_playwright as P
from PIL import Image
with P() as p:
    g=p.chromium.launch().new_page(viewport={'width':960,'height':600});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('file://'+__import__('os').path.abspath('loops.html')+'');g.evaluate("loop('draw',0)");g.wait_for_timeout(400)
    f=lambda n,t:base64.b64decode(g.evaluate(f"(loop('{n}',{t}),C.toDataURL('image/jpeg',.93))").split(',')[1])
    N=g.evaluate("Object.entries(LOOPS).map(([k,v])=>[k,v[0]])")
    if len(sys.argv)<2:
        S=Image.new('RGB',(4*484,6*304))
        for j,(n,d) in enumerate(N):
            for i,q in enumerate((.1,.42,.62,.86)):S.paste(Image.open(io.BytesIO(f(n,d*q))).resize((480,300)),(i*484,j*304))
        S.save('lp.png');print(er)
    else:
        for n,d in N:
            open(f'../public/loop-{n}.jpg','wb').write(f(n,d*.62))
            q=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -framerate 30 -c:v mjpeg -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 23 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart ../public/loop-{n}.mp4'.split(),stdin=subprocess.PIPE)
            for i in range(d*30):q.stdin.write(f(n,i/30))
            q.stdin.close();assert q.wait()==0
        print(er)
