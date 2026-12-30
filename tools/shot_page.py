"""만든 페이지의 여러 자리를 한 장에 찍습니다.
python3 tools/shot_page.py dist/projects/이름.html 1440 900 /tmp/결과 '#decisions' '#결정id .flow'   (휴대폰은 390 800)
"""
import os,sys,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from chrome import Chrome
from urllib.parse import quote
import os
# shotpage.py page w h out sel...
page,w,h,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
from PIL import Image
with Chrome() as c:
    c.size(w,h,1,w<700); c.go('file://'+quote(os.path.abspath(page)),1.2); ims=[]
    for i,sel in enumerate(sys.argv[5:]):
        c.js(f"document.querySelector({sel!r}).scrollIntoView();scrollBy(0,-70);null"); time.sleep(5 if i==0 else 3.5)
        c.shot(out+'_t.jpg'); ims.append(Image.open(out+'_t.jpg').copy())
    s=.6 if w>700 else 1
    ims=[i.resize((int(i.width*s),int(i.height*s))) for i in ims]
    im=Image.new('RGB',(sum(i.width+8 for i in ims),ims[0].height)); x=0
    for i in ims: im.paste(i,(x,0)); x+=i.width+8
    im.save(out+'.jpg',quality=82); print(im.size, c.js('document.documentElement.scrollWidth'), c.logs[:3])
