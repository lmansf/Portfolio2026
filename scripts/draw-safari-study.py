#!/usr/bin/env python3
"""Actual-route analytical plan, not rendered game imagery."""
import json, argparse, numpy as np,math
from PIL import Image,ImageDraw,ImageFont
ap=argparse.ArgumentParser();ap.add_argument('--grid',required=True);ap.add_argument('--study',required=True);ap.add_argument('--out',required=True)
a=ap.parse_args();m=json.load(open(a.grid));j=json.load(open(a.study))
W,H=2880,1620;BG='#102d2b';FG='#f1eadc';MUT='#b3c2ad';TEAL='#9ec9b1';GOLD='#f4b96a';RED='#d47768'
im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
B=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def txt(p,s,size=24,c=FG,b=False,anc=None):d.text(p,s,font=B(size)if b else F(size),fill=c,anchor=anc)
def dot(p,r,c,ol=None,w=1):d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=c,outline=ol,width=w)
def blend(a,b,t):return tuple(round(int(a[1+i:3+i],16)*(1-t)+int(b[1+i:3+i],16)*t)for i in (0,2,4))
txt((130,55),'ROSESTONE  /  FIELD EXPEDITION',57,b=True)
txt((130,136),'A passenger’s journey from the forest edge to the habitat outlook',31,MUT)
txt((2750,72),'SPATIAL STUDY  •  NOT GAME RENDER',25,GOLD,True,'ra')
ox,oy,k=840,1018,34;P=lambda x,z:(ox+x*k,oy-z*k)
grid=np.array(m['grid'])
for x,z,h in grid:
 px,py=P(x,z);c=('#355848' if h<.02 else '#3f6351' if h<.15 else '#59775d' if h<.45 else '#729071' if h<.95 else '#9ba47d')
 d.rectangle((px-4.7,py-4.7,px+4.7,py+4.7),fill=c)
for path in m['paths']+[m['walk']]:d.line([P(*p)for p in path],fill='#acb08b',width=5,joint='curve')
road=np.array(m['road']);start=np.argmin(np.linalg.norm(road-[-1.2,3.6],axis=1));road=np.vstack([road[start:],road[:start],road[start:start+1]])
S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(road,axis=0),axis=1))];t=(S[:-1]+S[1:])/.72/2
crests=[(0,8.1,.186),(25.9,56.5,.4),(61,82,.4)]
def height(t):
 for lo,hi,h in crests:
  if lo<t<hi:return h*math.sin(math.pi*(t-lo)/(hi-lo))**2
 return 0
d.line([P(*p)for p in road],fill='#213631',width=23,joint='curve')
for i,p in enumerate(road[:-1]):d.line([P(*p),P(*road[i+1])],fill=blend('#b4a48a',GOLD,height(t[i])/.4),width=15)
for r in m['rooms']:
 c=P(*r['center']);dot(c,r['core']*k,None,'#83ae91',3)
for label,p in [('IT / POS',[-5.28,1.51]),('Zoo',[-1.3,5.01]),('Esports',[3.38,4.03]),('Archive',[-3.7,-4.51]),('Post House',[2.52,-5.05])]:
 x,y=P(*p);d.rectangle((x-9,y-9,x+9,y+9),fill='#d6c3a0',outline=BG,width=2);txt((x,y-19),label,20,FG,True,'ms')
for sc in j['modes']['B']['screens']:
 q=np.asarray(sc['xz']);u=np.asarray(sc['tangent']);v=np.array([-u[1],u[0]])
 points=[P(*(q+1.55*math.cos(t)*u+.75*math.sin(t)*v))for t in np.linspace(0,2*math.pi,40)]
 d.polygon(points,fill='#203f32',outline='#759a6e',width=3)
 for r in [-.7,0,.7]:
  c=P(*(q+u*r));dot(c,12,'#759a6e','#385d45',2)
for i,sc in enumerate(j['modes']['B']['scenes'],1):
 q=P(*sc['xz']);dot(q,28,RED if i==3 else GOLD,BG,4);txt(q,str(i),25,BG,True,'mm')
x,y=P(*road[0]);d.polygon([(x+10,y-12),(x-17,y),(x+10,y+12)],fill=FG);txt((x,y+30),'LAP START',18,FG,True,'mt')
# legend
for i,(c,s)in enumerate([(GOLD,'Proposed gentle crest'),('#b4a48a','Protected level lane'),('#759a6e','Planted screen envelope')]):
 x=160+i*425;y=1493;d.line([(x,y),(x+50,y)],fill=c,width=10);txt((x+64,y-12),s,19,MUT)
xx=1665;txt((xx,226),'FIVE REVEALS',27,TEAL,True)
items=[('Canopy station','Camera trap glimpse beneath a layered woodland canopy.'),('Field operations','Authentic zoo operations / Safari compound reveal.'),('Cherry glade','Fictional invasive cherry tree; birds and seed clue.'),('Wet meadow','Seasonal habitat texture, purposeful architectural backdrop.'),('Habitat outlook','Open habitat panorama and return to the Zoo story.')]
for i,(sc,item)in enumerate(zip(j['modes']['B']['scenes'],items),1):
 y=300+(i-1)*145;txt((xx,y),f'{i:02d}',32,RED if i==3 else GOLD,True);txt((xx+83,y),item[0],34,FG,True);txt((2750,y+4),f'{sc["t"]:.1f}s',29,TEAL,True,'ra');txt((xx+83,y+53),item[1],23,MUT)
txt((xx,1040),'LOCKED ANALYTICAL CONE TEST',27,TEAL,True)
for i,(name,bold)in enumerate([('A',False),('B',True)]):
 y=1100+i*57;txt((xx,y),'Route '+name,30,FG,bold);txt((xx+320,y),f'{j["modes"][name]["conceal"]*100:.1f}% hidden',30,GOLD if bold else MUT,bold);txt((2750,y),'100% reveal',30,TEAL if bold else MUT,bold,'ra')
# profile
x1,x2=xx,2750;y0=1390
d.line([(x1,y0),(x2,y0)],fill='#738d80',width=2)
ts=np.linspace(0,j['seconds'],500);points=[(x1+t/90*(x2-x1),y0-height(t)*230)for t in ts]
d.polygon([(x1,y0)]+points+[(x2,y0)],fill='#4a5c42');d.line(points,fill=GOLD,width=4,joint='curve')
for t in [0,20,40,60,80]:
 x=x1+t/90*(x2-x1);d.line([(x,y0),(x,y0+10)],fill=MUT,width=2);txt((x,y0+14),str(t)+'s',20,MUT,False,'mt')
txt((xx,1463),'88.2s nominal  •  XZ lane retained  •  10% crest grade cap',23,MUT)
txt((130,1567),'Analytical proxy on archived actual terrain and ride geometry. Verify all physical visibility, accessible paths and phone pacing in the game.',21,'#99aaa1')
im.save(a.out)
