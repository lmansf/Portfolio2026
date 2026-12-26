#!/usr/bin/env python3
"""Original 1024-square shared coastal material atlas. Top masks follow paths/courts in world space, never triangle IDs."""
import numpy as np,json,subprocess,math,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
ROOT=Path(__file__).resolve().parent.parent
D=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {harborLayout} from './assets/world/coast-harbor-layout.js';console.log(JSON.stringify(harborLayout))"],cwd=ROOT,text=True))
rng=np.random.default_rng(3902);S=1536; dusk=True; atlas=Image.new('RGB',(S,S),'#b7b29d');sz=1128; pad=12;shadow=np.asarray(Image.open(sys.argv[1]).convert('L').resize((sz,sz),Image.Resampling.BICUBIC),dtype=float)/255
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
 zz=z/hh+.035*np.sin(x*4.9)+.021*np.sin(x*9.2+z*.7);iz=np.floor(zz);xx=x/ww+.5*(iz%2)+.06*np.sin(iz*2.37)+.025*np.sin(z*10.1);ix=np.floor(xx);u=xx-ix;v=zz-iz
 # broken staggered setts with restrained stone color per piece, thin soft edge.
 hash=np.mod(np.sin(ix*127.1+iz*311.7+seed)*43758.5453,1)-.5
 corner=np.sqrt(np.maximum(0,np.abs(u-.5)-.44)**2+np.maximum(0,np.abs(v-.5)-.44)**2);seam=np.maximum(1-sm(np.minimum(np.minimum(u,1-u)*ww,np.minimum(v,1-v)*hh)/.023),sm((corner-.038)/.05))
 edge=np.exp(-np.square((v-.05)/.065))*.065
 drift=.035*np.sin(x*2.4+z*.73)+.020*np.sin(z*6.7+x*4.3)
 c=base[None,:]*(1+hash[:,None]*tone+drift[:,None]+edge[:,None]*.45);return c*(1-seam[:,None]*.38)+joint[None,:]*seam[:,None]*.38
im=np.zeros((sz,sz,3),np.uint8)
for y0 in range(0,sz,32):
 y1=min(y0+32,sz);xx,zz=np.meshgrid(np.linspace(-11.4,14.9,sz),np.linspace(-18.1,9.1,sz)[y0:y1]);p=np.column_stack([xx.ravel(),zz.ravel()]);x,z=p.T
 u=np.clip(((p[:,None,:]-A)*V).sum(2)/L2,0,1);d=np.linalg.norm(p[:,None,:]-A-u[:,:,None]*V,axis=2).min(1)
 f= .075*np.sin(x*.72+z*.51)+.045*np.sin(z*1.49-x*.32)+.018*np.sin(12*x+3*z)*np.cos(5*x-11*z)
 base=rgb([88,118,79] if dusk else [118,141,108])[None,:]*(1+f[:,None]);role=np.zeros(len(p));edge=np.exp(-((d-1.05)/.25)**2);base=base*(1-edge[:,None]*.08)+rgb([158,146,113])[None,:]*edge[:,None]*.08
 for c in D['villageCourts']:
  name=c['id'];poly=np.array(c['poly']);center=poly.mean(0);factor={'harbor-landing':.66,'signal-commons':.85,'receiving':.86,'academy':.65,'beacon':.68,'quack':.73,'robot':.73,'factory':.73,'orchard':.83,'arrival-garden':.72}.get(name,1);dist=sd(p,poly);apron=sd(p,center+(poly-center)*factor);mask=sm((.13-apron)/.22);mask*=.26 if name in ['orchard','arrival-garden','windbreak','quay-edge-bed'] else 1.;co=rgb(([174,151,112] if name in ['quack','factory','robot','receiving','receiver-east','harbor-landing'] else [182,163,125] if name in ['academy','beacon'] else [160,154,129]) if dusk else ([165,151,120] if name in ['quack','factory','robot','receiving','receiver-east','harbor-landing'] else [187,177,145] if name in ['academy','beacon'] else [164,164,143]));t=tile(x,z,.29,.22,co,.075,rgb([133,126,104]),len(name)*17);base=base*(1-mask[:,None])+t*mask[:,None];role=role*(1-mask)+.66*mask
  if 'garden' in c:
   dm=sd(p,c['garden']);gm=sm((.10-dm)/.23);plant=rgb([82,115,72] if dusk else [102,126,89])[None,:]*(1+(f*1.2)[:,None]);base=base*(1-gm[:,None])+plant*gm[:,None];role*=1-gm
  # soft stone/living verge contact at actual garden/court edges, no geometry decal
  verge=np.exp(-np.square((dist-.05)/.11))*.15;base*=1-verge[:,None]
  spec=next((b for b in D['banks'] if b['id']==name),None)
  if spec:
   chain=np.array(c['poly'])[spec['chain']];a=chain[:-1];v=np.diff(chain,axis=0);tu=np.clip(((p[:,None,:]-a)*v).sum(2)/(v*v).sum(1),0,1);bd=np.linalg.norm(p[:,None,:]-a-tu[:,:,None]*v,axis=2).min(1);sel=sm((.18-(bd-np.abs(dist)))/.12);cap=np.exp(-np.square((dist+.04)/.078))*.72*sel;base=base*(1-cap[:,None])+rgb([158,154,131])[None,:]*cap[:,None]
 road=tile(x,z,.27,.20,rgb([156,151,127]),.055,rgb([125,125,108]),39); rm=sm((.73-d)/.19);base=base*(1-rm[:,None])+road*rm[:,None];role=role*(1-rm)+.33*rm
 if dusk:
  # Real actual scene shadow map. Cool skylight fills shadow; warmer key and
  # existing signal/beacon pool are local, never an all-over yellow wash.
  sh=shadow[y0:y1].ravel();base*=1-sh[:,None]*np.array([.22,.19,.16])[None,:];base*=np.array([1.01,.99,.95])[None,:]
  for cx,cz,r in [(0,0,1.7),(-.2,-4.10,1.0),(8.40,-13.4,1.2)]:
   w=np.exp(-((x-cx)**2+(z-cz)**2)/(r*r))*.075;base+=w[:,None]*np.array([105,54,6])[None,:]
  im[y0:y1]=np.clip(base.reshape(y1-y0,sz,3),0,255).astype(np.uint8)
 else:
  # Grounding shadow from the actual workshop/academy/tower silhouettes, broad only.
  for cx,cz,rx,rz in [(-6.68,1.59,1.25,.8),(-6.18,-4.7,1.35,1.2),(.35,-10.6,1.40,1.0),(8.35,-14.05,1.15,1.15),(-.25,-4.9,1.7,1.25),(5.36,-6.13,.8,.8),(-8.8,1.2,.95,1.2),(-8.8,-5.8,.95,1.25)]:
   g=np.exp(-((x-cx)/rx)**2-((z-cz-.42)/rz)**2);base*=1-.20*g[:,None]
  im[y0:y1]=np.clip(base.reshape(y1-y0,sz,3),0,255).astype(np.uint8)
top=Image.fromarray(im); atlas.paste(top,(pad,pad))
# Replicate edge texels into 8px gutters.
atlas.paste(top.crop((0,0,1,sz)).resize((pad,sz)),(0,pad));atlas.paste(top.crop((sz-1,0,sz,sz)).resize((pad,sz)),(pad+sz,pad));atlas.paste(top.crop((0,0,sz,1)).resize((sz,pad)),(pad,0));atlas.paste(top.crop((0,sz-1,sz,sz)).resize((sz,pad)),(pad,sz+pad))
# Preserve the compact architecture swatches from the exact dusk atlas in
# their same normalized coordinates. Higher resolution allocated to the actual
# terrain chart (not repeated shader samples), and one native wall/rock strip.
old=Image.open(ROOT/'assets/world/coast-campus-dusk-atlas.webp').convert('RGB');atlas.paste(old.crop((768,0,1024,768)).resize((384,1152),Image.Resampling.LANCZOS),(1152,0))
# Actual retaining arc 7.3 units; 2.1u vertical chart. Hand-shaped dry stones
# in staggered uneven courses, physically scaled; each course has real varied
# block widths and painted recess, moss at the coping and toe. One texture read.
W,H=744,336;K=2;wall=Image.new('RGB',(W*K,H*K),(119,121,107));dr=ImageDraw.Draw(wall);r=np.random.default_rng(912);rows=9;dy=H/rows
for row in range(rows):
 y0=row*dy; x=-int(r.integers(22,55));
 while x<W:
  width=int(r.integers(32,75));j0=r.uniform(-2.4,2.4);j1=r.uniform(-2.4,2.4);pen=[(x+1.2,y0+1.7+j0*.5),(x+width-3.1,y0+1.1+j1*.5),(x+width-1.0,y0+4),(x+width-1.8,y0+dy-3.5),(x+width-4.0,y0+dy-1.2),(x+2.1,y0+dy-1.0+j0*.5),(x+.7,y0+dy*.55)];tone=1+r.uniform(-.075,.08);base=np.array([153,148,126])*tone;rgb0=tuple(np.clip(base,0,255).astype(int));dr.polygon([(round(a*K),round(b*K)) for a,b in pen],fill=rgb0);dr.line([(round((x+4)*K),round((y0+3+j0)*K)),(round((x+width-8)*K),round((y0+2+j1)*K))],fill=tuple(np.clip(base*1.10,0,255).astype(int)),width=3);dr.line([(round((x+5)*K),round((y0+dy-2)*K)),(round((x+width-8)*K),round((y0+dy-3)*K))],fill=tuple(np.clip(base*.88,0,255).astype(int)),width=3)
  # Weathered mineral strata are restrained, not noisy roughness.
  for _ in range(2):
   xx=x+r.uniform(8,max(9,width-8));yy=y0+r.uniform(6,dy-7);dr.line([(int(xx*K),int(yy*K)),(int((xx+min(14,width*.20))*K),int((yy+1.8)*K))],fill=tuple(np.clip(base*.94,0,255).astype(int)),width=1)
  x+=width
wall=wall.resize((W,H),Image.Resampling.LANCZOS);w=np.asarray(wall,dtype=float);Y,X=np.meshgrid(np.arange(H),np.arange(W),indexing='ij');m=(np.exp(-((Y-10)/25)**2)*.19+np.exp(-((Y-(H-15))/35)**2)*.11)*(0.65+.35*np.sin(X*.067+np.sin(X*.02)));w=w*(1-m[:,:,None])+np.array([106,124,87])[None,None,:]*m[:,:,None];wall=Image.fromarray(np.clip(w,0,255).astype(np.uint8));rock=old.crop((8,776,1016,1016)).resize((W,H),Image.Resampling.LANCZOS);r0=np.asarray(rock,dtype=float);g0=np.linspace(.86,.58,H)[:,None,None];r0*=g0*np.array([.98,.91,.80])[None,None,:];rock=Image.fromarray(np.uint8(np.clip(r0,0,255)))
for x,im0 in [(12,wall),(780,rock)]:
 y=1164;atlas.paste(im0,(x,y));atlas.paste(im0.crop((0,0,1,H)).resize((12,H)),(x-12,y));atlas.paste(im0.crop((W-1,0,W,H)).resize((12,H)),(x+W,y));atlas.paste(im0.crop((0,0,W,1)).resize((W,12)),(x,y-12));atlas.paste(im0.crop((0,H-1,W,H)).resize((W,12)),(x,y+H))
# Small authored almost-neutral modulation chart in white cell 10.
# Center 28px remains pure white for legacy merged materials; subtle roof
# patina on the left, aligned quiet timber grain on the right. No dark bricks,
# new map, shader or large texture allocation. Hero UVs are physical charts.
YY,XX=np.mgrid[0:168,0:168];x=XX/167;y=YY/167
roofmask=sm((.45-x)/.10)*sm(x/.06);woodmask=sm((x-.55)/.10)*sm((1-x)/.06)
patina=(.043+.028*np.sin(11*x+2*np.sin(7*y))+.020*np.sin(17*y+3*x)+.010*np.cos(41*y+11*x))
grain=(.038+.029*np.sin(104*x+1.2*np.sin(7*y))+.012*np.sin(231*x+6*y))
shade=np.clip(1-roofmask*np.maximum(0,patina)-woodmask*np.maximum(0,grain),.885,1)
tex=Image.fromarray(np.uint8(np.round(np.repeat((255*shade)[:,:,None],3,axis=2))),'RGB')
atlas.paste(tex,(1164,972))
# White 12-pixel gutters and central white stripe protect the legacy UV/mips.
out=ROOT/'assets/world/coast-harbor-atlas.webp';atlas.save(out,'WEBP',quality=94,method=6);print(out.stat().st_size)
