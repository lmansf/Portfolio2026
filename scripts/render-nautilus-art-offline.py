"""Offline actual geometry and original terrain atlas preview, not game footage.
Existing station GLB silhouettes are untextured approximations in this board.
"""
from pathlib import Path
import json,numpy as np,math
from PIL import Image,ImageDraw,ImageFont
p=Path(__file__).parent/'render-nautilus-geology.py'
ns={'__file__':str(p)};exec(p.read_text().split("im=Image.new('RGB',(1920,1080)",1)[0],ns)
P,col=ns['scene']('nautilus')
m=np.load('/tmp/wren-signal-nautilus.npz');R=m['roles'];nt=len(R)
e=json.load(open('/tmp/wren-nautilus-environment-geometry.json'));E=np.array(e['positions']).reshape(-1,3,3);ec=np.array(e['colors']).reshape(-1,3,3).mean(1)**(1/2.2)
P=np.concatenate([P,E]);col=np.concatenate([col,ec])
tex=np.array(Image.open(Path(__file__).resolve().parents[1]/'assets/world/nautilus-surface-atlas.webp').convert('RGB'))
def norm(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def render(eye,target,sz=(580,370),ortho=False,scale=35):
 eye=np.array(eye);target=np.array(target);f=norm(target-eye);up=[0,0,-1] if abs(f[1])>.99 else [0,1,0];r=norm(np.cross(f,up));u=norm(np.cross(r,f));D=P-eye
 w,h=sz
 if ortho:X=(P-target)@r*w/scale+w*.5;Y=-(P-target)@u*w/scale+h*.5;Z=D@f
 else:Z=D@f;s=(h/2)/math.tan(math.radians(44/2));X=(D@r)*s/np.maximum(Z,.01)+w*.5;Y=-(D@u)*s/np.maximum(Z,.01)+h*.5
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
   if role<=3:
    tx=np.clip(np.rint(8+744*(x+9)/18.6),8,751).astype(int);ty=np.clip(np.rint(8+1008*(z+15)/24.4),8,1015).astype(int);patch[mask]=tex[ty,tx][mask]
   else:
    U=p[:,0]*.73+p[:,2]*.43;V=p[:,1]*.52;fu=math.floor(U.mean());fv=math.floor(V.mean());tu=(x*.73+z*.43-fu);tv=y*.52-fv
    tx=np.clip(np.rint(776+56+112*tu),776,999).astype(int);ty=np.clip(np.rint(8+56+112*tv),8,231).astype(int);shade=sidecolors[1 if role==6 else 2 if role==7 else 0]*sh[j];patch[mask]=np.clip(tex[ty,tx][mask]/255.*shade,0,255).astype(np.uint8)
  else:patch[mask]=rgb[j]
 return Image.fromarray(bg)
im=Image.new('RGB',(1920,1080),'#172827');d=ImageDraw.Draw(im);font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';tt=ImageFont.truetype(font,42);tx=ImageFont.truetype(font,22)
d.text((45,27),'Listening Nautilus · original material and rooted life study',font=tt,fill='#F2DAB5')
d.text((45,85),'Actual geometry + native atlas + authored plants; existing stations untextured in this offline preview, not gameplay',font=tx,fill='#BCD0C8')
shots=[((0,35,-3),(0,0,-3),True,36,'Plan / mineral trail and moss'),((16,10,16),(0,.2,-3),False,23,'Oblique / rooted geology'),((10,-.45,-3.9),(3.6,.10,-4.1),False,23,'Actual rock neck / folded strata'),((8.3,2.8,10.6),(2.5,1.2,4.0),False,23,'Nominal arrival'),((7.7,3.15,-5.25),(.25,2.55,-4.80),False,23,'Nominal overlook / anchored coping'),((-9.4,4.6,-6.5),(-3.4,3.75,-4.5),False,23,'Nominal final turn')]
for i,(eye,target,o,scale,label) in enumerate(shots):
 row=i//3;col0=i%3;x=45+622*col0;y=127+row*445;im.paste(render(eye,target,(580,370),o,scale),(x,y));d.text((x,y+383),label,font=tx,fill='#BCD0C8')
d.text((45,1030),'One 1024² atlas • 11,984 terrain tris + 2,420 plant/coping tris • actual physical support tested, runtime review still needed',font=tx,fill='#F2DAB5')
im.save('/tmp/wren-nautilus-art-offline-board.png')
