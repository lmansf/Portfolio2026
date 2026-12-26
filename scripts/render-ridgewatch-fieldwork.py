"""Offline actual geometry and original terrain atlas preview, not game footage.
Existing station GLB silhouettes are untextured approximations in this board.
"""
from pathlib import Path
import json,numpy as np,math,base64
from PIL import Image,ImageDraw,ImageFont
p=Path(__file__).parent/'render-nautilus-geology.py'
ns={'__file__':str(p)};exec(p.read_text().split("im=Image.new('RGB',(1920,1080)",1)[0],ns)
m=np.load('/tmp/wren-signal-nautilus-ridgewatch.npz');terrain=m['vertices'][m['faces']];data=json.loads((Path(__file__).resolve().parents[1]/'assets/world/signal-morphology-data.js').read_text().split('export const SIGNAL_MORPHOLOGY_DATA=',1)[1].strip()[:-1]);R=np.frombuffer(base64.b64decode(data['nautilus-ridgewatch']['role']),dtype=np.uint8);nt=len(R)
l=json.load(open('/tmp/wren-signal-morphology-report.json'))['nautilus-ridgewatch']['layout']
A=[terrain];C=[np.array([[.47,.61,.57],[.78,.73,.60],[.64,.69,.62],[.64,.69,.62],[.32,.41,.40],[.39,.42,.38],[.28,.36,.35],[.23,.31,.32],[.34,.38,.35]])[R]]
def add(P,col):A.append(P);C.append(np.tile(col,(len(P),1)) if np.ndim(col)==1 else col)
def geom(g,origin=(0,0,0),yaw=0,scale=1):
 P=np.array(g['p']).reshape(-1,3,3)*scale;c,s=math.cos(yaw),math.sin(yaw);x=P[:,:,0].copy();z=P[:,:,2].copy();P[:,:,0]=c*x+s*z+origin[0];P[:,:,2]=-s*x+c*z+origin[2];P[:,:,1]+=origin[1]
 Q=np.array(g['c']).reshape(-1,3,3).mean(1)**(1/2.2);add(P,Q)
core=json.load(open('/tmp/wren-signal-quay-core-geometry.json'))
q=l['villageStations'][0]['pos'];geom(core['query'],(q[0],q[2],q[1]),math.pi/2)
for g in core['relay']:geom(g,(0,.15,0))
for g in core['loom']:geom(g,(0,.15+.103,0))
for g in core['gateway']:geom(g,(0,.15,-1.58*1.45),0,.96)
q=l['villageRobot'];origin=(q[0],q[2]+.012,q[1]);yaw=math.pi/2
for g in core['crew']:geom(g,origin,yaw)
for i,g in enumerate(core['bots']):
 x,y,z=[(-.61,.37,-.23),(-.04,.42,-.59),(.61,.37,-.23)][i];geom(g,(origin[0]+z,origin[1]+y,origin[2]-x),yaw)
for st in l['villageStations'][1:]:
 if st['id']=='software-factory':add(ns['transform'](ns['shipP'],st),ns['shipC'])
 elif st['id']=='learning-labs':
  for g in ns['glb']('learning-archive.glb'):add(ns['transform'](g,st),[.72,.65,.50])
 elif st['id']=='lighthouse':
  for i,g in enumerate(ns['glb']('knowledge-beacon.glb')):add(ns['transform'](g,st),[.48,.23,.30] if not i else [1.,.83,.47])
for st in l['villageStations']:
 x,z,h=st['ring'];add(ns['cyl'](x,h+.025,z,.31,.31,.025,14),[.83,.91,.75])
for x,z,h in list(l['villageDocks'].values())+list(l['villageScenicDocks'].values()):add(ns['cyl'](x,h+.024,z,.39,.39,.025,14),[.91,.82,.51])
e=json.load(open('/tmp/wren-nautilus-environment-geometry.json'));E=np.array(e['positions']).reshape(-1,3,3);ec=np.array(e['colors']).reshape(-1,3,3).mean(1)**(1/2.2);add(E,ec)
P=np.concatenate(A);col=np.concatenate(C)
tex=np.array(Image.open(Path(__file__).resolve().parents[1]/'assets/world/signal-ridgewatch-fieldwork-rim-atlas.webp').convert('RGB'))
def norm(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def render(eye,target,sz=(580,370),ortho=False,scale=35):
 eye=np.array(eye);target=np.array(target);f=norm(target-eye);up=[0,0,-1] if abs(f[1])>.99 else [0,1,0];r=norm(np.cross(f,up));u=norm(np.cross(r,f));D=P-eye
 w,h=sz
 if ortho:X=(P-target)@r*w/scale+w*.5;Y=-(P-target)@u*w/scale+h*.5;Z=D@f
 else:Z=D@f;s=(h/2)/math.tan(math.radians((60 if h>w else 44)/2));X=(D@r)*s/np.maximum(Z,.01)+w*.5;Y=-(D@u)*s/np.maximum(Z,.01)+h*.5
 n=norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]));light=norm(np.array([-.58,.72,.38]));sh=.72+.28*np.maximum(n@light,0);rgb=np.clip(col*sh[:,None]*255,0,255).astype(np.uint8)
 bg=np.zeros((h,w,3),dtype=np.uint8);bg[:]=[40,57,63];depth=np.full((h,w),np.inf)
 sidecolors=np.array([[97,115,106],[83,104,94],[72,91,88]])
 for j in range(len(P)):
  if min(Z[j])<.1:continue
  vx=X[j];vy=Y[j];vz=Z[j];x0=max(0,int(np.floor(vx.min())));x1=min(w,int(np.ceil(vx.max()))+1);y0=max(0,int(np.floor(vy.min())));y1=min(h,int(np.ceil(vy.max()))+1)
  if x1<=x0 or y1<=y0:continue
  xx,yy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);det=(vy[1]-vy[2])*(vx[0]-vx[2])+(vx[2]-vx[1])*(vy[0]-vy[2])
  if abs(det)<1e-8:continue
  a=((vy[1]-vy[2])*(xx-vx[2])+(vx[2]-vx[1])*(yy-vy[2]))/det;b=((vy[2]-vy[0])*(xx-vx[2])+(vx[0]-vx[2])*(yy-vy[2]))/det;c=1-a-b
  zz=a*vz[0]+b*vz[1]+c*vz[2];d=depth[y0:y1,x0:x1];mask=(a>=0)&(b>=0)&(c>=0)&(zz<d);d[mask]=zz[mask]
  patch=bg[y0:y1,x0:x1]
  if j<nt:
   role=R[j];p=P[j];x=a*p[0,0]+b*p[1,0]+c*p[2,0];y=a*p[0,1]+b*p[1,1]+c*p[2,1];z=a*p[0,2]+b*p[1,2]+c*p[2,2]
   if role<=3 or role==8:
    local=np.all((p[:,0]>=-7.8)&(p[:,0]<=7.5)&(p[:,2]>=-4.55)&(p[:,2]<=8.4))
    upper=np.all((p[:,0]>=-7.8)&(p[:,0]<=7.6)&(p[:,2]>=-12.6)&(p[:,2]<=-4.12))
    ridge=np.all((p[:,0]>=-.8)&(p[:,0]<=8.8)&(p[:,2]>=-19.5)&(p[:,2]<=-10.4))
    if ridge:tx=np.clip(np.rint(1032+1008*(x+.8)/9.6),1032,2039).astype(int);ty=np.clip(np.rint(1032+496*(z+19.5)/9.1),1032,1527).astype(int)
    elif upper:tx=np.clip(np.rint(8+1008*(x+7.8)/15.4),8,1015).astype(int);ty=np.clip(np.rint(1032+496*(z+12.6)/8.75),1032,1527).astype(int)
    elif local:tx=np.clip(np.rint(1032+1008*(x+7.8)/15.3),1032,2039).astype(int);ty=np.clip(np.rint(8+1008*(z+4.7)/13.1),8,1015).astype(int)
    else:tx=np.clip(np.rint(8+744*(x+9)/18.6),8,751).astype(int);ty=np.clip(np.rint(8+1008*(z+15)/24.4),8,1015).astype(int)
    patch[mask]=tex[ty,tx][mask]
   else:
    U=p[:,0]*.73+p[:,2]*.43;V=p[:,1]*.52;fu=math.floor(U.mean());fv=math.floor(V.mean());tu=(x*.73+z*.43-fu);tv=y*.52-fv
    tx=np.clip(np.rint(776+56+112*tu),776,999).astype(int);ty=np.clip(np.rint(8+56+112*tv),8,231).astype(int);shade=(np.array([88,99,90]) if role==8 else sidecolors[1 if role==6 else 2 if role==7 else 0])*sh[j];patch[mask]=np.clip(tex[ty,tx][mask]/255.*shade,0,255).astype(np.uint8)
  else:patch[mask]=rgb[j]
 return Image.fromarray(bg)
im=Image.new('RGB',(1920,1080),'#172827');d=ImageDraw.Draw(im);font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';tt=ImageFont.truetype(font,41);tx=ImageFont.truetype(font,22)
d.text((45,26),'Watcher’s Ridge · Field Survey story',font=tt,fill='#F2DAB5');d.text((45,84),'Actual physical survey relief, continuous arc-length quarry stone and compass-cut crest. Original GLB textures approximated.',font=tx,fill='#BCD0C8')
views=[((8.3,3.8,-7.9),(5.4,1.65,-9.4),'First foot / physically integrated survey relief',False,34),((7.05,2.65,-8.76),(6.05,1.95,-9.45),'Relief close study / actual route and markers',False,34),((9.2,4.8,-15.8),(5.8,2.85,-14.3),'Windward ascent / routed stone and planted pockets',False,34),((5.0,6.0,-18.4),(1.9,3.95,-13.5),'Final field observation court / actual bearing',False,34)]
for i,(eye,target,label,ortho,scale) in enumerate(views):
 x=45+(i%2)*675;y=126+(i//2)*446;im.paste(render(eye,target,(650,405),ortho,scale),(x,y));d.text((x,y+409),label,font=tx,fill='#BCD0C8')
# Nominal phone camera using actual source 6.6u radius, .5 pitch, .80 eye,
# 60° FOV. This is analytical geometry proof, not a game camera capture.
owl=np.array([1.9,3.95,-13.5]);tow=np.array([-2.505,3,-4.5]);away=owl-tow;away[1]=0;away=norm(away);eye=owl+away*6.6*math.cos(.5)+[0,.3+6.6*math.sin(.5),0];target=owl+[0,.8,0];phone=render(eye,target,(390,844));im.paste(phone,(1450,125));d.text((1430,982),'Analytical normal 60° phone view',font=tx,fill='#BCD0C8')
d.text((45,1039),'Same actual native geometry • 1,228 route probes • 4,920 merged environment tris (+732) • one packed atlas; same decoded memory',font=tx,fill='#F2DAB5');im.save('/tmp/wren-fieldwork-offline-board.png')
