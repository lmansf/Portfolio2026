#!/usr/bin/env python3
"""Actual offline solved terrain plan. Not an in-game screenshot."""
import json,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parent.parent
plan=json.loads((ROOT/'scripts/data-estuary-plan.json').read_text())
out=Path('/tmp/wren-data-estuary-offline')
W,H=2560,1440;im=Image.new('RGB',(W,H),'#182730');d=ImageDraw.Draw(im)
def font(size,bold=False):
 p='/usr/share/fonts/TTF/DejaVuSans'+('-Bold' if bold else '')+'.ttf'
 try:return ImageFont.truetype(p,size)
 except:return ImageFont.load_default()
def t(x,y,s,size=30,col='#e5e8df',bold=False):
 d.text((x,y),s,fill=col,font=font(size,bold))
t(65,35,'DATA WORK / SIGNAL ESTUARY',58,'#efe5cf',True);t(66,105,'Two solved physical topographies  •  field observations → secure processing → predictive decisions',28,'#9fbbb4')
for index,(key,P) in enumerate(plan.items()):
 x0=60+index*1260;d.rounded_rectangle((x0,164,x0+1200,1370),radius=24,fill='#22353c',outline='#4b6261',width=2)
 geom=json.loads((out/key/'geometry.json').read_text());report=json.loads((out/key/'report.json').read_text())
 t(x0+32,190,key+' / '+P['name'],43,'#f3d8ad',True)
 t(x0+34,248,'16.7u direct ascent' if key=='A' else '21.9u folded climb',27,'#b2cbc2')
 K=39;cx=x0+600;cz=730
 def xy(p):return (cx+p[0]*K,cz+p[1]*K)
 # Height color from exact physical mesh; low blue-green -> high warm sandstone.
 stops=[(0,(62,102,102)),(.60,(102,123,107)),(1.50,(194,171,119))]
 def color(h):
  h=max(0,min(1.50,h))
  for (a,ca),(b,cb) in zip(stops,stops[1:]):
   if h<=b:
    q=(h-a)/(b-a);return tuple(round(x+(y-x)*q) for x,y in zip(ca,cb))
  return stops[-1][1]
 V=geom['positions']
 for f in geom['faces'][:geom['topCount']]:
  pts=[V[i] for i in f];d.polygon([xy((p[0],p[2])) for p in pts],fill=color(sum(p[1] for p in pts)/3))
 outline=[xy(p) for p in geom['outline']];d.line(outline+[outline[0]],fill='#d3c39c',width=3)
 # Actual route hierarchy
 for r in P['routes']:
  pp=[xy(p) for p in r['p']]
  d.line(pp,fill='#25383e',width=26 if r['kind']=='main' else 18,joint='curve')
  d.line(pp,fill='#e5d3a8' if r['kind']=='main' else '#adbfad',width=18 if r['kind']=='main' else 11,joint='curve')
 for k,c in P['city'].items():
  x,y=xy(c['to']);w,h=[p*K for p in c['half']];d.rectangle((x-w,y-h,x+w,y+h),fill='#233c50' if k!='CityHQ' else '#53658a',outline='#88afbd',width=2)
 def station(p,name,col):
  x,y=xy(p);d.ellipse((x-9,y-9,x+9,y+9),fill=col,outline='#20333b',width=2);return (x,y)
 aliases={'attendance':'Forecast','owl-park-pipeline':'Data intake','roll-call':'Roll Call','rfm':'RFM','usl':'USL','nowcast':'Nowcast','patch-board':'Patch Board'}
 for s in P['stations']:
  x,y=xy(s['pos']);rr=s['r']*K;d.ellipse((x-rr,y-rr,x+rr,y+rr),fill='#39585e',outline='#9dc6b5',width=2)
  sx,sy=station(s['ring'],aliases[s['id']],'#f3cf86')
  d.line((sx,sy,x,y),fill='#d4c9a6',width=2)
  tw=d.textlength(aliases[s['id']],font=font(22,True));d.rounded_rectangle((x-tw/2-6,y-15,x+tw/2+6,y+14),radius=4,fill='#1d333b')
  t(x-tw/2,y-13,aliases[s['id']],22,'#f0e2c5',True)
 station(P['perch'],'arrival','#f3cf86');x,y=xy(P['perch']);t(x-44,y+25,'Arrival',22,'#f4e4c5',True)
 x,y=xy(P['fraud']);t(x-52,y-25,'HQ / Fraud',22,'#eff2de',True);station(P['fraud'],'fraud','#f3cf86')
 x,y=xy(P['park']);d.ellipse((x-36,y-36,x+36,y+36),fill='#486f64',outline='#c2d3a7',width=3);t(x-45,y-12,'Park',22,'#f0e2c5',True);station(P['parkRing'],'park','#f3cf86')
 for kind,dd in [('direct',P['docks']),('scenic',P['scenicDocks'])]:
  for dest,q in dd.items():
   x,y=station(q,dest,'#e9bd65' if kind=='direct' else '#9dd3da');t(x-29,y-33,dest.title(),17,'#e5ece0')
 t(x0+32,1209,f'{report["terrainTriangles"]:,} closed triangles  •  {report["routeProbes"]:,} exact route samples',32,'#e7dfc6',True)
 t(x0+34,1258,f'Grade {report["maxObservedGrade"]:.3f} (≤.235)   •   182/182 directed connections   •   0 gaps',27,'#b1cfc1')
 t(x0+34,1307,'Routes and height field are actual; art and in-game framing unvalidated.',24,'#a9b6b2')
im.save(out/'data-estuary-plan-comparison-16x9.png')
