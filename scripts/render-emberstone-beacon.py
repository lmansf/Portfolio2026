"""Offline actual UV mesh study: no browser/engine or gameplay claim."""
from pathlib import Path
import numpy as np,math,json
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1];s=(ROOT/'scripts/render-ridgewatch-windward.py').read_text().rsplit("im=Image.new('RGB',(1920,1080)",1)[0]
s=s.replace('signal-ridgewatch-windward-rim-atlas.webp','signal-ridgewatch-emberstone-rim-atlas.webp')
s=s.replace("for i,g in enumerate(ns['glb']('knowledge-beacon.glb')):add(ns['transform'](g,st),[.48,.23,.30] if not i else [1.,.83,.47])","pass")
s=s.replace(" else:patch[mask]=rgb[j]"," elif startModel<=j<endModel:\n   w0=a/vz[0];w1=b/vz[1];w2=c/vz[2];wn=w0+w1+w2;vv=uvmodel[j-startModel];uu=(w0*vv[0,0]+w1*vv[1,0]+w2*vv[2,0])/wn;uv=(w0*vv[0,1]+w1*vv[1,1]+w2*vv[2,1])/wn\n   tx=np.clip(np.rint(uu*1024),0,1023).astype(int);ty=np.clip(np.rint(uv*1024),0,1023).astype(int);patch[mask]=np.clip(texModel[ty,tx][mask]*(.79+.21*sh[j]),0,255).astype(np.uint8)\n  else:patch[mask]=rgb[j]")
env={'__file__':str(ROOT/'scripts/render-ridgewatch-windward.py')};exec(s,env)
q=np.load('/tmp/wren-emberstone-model.npz');st=next(s for s in env['l']['villageStations'] if s['id']=='lighthouse');tr=env['ns']['transform'];P=q['P'].reshape(-1,3,3);GP=q['GP'].reshape(-1,3,3)
env['startModel']=len(env['P']);env['endModel']=len(env['P'])+len(P);env['uvmodel']=q['UV'].reshape(-1,3,2);env['texModel']=np.array(Image.open('/tmp/wren-emberstone-atlas.png').convert('RGB'))
env['P']=np.concatenate([env['P'],tr(P,st),tr(GP,st)]);env['col']=np.concatenate([env['col'],np.ones((len(P),3)),q['GC'].reshape(-1,3,3).mean(1)])
im=Image.new('RGB',(1920,1080),'#17252b');d=ImageDraw.Draw(im);fp='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';fb='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';f=lambda n:ImageFont.truetype(fp,n);b=lambda n:ImageFont.truetype(fb,n)
d.text((42,22),'Emberstone • actual new UV hero mesh',font=b(38),fill='#F1E3C6')
d.text((42,76),'Offline actual texture geometry, approximate existing surroundings • exact brand bands, real optical origin and same footprint',font=f(23),fill='#C5D4CB')
X,Z,H=st['pos'];dx,dz=st['ring'][0]-X,st['ring'][1]-Z;qnorm=math.hypot(dx,dz);dx/=qnorm;dz/=qnorm
views=[([X+3.6,H+2.75,Z+6],[X,H+1.86,Z],'Seaward / full native silhouette'),([X-3.6,H+2.5,Z-6],[X,H+1.86,Z],'Rear / actual architectural relief'),([X+dx*4.0-dz*.7,H+1.6,Z+dz*4.0+dx*.7],[X,H+.85,Z],'Actual front / working console'),([X+2.8,H+4.0,Z+3.3],[X,H+3.10,Z],'Native gallery / amber optic')]
for i,(eye,tar,name) in enumerate(views):
 x=42+i%2*690;y=125+i//2*460;im.paste(env['render'](eye,tar,(660,420)),(x,y));d.text((x,y+424),name,font=f(21),fill='#C5D4CB')
owl=np.array([1.9,3.95,-13.5]);tow=np.array([-2.505,3,-4.5]);away=owl-tow;away[1]=0;away=env['norm'](away);eye=owl+away*6.6*math.cos(.5)+[0,.3+6.6*math.sin(.5),0];target=owl+[0,.8,0]
im.paste(env['render'](eye,target,(390,844)),(1450,125));d.text((1450,980),'Analytical normal 390 crest',font=f(21),fill='#C5D4CB');d.text((42,1050),'2,892 opaque + 356 lens tris · one 1024² atlas (same size) · original optic and silhouette height · no lights',font=f(20),fill='#F1E3C6')
im.save('/tmp/wren-emberstone-actual-mesh-board.png')
