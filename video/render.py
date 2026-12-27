import sys,base64,subprocess,os
from playwright.sync_api import sync_playwright as P
n,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
f=subprocess.Popen(f'ffmpeg -y -v error -f image2pipe -framerate 30 -c:v mjpeg -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset veryfast -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 tmp{n}.mp4'.split(),stdin=subprocess.PIPE)
with P() as p:
    g=p.chromium.launch().new_page(viewport={'width':1920,'height':1080});g.on('pageerror',lambda e:print(e));g.goto('file://'+os.path.abspath('film.html'));g.evaluate('frame(26)');g.wait_for_timeout(400)
    for i in range(a,b):f.stdin.write(base64.b64decode(g.evaluate(f"(frame({i}/30),C.toDataURL('image/jpeg',.92))").split(',')[1]))
f.stdin.close();assert f.wait()==0;os.rename(f'tmp{n}.mp4',f's{n}.mp4')
