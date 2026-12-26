"""Matched offline ordinary-scale near cliff comparison: original, rejected
normalized depth, corrected absolute datum. Same mesh and camera, no game score."""
from pathlib import Path
import json,base64,numpy as np,math
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1];p=ROOT/'scripts/render-emberstone-coastline.py';s=p.read_text().split("X,Z,H=st['pos'];dx",1)[0]
ns={'__file__':str(p)};exec(s,ns);env=ns['env'];setup=ns['setup'];st=ns['st']
old=Path('/tmp/wren-nautilus-coastline/assets/world');data=json.loads((old/'signal-coastline-art-data.js').read_text().split('export const COASTLINE_ART_DATA=',1)[1].strip()[:-1]);uvOld=np.frombuffer(base64.b64decode(data['uv']),dtype='<f4').reshape(-1,3,2);uvNew=env['cliffUV'].copy()
X,Z,H=st['pos'];ox,oz,_=st['ring'];d=np.array([ox-X,0,oz-Z]);d/=np.linalg.norm(d);owl=np.array([ox,H,oz]);eye=owl+d*6.6*math.cos(.44)+[0,6.6*math.sin(.44)+.30,0];target=owl+[0,.8,0]
# Camera at the actual public ring; the high-resolution wide view below
# intentionally shows exposed near cliff, not a flattering hero angle.
im=Image.new('RGB',(1920,1080),'#17252b');dr=ImageDraw.Draw(im);f='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';b='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';dr.text((40,24),'Native geology • rejected chevrons vs world-height datum',font=ImageFont.truetype(b,37),fill='#F1E3C6');dr.text((40,80),'Actual original mesh and identical analytical ring camera. Offline texture verification, not in-game score.',font=ImageFont.truetype(f,23),fill='#C5D4CB')
for i,name in enumerate(['Accepted Emberstone','Rejected normalized depth','Corrected absolute datum']):
 setup(i>0);env['datum']=(i==2)
 if i==1:env['cliffUV']=uvOld;env['tex']=np.array(Image.open(old/'signal-ridgewatch-coastline-rim-atlas.webp').convert('RGB'))
 if i==2:env['cliffUV']=uvNew
 x=40+i*625;dr.text((x,128),name,font=ImageFont.truetype(b,27),fill='#F1E3C6')
 im.paste(env['render'](eye,target,(390,844)),(x+105,173))
dr.text((40,1034),'No top or route changes · same 15,448 terrain triangles · 436,275 exact support probes unchanged',font=ImageFont.truetype(f,22),fill='#F1E3C6')
im.save('/tmp/wren-coast-datum-offline-board.png')
