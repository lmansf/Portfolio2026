#!/usr/bin/env python3
"""Original 1024-square shared coastal material atlas. Top masks follow paths/courts in world space, never triangle IDs."""
import numpy as np,json,subprocess,math,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
ROOT=Path(__file__).resolve().parent.parent
D=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {villageOutline,villageCourts,villageRoutes} from './assets/world/signal-village-geometry.js';console.log(JSON.stringify({villageOutline,villageCourts,villageRoutes}))"],cwd=ROOT,text=True))
rng=np.random.default_rng(3902);S=1024; dusk=len(sys.argv)>1; atlas=Image.new('RGBA' if dusk else 'RGB',(S,S),'#b7b29d');sz=752; pad=8;shadow=np.asarray(Image.open(sys.argv[1]).convert('L'),dtype=float)/255 if dusk else None
# Work in small row slabs so authoring remains independent of renderer memory.
A=np.array([a for r in D['villageRoutes'] for a,b in zip(r['p'],r['p'][1:])])[:,:2];B=np.array([b for r in D['villageRoutes'] for a,b in zip(r['p'],r['p'][1:])])[:,:2];V=B-A;L2=(V*V).sum(1)
def sd(p,poly):
 poly=np.array(poly);a=poly;b=np.roll(poly,-1,axis=0);v=b-a;u=np.clip(((p[:,None,:]-a)*v).sum(2)/(v*v).sum(1),0,1);d=np.linalg.norm(p[:,None,:]-a-u[:,:,None]*v,axis=2).min(1);x,z=p.T;inside=np.zeros(len(p),bool)
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  if abs(b[1]-a[1])>1e-8:inside^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
 return np.where(inside,-d,d)
def sm(t):t=np.clip(t,0,1);return t*t*(3-2*t)
def rgb(a):return np.array(a,dtype=float)
def tile(x,z,ww,hh,base,tone,joint,seed):
 iz=np.floor(z/hh);xx=x/ww+.5*(iz%2);ix=np.floor(xx);u=xx-ix;v=z/hh-iz
 # broken staggered setts with restrained stone color per piece, thin soft edge.
 hash=np.mod(np.sin(ix*127.1+iz*311.7+seed)*43758.5453,1)-.5
 seam=1-sm(np.minimum(np.minimum(u,1-u)*ww,np.minimum(v,1-v)*hh)/.024)
 edge=np.exp(-np.square((v-.05)/.065))*.065
 drift=.035*np.sin(x*2.4+z*.73)+.020*np.sin(z*6.7+x*4.3)
 c=base[None,:]*(1+hash[:,None]*tone+drift[:,None]+edge[:,None]);return c*(1-seam[:,None]*.48)+joint[None,:]*seam[:,None]*.48
im=np.zeros((sz,sz,4 if dusk else 3),np.uint8)
for y0 in range(0,sz,32):
 y1=min(y0+32,sz);xx,zz=np.meshgrid(np.linspace(-11.4,14.9,sz),np.linspace(-18.1,9.1,sz)[y0:y1]);p=np.column_stack([xx.ravel(),zz.ravel()]);x,z=p.T
 u=np.clip(((p[:,None,:]-A)*V).sum(2)/L2,0,1);d=np.linalg.norm(p[:,None,:]-A-u[:,:,None]*V,axis=2).min(1)
 f= .075*np.sin(x*.72+z*.51)+.045*np.sin(z*1.49-x*.32)+.018*np.sin(12*x+3*z)*np.cos(5*x-11*z)
 base=rgb([94,114,88] if dusk else [118,141,108])[None,:]*(1+f[:,None]);role=np.zeros(len(p));edge=np.exp(-((d-1.05)/.25)**2);base=base*(1-edge[:,None]*.16)+rgb([163,154,121])[None,:]*edge[:,None]*.16
 for c in D['villageCourts']:
  dist=sd(p,c['poly']);mask=sm((.22-dist)/.32);name=c['id'];co=rgb(([151,137,113] if name in ['quack','factory','robot','receiving','receiver-east'] else [169,157,132] if name in ['academy','beacon'] else [147,145,126]) if dusk else ([165,151,120] if name in ['quack','factory','robot','receiving','receiver-east'] else [187,177,145] if name in ['academy','beacon'] else [164,164,143]));t=(co[None,:]*(1+f[:,None]*.35) if dusk else tile(x,z,.49,.35,co,.12,rgb([93,96,81]),len(name)*17));base=base*(1-mask[:,None])+t*mask[:,None];role=role*(1-mask)+.66*mask
  if 'garden' in c:
   dm=sd(p,c['garden']);gm=sm((.10-dm)/.23);plant=rgb([84,107,78] if dusk else [102,126,89])[None,:]*(1+(f*1.2)[:,None]);base=base*(1-gm[:,None])+plant*gm[:,None];role*=1-gm
  # soft stone/living verge contact at actual garden/court edges, no geometry decal
  verge=np.exp(-np.square((dist-.05)/.11))*.15;base*=1-verge[:,None]
 road=rgb([136,139,128])[None,:]*(1+f[:,None]*.30) if dusk else tile(x,z,.37,.26,rgb([156,171,166]),.13,rgb([82,98,99]),39); rm=sm((.82-d)/.20);base=base*(1-rm[:,None])+road*rm[:,None];role=role*(1-rm)+.33*rm
 if dusk:
  # Real actual scene shadow map. Cool skylight fills shadow; warmer key and
  # existing signal/beacon pool are local, never an all-over yellow wash.
  sh=shadow[y0:y1].ravel();base*=1-sh[:,None]*np.array([.22,.19,.16])[None,:];base*=np.array([1.01,.99,.95])[None,:]
  for cx,cz,r in [(0,0,1.7),(-.2,-4.10,1.0),(8.40,-13.4,1.2)]:
   w=np.exp(-((x-cx)**2+(z-cz)**2)/(r*r))*.075;base+=w[:,None]*np.array([105,54,6])[None,:]
  im[y0:y1,:,:3]=np.clip(base.reshape(y1-y0,sz,3),0,255).astype(np.uint8);im[y0:y1,:,3]=np.round((.20+.85*role.reshape(y1-y0,sz))*255).astype(np.uint8)
 else:
  # Grounding shadow from the actual workshop/academy/tower silhouettes, broad only.
  for cx,cz,rx,rz in [(-6.68,1.59,1.25,.8),(-6.18,-4.7,1.35,1.2),(.35,-10.6,1.40,1.0),(8.35,-14.05,1.15,1.15),(-.25,-4.9,1.7,1.25),(5.36,-6.13,.8,.8),(-8.8,1.2,.95,1.2),(-8.8,-5.8,.95,1.25)]:
   g=np.exp(-((x-cx)/rx)**2-((z-cz-.42)/rz)**2);base*=1-.20*g[:,None]
  im[y0:y1]=np.clip(base.reshape(y1-y0,sz,3),0,255).astype(np.uint8)
top=Image.fromarray(im); atlas.paste(top,(pad,pad))
# Replicate edge texels into 8px gutters.
atlas.paste(top.crop((0,0,1,sz)).resize((pad,sz)),(0,pad));atlas.paste(top.crop((sz-1,0,sz,sz)).resize((pad,sz)),(pad+sz,pad));atlas.paste(top.crop((0,0,sz,1)).resize((sz,pad)),(pad,0));atlas.paste(top.crop((0,sz-1,sz,sz)).resize((sz,pad)),(pad,sz+pad))
# Shared twelve 128-square padded swatches. Each is a real material pattern;
# broad directional value and subtle join lines, not random noise normal mapping.
def swatch(i):
 n=112;img=Image.new('RGB',(n,n)); dr=ImageDraw.Draw(img);pal=[(200,193,170),(143,163,158),(108,137,132),(143,112,76),(186,159,103),(93,118,79),(125,141,112),(205,199,184),(109,119,123),(176,118,91),(238,238,238),(92,75,58)];c=np.array(pal[i]);
 def col(mult):return tuple(np.clip(c*mult,0,255).astype(int))
 dr.rectangle((0,0,n,n),fill=col(1))
 if i==7 and dusk:
  # Antialiased, irregular small setts in a seamless 5x6 staggered tile.
  k=4;fine=Image.new('RGB',(n*k,n*k),(177,171,159));df=ImageDraw.Draw(fine);dx=n/5;dy=n/6
  for row in range(-1,7):
   y=row*dy;off=(row%2)*dx/2
   for j in range(-2,7):
    x=j*dx+off;seed=((row%6)*93+(j%5)*137+29);rr=np.random.default_rng(seed);tone=1+rr.uniform(-.047,.048);j0=rr.uniform(-1.1,1.1);j1=rr.uniform(-1.0,1.0);pts=[(x+2,y+2),(x+dx-3+j0,y+1.4),(x+dx-1.5,y+5),(x+dx-2.4,y+dy-3),(x+dx-4,y+dy-1.6),(x+2.4,y+dy-2+j1),(x+1.3,y+dy*.5)];pts=[(round(a*k),round(b*k)) for a,b in pts];df.polygon(pts,fill=col(tone));df.line([(round((x+3)*k),round((y+2.2)*k)),(round((x+dx-4+j0)*k),round((y+1.8)*k))],fill=col(tone*1.035),width=2);df.line([(round((x+5)*k),round((y+dy*.6)*k)),(round((x+dx-6)*k),round((y+dy*.46)*k))],fill=col(tone*.98),width=1)
  return fine.resize((n,n),Image.Resampling.LANCZOS)
 elif i in [0,7,8,9]:
  hh={0:25,7:37,8:20,9:18}[i];ww={0:52,7:56,8:38,9:36}[i];
  for row,y in enumerate(range(0,n,hh)):
   for x in range(-ww//2 if row%2 else 0,n,ww):
    shade=1+rng.uniform(-.08,.08);dr.rectangle((x+1,y+1,x+ww-1,y+hh-1),fill=col(shade));dr.line((x+2,y+2,x+ww-2,y+2),fill=col(shade*1.05),width=1);dr.line((x+1,y+hh-1,x+ww,y+hh-1),fill=col(.61),width=1)
 elif i in [1,2]:
  for y in range(0,n,14):
   dr.rectangle((0,y,n,y+12),fill=col(1+rng.uniform(-.07,.08)));dr.line((0,y+12,n,y+12),fill=col(.72),width=2)
   for x in range(0,n,26):dr.line((x+(13 if y%28 else 0),y,x+(13 if y%28 else 0),y+12),fill=col(.84),width=1)
 elif i in [3,11]:
  for x in range(0,n,14):
   dr.rectangle((x,0,x+12,n),fill=col(1+rng.uniform(-.09,.09)));dr.line((x+13,0,x+13,n),fill=col(.59),width=1)
   for k in range(3):
    z=x+int(rng.integers(2,11));dr.line([(z+1.4*math.sin(y*.08+k),y) for y in range(0,n,4)],fill=col(.89),width=1)
 elif i==4:
  for y in range(n):dr.line((0,y,n,y),fill=col(.83+.19*math.sin(math.pi*y/n)+.016*math.sin(y*3)),width=1)
 elif i in [5,6]:
  for j in range(13):
   x,y=rng.integers(0,n,2);rr=int(rng.integers(10,25));dr.ellipse((x-rr,y-rr,x+rr,y+rr),fill=col(1+rng.uniform(-.055,.06)))
 elif i==10:dr.rectangle((0,0,n,n),fill=(255,255,255))
 return img
for i in range(12):
 x=768+(i%2)*128;y=(i//2)*128;im=swatch(i);atlas.paste(im,(x+8,y+8));atlas.paste(im.crop((0,0,1,112)).resize((8,112)),(x,y+8));atlas.paste(im.crop((111,0,112,112)).resize((8,112)),(x+120,y+8));atlas.paste(im.crop((0,0,112,1)).resize((112,8)),(x+8,y));atlas.paste(im.crop((0,111,112,112)).resize((112,8)),(x+8,y+120))
# Physical cliff texture: continuous horizontal courses with isolated rock
# variation. Wrapped along perimeter, not a projected overlay.
cl=Image.new('RGB',(1008,240),'#858c83');dr=ImageDraw.Draw(cl)
# Exposed bedrock is layered, with irregular mineral fissures and no invented
# mortar grid. It differs from the dressed masonry swatch on architecture.
for row,y in enumerate(range(-10,260,24)):
 a=rng.uniform(.86,1.07);c=tuple((np.array([133,141,132])*a).astype(int));poly=[(x,y+3*math.sin(x*.017+row)+2*math.sin(x*.071+row*.8)) for x in range(0,1020,12)];dr.polygon(poly+[(x,yy+26) for x,yy in poly[::-1]],fill=c);dr.line(poly,fill=tuple(int(k*.79) for k in c),width=2)
 for j in range(13):
  x=int(rng.integers(0,1008));h=int(rng.integers(7,18));dr.line([(x,y+6),(x+int(rng.integers(-4,10)),y+h)],fill=tuple(int(k*.86) for k in c),width=1)
atlas.paste(cl,(8,776));atlas.paste(cl.crop((0,0,1,240)).resize((8,240)),(0,776));atlas.paste(cl.crop((1007,0,1008,240)).resize((8,240)),(1016,776))
out=ROOT/('assets/world/coast-campus-dusk-atlas.webp' if dusk else 'assets/world/coast-campus-atlas.webp');atlas.save(out,'WEBP',quality=93,method=6);print(out.stat().st_size)
