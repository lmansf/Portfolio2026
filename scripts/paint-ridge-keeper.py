#!/usr/bin/env python3
"""Original handcrafted miniature atlas. Exact route/court union masks and
actual terrain planes, static scene ray shadow bake (one opaque sample)."""
import numpy as np, math,json,os,subprocess,base64,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
ROOT=Path(__file__).resolve().parent.parent
D=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {SPATIAL_LAYOUTS} from './assets/world/spatial-village-layout.js';console.log(JSON.stringify(SPATIAL_LAYOUTS.B))"],cwd=ROOT,text=True))
src=(ROOT/'assets/world/coast-spatial-B-data.js').read_text();T=json.loads(src.split('export const COAST_SPATIAL_VARIANT=')[1].rstrip().rstrip(';'))
def dec(k,d):return np.frombuffer(base64.b64decode(T[k]),dtype=d)
V=dec('positions','<f4').reshape(-1,3);F=dec('faces','<u2').reshape(-1,3);roles=dec('role','u1')
N=1128;S=1536;PAD=12;xmin,xmax,zmin,zmax=-8.65,8.25,-14.85,8.20
xv=np.linspace(xmin,xmax,N);zv=np.linspace(zmin,zmax,N);rng=np.random.default_rng(936186)
# Survey the true top mesh plane at every texel, never triangulate away a
# real physical edge. Shared face normals are used only for material shading.
H=np.zeros((N,N),np.float32);slope=np.zeros_like(H);direction=np.ones_like(H)*.74;valid=np.zeros_like(H,dtype=bool)
sun=np.array([-.58,.84,.38]);sun/=np.linalg.norm(sun)
for f,role in zip(F,roles):
 if role==4:continue
 a,b,c=V[f];tri=np.array([a,b,c]);q=np.column_stack([(tri[:,0]-xmin)/(xmax-xmin)*(N-1),(tri[:,2]-zmin)/(zmax-zmin)*(N-1)])
 lx=max(0,int(np.floor(q[:,0].min())));hx=min(N-1,int(np.ceil(q[:,0].max())));ly=max(0,int(np.floor(q[:,1].min())));hy=min(N-1,int(np.ceil(q[:,1].max())))
 if hx<lx or hy<ly:continue
 A,B,C=q;u=B-A;w=C-A;det=u[0]*w[1]-u[1]*w[0]
 if abs(det)<1e-8:continue
 X,Z=np.meshgrid(np.arange(lx,hx+1),np.arange(ly,hy+1));dx=X-A[0];dz=Z-A[1];r=(dx*w[1]-dz*w[0])/det;t=(u[0]*dz-u[1]*dx)/det;good=(r>=-1e-6)&(t>=-1e-6)&(r+t<=1+1e-6)
 n=np.cross(b-a,c-a);n/=max(1e-8,np.linalg.norm(n));n*=1 if n[1]>=0 else -1
 sl=math.hypot(n[0],n[2])/max(.001,n[1]);hl=a[1]+r*(b[1]-a[1])+t*(c[1]-a[1]);slc=np.s_[ly:hy+1,lx:hx+1]
 H[slc][good]=hl[good];slope[slc][good]=sl;direction[slc][good]=.70+.30*max(0,np.dot(n,sun));valid[slc][good]=True
# Actual offline static scene orthographic depth test for shadow/contact.
# Geometry export is optional for the material proof; final bake uses it.
shadow=np.zeros_like(H)
if len(sys.argv)>1:
 G=json.load(open(sys.argv[1]));tris=[]
 for g in G:
  v=np.asarray(g['positions'],dtype=np.float32).reshape(-1,3);f=np.asarray(g['index'],dtype=np.int32).reshape(-1,3) if g.get('index') else np.arange(len(v)).reshape(-1,3)
  if len(f):tris.append(v[f])
 tri=np.concatenate(tris);R=np.cross([0,1,0],sun);R/=np.linalg.norm(R);U=np.cross(sun,R);M=np.stack([R,U,sun],axis=1);Q=tri@M;lo=Q[:,:,:2].min((0,1))-.30;hi=Q[:,:,:2].max((0,1))+.30;W=1200;sc=(W-1)/(hi-lo);pix=(Q[:,:,:2]-lo)*sc;depth=np.full((W,W),-1000.,np.float32)
 for poly,q in zip(pix,Q):
  lx=max(0,int(np.floor(poly[:,0].min())));hx=min(W-1,int(np.ceil(poly[:,0].max())));ly=max(0,int(np.floor(poly[:,1].min())));hy=min(W-1,int(np.ceil(poly[:,1].max())))
  if hx<lx or hy<ly:continue
  a,b,c=poly;v=b-a;w=c-a;det=v[0]*w[1]-v[1]*w[0]
  if abs(det)<1e-8:continue
  X,Z=np.meshgrid(np.arange(lx,hx+1),np.arange(ly,hy+1));dx=X-a[0];dz=Z-a[1];u=(dx*w[1]-dz*w[0])/det;t=(v[0]*dz-v[1]*dx)/det;mask=(u>=-1e-6)&(t>=-1e-6)&(u+t<=1+1e-6);y=q[0,2]+u*(q[1,2]-q[0,2])+t*(q[2,2]-q[0,2]);a=depth[ly:hy+1,lx:hx+1];np.maximum(a,np.where(mask,y,-1000),out=a)
 for y0 in range(0,N,32):
  y1=min(N,y0+32);X,Z=np.meshgrid(xv,zv[y0:y1]);P=np.column_stack([X.ravel(),H[y0:y1].ravel(),Z.ravel()]);q=P@M;xy=(q[:,:2]-lo)*sc;ix=np.round(xy[:,0]).astype(int);iz=np.round(xy[:,1]).astype(int);a=np.zeros(len(P));wt=0
  for dx,dz,w in [(0,0,4),(-1,0,2),(1,0,2),(0,-1,2),(0,1,2),(-2,0,1),(2,0,1),(0,-2,1),(0,2,1),(-1,-1,1),(1,1,1),(-1,1,1),(1,-1,1)]:
   a+=w*(depth[np.clip(iz+dz,0,W-1),np.clip(ix+dx,0,W-1)]>q[:,2]+.055+.037*np.minimum(3,slope[y0:y1].ravel()));wt+=w
  shadow[y0:y1]=a.reshape(y1-y0,N)/wt
 shadow[~valid]=0
 shadow=np.asarray(Image.fromarray(np.uint8(shadow*255)).filter(ImageFilter.GaussianBlur(1.05)),np.float32)/255
 # Exact merged native architecture vertices share an offline contact
 # factor. This is not another texture sample or run-time light.
 room=next((g for g in G if g['name'].startswith('AiSpatialRoomsSilhouette/')),None)
 if room:
  rv=np.asarray(room['positions'],dtype=np.float32).reshape(-1,3);q=rv@M;xy=(q[:,:2]-lo)*sc;ix=np.round(xy[:,0]).astype(int);iz=np.round(xy[:,1]).astype(int);a=np.zeros(len(rv));wt=0
  for dx,dz,w in [(0,0,4),(-1,0,2),(1,0,2),(0,-1,2),(0,1,2),(-2,0,1),(2,0,1),(0,-2,1),(0,2,1)]:
   a+=w*(depth[np.clip(iz+dz,0,W-1),np.clip(ix+dx,0,W-1)]>q[:,2]+.045);wt+=w
  factor=np.round(255*(1-.22*a/wt)).astype('u1');idx=np.linspace(0,len(rv)-1,16).astype(int);sig=np.round(rv[idx]*1000).astype(int).ravel().tolist()
  data={'count':len(rv),'sampleIndex':idx.tolist(),'signature':sig,'shade':base64.b64encode(factor.tobytes()).decode()}
  (ROOT/'assets/world/ridge-room-bake-data.js').write_text('// Exact static vertex directional/occlusion bake. Editable: scripts/paint-ridge-keeper.py.\nexport const RIDGE_ROOM_BAKE='+json.dumps(data,separators=(',',':'))+';\n')
  print('Native room vertex bake',len(rv),'vertices',int((a/wt>.25).sum()),'shadowed',flush=True)
 print('Actual static directional bake',len(tri),'tris',int((shadow>.3).sum()),'shadow texels',flush=True)
# Fine painted material union. Main route continuous 1.48u wide; docks and
# orchard branches are smaller, secondary. Site-specific textures are
# deliberately different (tamped gravel, hand-set sandstone, dressed slate).
def sm(t):t=np.clip(t,0,1);return t*t*(3-2*t)
def rgb(a):return np.array(a,np.float32)
def signed(p,poly):
 poly=np.array(poly);a=poly;b=np.roll(poly,-1,axis=0);v=b-a;u=np.clip(((p[:,None,:]-a)*v).sum(2)/(v*v).sum(1),0,1);d=np.linalg.norm(p[:,None,:]-a-u[:,:,None]*v,axis=2).min(1);x,z=p.T;inside=np.zeros(len(p),bool)
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  if abs(b[1]-a[1])>1e-8:inside^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
 return np.where(inside,-d,d)
def paths(p,rr):
 A=np.array([a[:2] for r in rr for a,b in zip(r['p'],r['p'][1:])]);B=np.array([b[:2] for r in rr for a,b in zip(r['p'],r['p'][1:])]);v=B-A;u=np.clip(((p[:,None,:]-A)*v).sum(2)/(v*v).sum(1),0,1);return np.linalg.norm(p[:,None,:]-A-u[:,:,None]*v,axis=2).min(1)
def blend(a,b,m):return a*(1-m[:,None])+b*m[:,None]
def stone(x,z,w,h,base,joint,seed):
 # Small, individually shaded polygonal setts; seams low contrast, staggered
 # and slightly irregular, never large false bricks on the cliff.
 zz=z/h+.025*np.sin(x*5.4);iz=np.floor(zz);xx=x/w+.5*(iz%2)+.04*np.sin(iz*2.2);ix=np.floor(xx);u=xx-ix;v=zz-iz;hash=np.mod(np.sin(ix*127.1+iz*311.7+seed)*43758.5453,1)-.5
 seam=1-sm(np.minimum(np.minimum(u,1-u)*w,np.minimum(v,1-v)*h)/.016)
 edge=np.exp(-((v-.065)/.08)**2)*.045;shadow=np.exp(-((v-.93)/.06)**2)*.06
 c=base[None,:]*(1+hash[:,None]*.11+edge[:,None]-shadow[:,None]);return blend(c,joint[None,:],seam*.34)
im=np.zeros((N,N,3),np.uint8);court={c['id']:c for c in D['villageCourts']};main=D['villageRoutes'][:1];branches=D['villageRoutes'][1:]
# Deliberate garden soil around authored plant masses, not random ornament.
plantZones=[(1.60,5.95,.68,.54),(5.5,6.5,.80,.55),(-6.25,.5,.85,1.5),(-6.7,-2.3,.82,1.05),(6.7,.30,1.0,1.25),(-7.05,-4.2,.75,1.0),(-4.7,-8.1,.80,.65),(3.85,-6.9,1.4,1.1),(1.65,-9.15,.80,.8),(-5.7,-10.8,.68,.8),(-.35,-12.1,.65,.85),(1.15,5.82,1.0,1.0),(-5.65,0.0,1.2,.95),(5.92,1.05,1.0,.8),(-5.15,-7.95,1.2,.9),(2.9,-9.8,1.15,.85)]
for y0 in range(0,N,32):
 y1=min(N,y0+32);X,Z=np.meshgrid(xv,zv[y0:y1]);p=np.column_stack([X.ravel(),Z.ravel()]);x,z=p.T;d=paths(p,main);b=paths(p,branches)
 broad=.11*np.sin(x*.73+z*.41)+.055*np.sin(x*1.21-z*.95)+.025*np.sin(4*x+3*z)+.015*np.cos(x*12-z*7)
 terra=rgb([70,103,78])[None,:]*(1+broad[:,None]);grass=rng.normal(0,1.5,len(p));terra+=grass[:,None]*rgb([.9,1.,.7])[None,:]
 # Micro botanical brush marks, with pigments in the shadow and warm tips.
 brush=np.clip(np.sin(18*x+.8*np.sin(5*z))*np.sin(20*z+np.sin(x*3)),0,1)**6
 terra+=brush[:,None]*rgb([7,10,3])[None,:]
 rock=rgb([79,100,96])[None,:]*(1+(.08*np.sin(6*z+1.6*x)+.05*np.cos(9*x+4*z))[:,None])
 k=sm((slope[y0:y1].ravel()-.52)/1.45);terra=blend(terra,rock,k*.92)
 # Working spaces: compact worn limestone pads, not a giant asphalt field.
 work=stone(x,z,.32,.24,rgb([151,142,119]),rgb([117,119,102]),17)
 # One actual shared working court between the collector, relay, crew and
 # fabrication hall, with deliberate green recesses rather than islands of
 # asphalt. Native worn-stone role is distinct from the ochre narrative trail.
 workingPoly=[[-4.94,1.48],[-3.95,-.27],[-1.64,-2.33],[1.34,-2.85],[4.35,-3.95],[5.23,-2.48],[4.72,.28],[3.15,2.72],[1.54,3.02],[-.20,2.43],[-2.05,3.37],[-4.77,3.48]]
 wm=sm((.05-signed(p,workingPoly))/.23);terra=blend(terra,work,wm*.78)
 for cx,cz,rx,rz in [(-4.75,.98,.55,.62),(1.26,2.82,.47,.35),(-.60,-2.13,.55,.32),(4.85,-.70,.45,.55)]:
  m=sm((1-np.sqrt(((x-cx)/rx)**2+((z-cz)/rz)**2))/.30);terra=blend(terra,rgb([77,103,70])[None,:]*(1+broad[:,None]),m*.85)
 for st in D['villageStations'][:2]:
  cx,cz=st['pos'][:2];g=sm((1.72-np.sqrt((x-cx)**2+(z-cz)**2))/.35);terra=blend(terra,work,g*.88)
 for cx,cz,rx,rz in [(0,0,2.25,2.15),(2.65,1.9,1.2,1.2)]:
  k=sm((1.0-np.sqrt(((x-cx)/rx)**2+((z-cz)/rz)**2))/.20);terra=blend(terra,work,k*.83)
 academy=stone(x,z,.37,.26,rgb([167,154,129]),rgb([137,132,111]),29)
 beacon=stone(x,z,.29,.22,rgb([139,149,136]),rgb([114,123,116]),49)
 for name,col in [('academy',academy),('beacon',beacon),('arrival',work)]:
  sd=signed(p,court[name]['poly']);m=sm((.03-sd)/.31);terra=blend(terra,col,m);terra*=1-.08*np.exp(-((sd-.02)/.12)**2)[:,None]
 # Dock pads are subtly desaturated and distinct from story trail.
 for name in ['oak-direct','workshop-direct','oak-flank','workshop-flank']:
  sd=signed(p,court[name]['poly']);m=sm((.03-sd)/.18);terra=blend(terra,beacon,m*.83)
 for cx,cz,rx,rz in plantZones:
  r=np.sqrt(((x-cx)/rx)**2+((z-cz)/rz)**2);m=sm((1.0-r)/.34);soil=rgb([79,97,66])[None,:]*(1+broad[:,None]);terra=blend(terra,soil,m*.74)
 # Branch paths are worn stone, distinct main signal walk is ochre gravel
 # transitioning into finer sandstone approaching the Academy and summit.
 grain=rng.normal(0,.80,len(p));hsh=np.mod(np.sin(np.floor(x*17.0)*127.1+np.floor(z*17.0)*311.7)*43758.5453,1)-.5;gravel=rgb([154,136,105])[None,:]*(1+(.026*np.sin(8*x+3*z)+.025*np.sin(5*x-7*z)+grain*.012+hsh*.075)[:,None]);small=stone(x,z,.25,.18,rgb([160,147,121]),rgb([128,126,108]),93)
 path=blend(gravel,small,sm((-z-4.0)/3.1))
 branch=rgb([142,141,119])[None,:]*(1+(.035*np.sin(9*x+4*z)+grain*.012)[:,None]);bm=sm((.61-b)/.11);terra=blend(terra,branch,bm)
 dd=d+.016*np.sin(x*12.7+z*15.4);mm=sm((.74-dd)/.085);terra=blend(terra,path,mm);border=np.exp(-((dd-.685)/.038)**2)*sm((-z-3.8)/1.5);terra=blend(terra,stone(x,z,.20,.15,rgb([130,141,123]),rgb([100,115,102]),21),border*.58)
 # fine natural grassy shoulders, continuous everywhere, no projected seam
 # between individual path segments or overlapping anchor patches.
 edge=np.exp(-((np.minimum(d,b)-.80)/.12)**2);terra*=1-edge[:,None]*.08
 # Real top normal/shadow. Cool fill preserves green; warm intentional
 # contact pools only near functional machinery and summit.
 light=direction[y0:y1].ravel();sh=shadow[y0:y1].ravel();terra*=light[:,None];terra*=1-sh[:,None]*rgb([.25,.21,.16])[None,:]
 for cx,cz,rx,rz,power in [(0,0,1.1,1.1,.07),(3.3,-2.85,1.0,.8,.07),(-3.8,2.7,.85,.6,.05),(-4.05,-5.95,1.05,.8,.055),(-4.25,-11.8,1.1,1.15,.12),(-1.96,-6.97,.46,.48,.07),(.53,-6.60,.47,.38,.06),(.60,-8.83,.45,.45,.07),(-1.40,-11.75,.50,.50,.07)]:
  m=np.exp(-((x-cx)/rx)**2-((z-cz)/rz)**2)*power;terra+=m[:,None]*rgb([110,65,13])[None,:]
 im[y0:y1]=np.clip(terra.reshape(y1-y0,N,3),0,255).astype(np.uint8)
atlas=Image.new('RGB',(S,S),'#6a7462')
def put(tile,x,y,pad=12):
 w,h=tile.size;atlas.paste(tile,(x,y));atlas.paste(tile.crop((0,0,1,h)).resize((pad,h)),(x-pad,y));atlas.paste(tile.crop((w-1,0,w,h)).resize((pad,h)),(x+w,y));atlas.paste(tile.crop((0,0,w,1)).resize((w,pad)),(x,y-pad));atlas.paste(tile.crop((0,h-1,w,h)).resize((w,pad)),(x,y+h))
 for xx,yy,tx,ty in [(0,0,x-pad,y-pad),(w-1,0,x+w,y-pad),(0,h-1,x-pad,y+h),(w-1,h-1,x+w,y+h)]:atlas.paste(Image.new('RGB',(pad,pad),tile.getpixel((xx,yy))),(tx,ty))
put(Image.fromarray(im),PAD,PAD)
# Purposeful native room material charts: masonry, dressed coping, slate
# tiles, quiet metal, wood, warm glass, foliar wash, and textured rock.
def swatch(kind,n=168):
 X,Y=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n));p=np.column_stack([X.ravel(),Y.ravel()]);x,y=p.T;r=np.random.default_rng(129+kind)
 if kind in (0,1):
  base=rgb([114,125,112] if kind==0 else [167,159,136]);a=stone(x,y,.16,.19,base,rgb([87,98,90] if kind==0 else [134,129,111]),kind*13+63)
  if kind==1:a=base[None,:]*(1+(.04*np.cos(x*11+y*3)+.025*np.sin(x*31+y*8))[:,None])
 elif kind==2:
  zz=y*9;iz=np.floor(zz);xx=x*7+.5*(iz%2);u=xx-np.floor(xx);v=zz-iz;h=np.mod(np.sin(np.floor(xx)*74.5+iz*162.1)*43758.5,1)-.5
  seam=(1-sm(np.minimum(u,1-u)/.045))*.24+np.exp(-((v-.92)/.085)**2)*.20
  a=rgb([52,88,92])[None,:]*(1+(h*.19+.055*np.exp(-((v-.08)/.13)**2)-seam)[:,None])
 elif kind==3:a=rgb([150,133,99])[None,:]*(1+(.08*np.sin(x*6.283)+.02*np.sin(y*84))[:,None])
 elif kind==4:a=rgb([112,82,55])[None,:]*(1+(.06*np.sin(x*75+2*np.sin(y*18))+.035*np.cos(x*129+y*3))[:,None])
 elif kind==5:a=rgb([246,214,151])[None,:]*(1+(.025*np.sin(x*6)*np.cos(y*3))[:,None])
 elif kind==6:a=rgb([100,136,85])[None,:]*(1+(.05*np.sin(x*7+y*8)+.05*np.sin(x*23-y*21))[:,None])
 else:a=rgb([93,108,105])[None,:]*(1+(.09*np.sin(x*13+y*4)+.035*np.cos(x*39+y*8))[:,None])
 return Image.fromarray(np.clip(a.reshape(n,n,3),0,255).astype(np.uint8))
for k in range(8):put(swatch(k),1152+(k%2)*192+12,(k//2)*192+12)
# True vertical wall chart: small natural dressed courses, no oversized
# painted blocks. Dedicated rock wrap darkens into the suspended underside.
W,Hh=744,336;X,Y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,Hh));q=stone(X.ravel()*11.9,Y.ravel()*1.5,.31,.135,rgb([112,123,113]),rgb([82,92,85]),123)
put(Image.fromarray(np.clip(q.reshape(Hh,W,3),0,255).astype(np.uint8)),12,1164)
x=X;y=Y;f=.075*np.sin(24*x+6*y+.9*np.sin(x*43))+.050*np.sin(46*x-7*y)+.035*np.cos(112*x+13*y)+.025*np.sin(11*y+2*np.sin(23*x));strata=.06*np.sin(31*y+3*np.sin(13*x)+2*np.cos(x*24));grad=(1.0-.48*y)
fracture=.13*np.sin(69*x+5*y+2*np.sin(12*x+4*y))+.05*np.cos(127*x+7*y);flats=(np.sin(28*x+6*y)+np.sin(44*x-4*y))*.035;rock=rgb([68,88,86])[None,None,:]*(grad*(1+f+strata+fracture+flats))[:,:,None];put(Image.fromarray(np.clip(rock,0,255).astype(np.uint8)),780,1164)
out=ROOT/'assets/world/ridge-keeper-atlas.webp';atlas.save(out,'WEBP',quality=94,method=6);print('Wrote',out.name,out.stat().st_size,'top valid',int(valid.sum()),'shadow baked',len(sys.argv)>1)
