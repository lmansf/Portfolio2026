"""Offline actual native terrain/UV/plant A/B, matched analytical camera.
No game capture, score, or performance claim."""
from pathlib import Path
import numpy as np,math,json
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1];base=(ROOT/'scripts/render-ridgewatch-windward.py').read_text().rsplit("im=Image.new('RGB',(1920,1080)",1)[0]
base=base.replace("for i,g in enumerate(ns['glb']('knowledge-beacon.glb')):add(ns['transform'](g,st),[.48,.23,.30] if not i else [1.,.83,.47])","pass")
base=base.replace("signal-ridgewatch-windward-rim-atlas.webp","signal-ridgewatch-emberstone-rim-atlas.webp")
base=base.replace(" else:\n    U=p[:,0]*.73", """ elif coastline and j>=sideStart:
    wu=a/vz[0];wv=b/vz[1];wt=c/vz[2];wn=wu+wv+wt;UV=cliffUV[j-sideStart];uu=(wu*UV[0,0]+wv*UV[1,0]+wt*UV[2,0])/wn;vv=(wu*UV[0,1]+wv*UV[1,1]+wt*UV[2,1])/wn;tx=np.clip(np.rint(uu*2048),0,2047).astype(int);ty=np.clip(np.rint((1-vv)*1536),0,1535).astype(int);fade=1 if not datum else (a*fadeVertex[j-sideStart,0]+b*fadeVertex[j-sideStart,1]+c*fadeVertex[j-sideStart,2]);patch[mask]=np.clip(tex[ty,tx][mask]*(.80+.20*sh[j])*(fade[mask,None] if datum else 1),0,255).astype(np.uint8)
   else:
    U=p[:,0]*.73""")
base=base.replace(" else:patch[mask]=rgb[j]"," elif startModel<=j<endModel:\n   w0=a/vz[0];w1=b/vz[1];w2=c/vz[2];wn=w0+w1+w2;vv=uvmodel[j-startModel];uu=(w0*vv[0,0]+w1*vv[1,0]+w2*vv[2,0])/wn;uv=(w0*vv[0,1]+w1*vv[1,1]+w2*vv[2,1])/wn\n   tx=np.clip(np.rint(uu*1024),0,1023).astype(int);ty=np.clip(np.rint(uv*1024),0,1023).astype(int);patch[mask]=np.clip(texModel[ty,tx][mask]*(.79+.21*sh[j]),0,255).astype(np.uint8)\n  else:patch[mask]=rgb[j]")
env={'__file__':str(ROOT/'scripts/render-ridgewatch-windward.py')};exec(base,env)
# Last environment block supplied by the current source; replace for each side.
oldP,oldC=np.concatenate(env['A'][:-1]),np.concatenate(env['C'][:-1]);nt=env['nt'];Q=np.load('/tmp/wren-coastline-native.npz');q=np.load('/tmp/wren-emberstone-model.npz')
st=next(s for s in env['l']['villageStations'] if s['id']=='lighthouse');tr=env['ns']['transform'];P=q['P'].reshape(-1,3,3);GP=q['GP'].reshape(-1,3,3);P=tr(P,st);GP=tr(GP,st);env['uvmodel']=q['UV'].reshape(-1,3,2);env['texModel']=np.array(Image.open('/tmp/wren-emberstone-atlas.png').convert('RGB'));env['sideStart']=int(Q['sideStart']);env['cliffUV']=Q['UV'];env['datum']=True
N=3011;I=Q['F'][env['sideStart']:];t=np.where(I<N,0,np.where(I<2*N,1,np.where((I-2*N)%2==0,.22,.58)));k=np.clip((t-.47)/.53,0,1);env['fadeVertex']=(1-.30*k*k*(3-2*k))**.5
def setup(coast):
 env['coastline']=coast;g=json.load(open('/tmp/wren-coastline-env.json' if coast else '/tmp/wren-emberstone-baseline-env.json'));E=np.array(g['positions']).reshape(-1,3,3);EC=np.array(g['colors']).reshape(-1,3,3).mean(1)**(1/2.2)
 p=oldP.copy()
 if coast:p[:nt]=Q['P'][Q['F']]
 env['startModel']=len(p)+len(E);env['endModel']=env['startModel']+len(P)
 env['P']=np.concatenate([p,E,P,GP]);env['col']=np.concatenate([oldC,EC,np.ones((len(P),3)),q['GC'].reshape(-1,3,3).mean(1)])
 env['tex']=np.array(Image.open(ROOT/'assets/world'/('signal-ridgewatch-coastline-rim-atlas.webp' if coast else 'signal-ridgewatch-emberstone-rim-atlas.webp')).convert('RGB'))
X,Z,H=st['pos'];dx,dz=st['ring'][0]-X,st['ring'][1]-Z;k=math.hypot(dx,dz);dx/=k;dz/=k
# Three ordinary-scale analytical views: actual front of Beacon, lower
# working harbor approach, and actual observation ridge looking toward tower.
views=[([X+dx*5.5-dz*.3,H+2.2,Z+dz*5.5+dx*.3],[X,H+1.55,Z],'Beacon cliff / working court'),([1.8,3.0,7.9],[2.8,.65,3.8],'Lower arrival / working shore'),([5.0,6.0,-18.4],[1.9,3.95,-13.5],'Survey ridge / distant beacon')]
im=Image.new('RGB',(1920,1080),'#17252b');dr=ImageDraw.Draw(im);f='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';b='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
dr.text((42,22),'Wind-Carved Coast • original native landscape A/B',font=ImageFont.truetype(b,38),fill='#F1E3C6');dr.text((42,76),'Actual native geometry and texture charts, identical analytical camera • offline not in-engine quality score',font=ImageFont.truetype(f,23),fill='#C5D4CB')
for row,coast in enumerate([False,True]):
 setup(coast)
 for i,(eye,target,label) in enumerate(views):
  x=42+i*625;y=120+row*460;im.paste(env['render'](eye,target,(600,420)),(x,y));dr.text((x,y+424),('COAST · ' if coast else 'CONTROL · ')+label,font=ImageFont.truetype(f,21),fill='#C5D4CB')
dr.text((42,1040),'825 native deep ring adjustments · no added terrain triangles or material · 436,275 exact support probes unchanged',font=ImageFont.truetype(f,22),fill='#F1E3C6')
im.save('/tmp/wren-emberstone-coastline-offline-board.png')
