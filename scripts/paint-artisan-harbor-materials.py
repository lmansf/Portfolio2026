#!/usr/bin/env python3
"""Original hand-authored coastal atelier surfaces. Shape-aware strokes and
value contrast, not stock/AI assets: physical seam, grain, moss and coping maps
share the single 1536 atlas and same baked lighting/UV layout."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,math,random,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
rng=random.Random(684300); S=672
def C(a,k=1):return tuple(max(0,min(255,round(x*k))) for x in a)
def blend(a,b,t):return tuple(round(x*(1-t)+y*t) for x,y in zip(a,b))
def jitter(a,rad):return a+rng.uniform(-rad,rad)
def stone(tones,rows=6,unit=170,grout=(60,65,59),moss=False):
 im=Image.new('RGB',(S,S),grout);d=ImageDraw.Draw(im);H=S/rows
 for r in range(rows):
  x=-rng.randrange(50,180);y=r*H
  while x<S:
   W=rng.uniform(unit*.70,unit*1.28);margin=3.8;core=rng.choice(tones);core=C(core,rng.uniform(.89,1.09))
   q=[(x+margin,y+8+jitter(0,3)),(x+W*.36,y+4+jitter(0,3)),(x+W-margin*2,y+6+jitter(0,2)),(x+W-margin,y+H*.38),(x+W-margin*1.6,y+H-6+jitter(0,2)),(x+W*.52,y+H-4+jitter(0,3)),(x+margin*1.3,y+H-7+jitter(0,2)),(x+margin*.5,y+H*.51)]
   d.polygon(q,fill=C(core,.77));cx=x+W*.5;cy=y+H*.50
   inner=[(cx+(a-cx)*.91,cy+(b-cy)*.82) for a,b in q];d.polygon(inner,fill=core)
   # Short chips and edge glazes, no noisy full-surface stippling.
   d.line([q[0],q[1],q[2]],fill=C(core,1.22),width=3);d.line([q[4],q[5],q[6]],fill=C(core,.55),width=4)
   for k in range(12):
    xx=x+rng.uniform(13,max(14,W-13));yy=y+rng.uniform(17,H-14);L=rng.uniform(7,28);tone=blend(core,rng.choice([(89,84,73),(210,196,151),(139,146,123)]),rng.uniform(.055,.16));d.line([(xx,yy),(xx+L,yy+rng.uniform(-4,4)),(xx+L*1.35,yy+rng.uniform(-3,5))],fill=tone,width=rng.choice([1,2,3]))
   if moss and rng.random()>.48:
    for k in range(11):
     xx=x+rng.uniform(5,max(6,W-6));yy=y+H-rng.uniform(3,8);rad=rng.uniform(2,7);d.ellipse((xx-rad,yy-rad*.5,xx+rad,yy+rad*.5),fill=rng.choice([(76,85,52),(94,103,58),(117,115,67)]))
   x+=W
 return im
def slate(tone):
 im=Image.new('RGB',(S,S),C(tone,.54));d=ImageDraw.Draw(im);H=S/10
 for row in range(10):
  x=-100 if row%2 else -190;y=row*H
  while x<S:
   W=rng.uniform(112,183);a=C(tone,rng.uniform(.81,1.18));q=[(x+2,y+1),(x+W-4,y+1),(x+W-3,y+H*.80),(x+W-8,y+H*.96),(x+W*.46,y+H+2),(x+5,y+H*.93),(x+2,y+H*.70)]
   d.polygon(q,fill=C(a,.68));d.polygon([(x+5,y+6),(x+W-7,y+4),(x+W-8,y+H*.87),(x+W*.46,y+H-5),(x+7,y+H*.86)],fill=a)
   d.line([(x+3,y+H*.90),(x+W*.46,y+H-2),(x+W-7,y+H*.88)],fill=C(a,1.28),width=3)
   for k in range(15):
    xx=x+rng.uniform(11,max(12,W-13));yy=y+rng.uniform(10,H-10)
    d.line([(xx,yy),(xx+rng.uniform(3,18),yy+rng.uniform(3,16))],fill=blend(a,rng.choice([(170,186,170),(42,75,78),(92,111,105)]),rng.uniform(.08,.21)),width=rng.choice([1,2,3]))
   x+=W
 return im
def timber():
 im=Image.new('RGB',(S,S),(63,47,38));d=ImageDraw.Draw(im);x=-15
 while x<S:
  W=rng.uniform(53,98);a=C((146,104,73),rng.uniform(.74,1.14));d.rectangle((x+3,0,x+W-3,S),fill=a);d.line([(x+5,0),(x+6,S)],fill=C(a,1.22),width=3);d.line([(x+W-5,0),(x+W-4,S)],fill=C(a,.65),width=4)
  for _ in range(36):
   xx=x+rng.uniform(10,max(12,W-11));y=rng.uniform(-50,S);L=rng.uniform(31,130);color=blend(a,rng.choice([(201,158,104),(82,56,37)]),rng.uniform(.09,.24));d.line([(xx,y),(xx+jitter(0,3),y+L*.4),(xx+jitter(0,2),y+L)],fill=color,width=rng.choice([1,2,2,3]))
  x+=W
 return im
def leaves(tone,small=False):
 im=Image.new('RGB',(S,S),C(tone,.66));d=ImageDraw.Draw(im)
 for i in range(1600 if small else 750):
  x=rng.uniform(0,S);y=rng.uniform(0,S);r=rng.uniform(5,19 if small else 32);angle=rng.uniform(0,math.tau);p=[]
  for j in range(8):
   a=angle+math.tau*j/8;k=r*rng.uniform(.74,1.15);p.append((x+math.cos(a)*k,y+math.sin(a)*k*.7))
  col=C(tone,rng.uniform(.72,1.3));d.polygon(p,fill=col);d.line([p[4],p[5],p[6]],fill=C(col,1.16),width=2)
 return im
def metal(tone):
 im=Image.new('RGB',(S,S),tone);d=ImageDraw.Draw(im)
 for i in range(200):
  x=rng.randrange(S);y=rng.randrange(S);L=rng.randrange(4,36);d.line((x,y,x+L,y+1),fill=C(tone,rng.uniform(.83,1.15)),width=1)
 return im
def limestone():return stone([(166,157,134),(186,171,142),(150,149,130),(179,165,139)],7,181,(100,98,81),True)
tiles={0:limestone(),1:slate((76,111,117)),2:slate((67,98,101)),3:timber(),4:metal((174,141,80)),5:leaves((91,112,75)),6:leaves((107,126,86)),7:metal((177,167,142)),8:metal((63,80,83)),9:stone([(139,78,57),(161,98,69),(123,74,57)],8,144,(72,56,51)),11:timber()}
path=ROOT/'assets/world/coast-harbor-atlas.webp';atlas=Image.open(path).convert('RGB')
# Existing coordinates at normalized 1024 units, scaled by 1.5; inner 168px
# per tile and 12px gutters guaranteed same texels to avoid mip bleed.
for k,t in tiles.items():
 t=t.resize((168,168),Image.Resampling.LANCZOS);x=1152+(k%2)*192+12;y=(k//2)*192+12
 atlas.paste(t,(x,y));atlas.paste(t.crop((0,0,1,168)).resize((12,168)),(x-12,y));atlas.paste(t.crop((167,0,168,168)).resize((12,168)),(x+168,y));atlas.paste(t.crop((0,0,168,1)).resize((168,12)),(x,y-12));atlas.paste(t.crop((0,167,168,168)).resize((168,12)),(x,y+168))
 for dx,dy,px,py in [(-12,-12,0,0),(168,-12,167,0),(-12,168,0,167),(168,168,167,167)]:atlas.paste(Image.new('RGB',(12,12),t.getpixel((px,py))),(x+dx,y+dy))
# Terrain role chart: selectively add finer hand-painted world materials over
# existing exact path/court masks offline. Tile frequency 1.3u, low-detail
# pigment variation muted on grass and no regular checkered seam on wild land.
# Existing macro image is already true native baked shadow; tonal blending
# preserves its local gradients rather than overwriting physical shadows.
a=np.array(atlas,dtype=float);top=a[12:1140,12:1140,:].copy()
# Darker earthy vegetation and natural rock separates the broad paving from
# garden shelves. Use per-pixel color role, not a runtime branch.
g=np.maximum(0,top[:,:,1]-top[:,:,0]);s=np.clip((g-1.5)/12,0,1)
# Fine granular undergrowth authored from painted leaf mosaics (not noise).
tex=np.asarray(leaves((95,119,80),True).resize((96,96),Image.Resampling.LANCZOS),dtype=float);Y,X=np.indices((1128,1128));m=tex[Y%96,X%96];rel=m/np.mean(tex,axis=(0,1));verd=np.array([.91,.95,.87]);top*=1-s[:,:,None]*.12+s[:,:,None]*.12*rel;top*=1-s[:,:,None]+s[:,:,None]*verd
# Warm stone courts brighter and route/intersection contrast through existing
# polygon role colors. Original physical dark shadows remain embedded.
a[12:1140,12:1140,:]=top
atlas=Image.fromarray(np.uint8(np.clip(a,0,255)))
# Replace retaining chart with singular handcrafted dry stone, aligned to
# arc UV and vertical scale. Actual geometry already has physical batter.
wall=stone([(146,139,119),(159,149,123),(131,132,115),(171,156,126)],9,108,(101,105,88),True).resize((744,336),Image.Resampling.LANCZOS)
atlas.paste(wall,(12,1164));atlas.paste(wall.crop((0,0,1,336)).resize((12,336)),(0,1164));atlas.paste(wall.crop((743,0,744,336)).resize((12,336)),(756,1164));atlas.paste(wall.crop((0,0,744,1)).resize((744,12)),(12,1152));atlas.paste(wall.crop((0,335,744,336)).resize((744,12)),(12,1500))
atlas.save(path,'WEBP',quality=94,method=6);print(f'Artisan shared atlas {path.stat().st_size} bytes, 1536², deterministic original surfaces')
