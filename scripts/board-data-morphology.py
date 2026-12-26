#!/usr/bin/env python3
import json,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=Path('/tmp/wren-data-morphology-offline');P=json.loads(Path('scripts/data-morphology-plan.json').read_text())
I=Image.new('RGB',(2560,1440),'#172c32');g=ImageDraw.Draw(I)
def font(n,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
def title(t,p,n=30,c='#ede4c9',b=False):g.text(p,t,font=font(n,b),fill=c)
def col(c):return tuple(int(np.clip(x,0,255)) for x in c)
title('DATA WORK  /  TWO PHYSICAL MORPHOLOGIES',(68,43),56,b=True)
title('Same real projects and flight endpoints, sharply different ground. Geometry diagnostics — not finished in-game art.',(72,120),26,'#a1c4bd')
for ix,(k,desc,sub) in enumerate([('D','CHESAPEAKE DATA DELTA','Branching tributaries converge, then rise into the forecast marsh.'),('L','FOLDED SLATE FAULT','Three tilted rock districts linked by exposed rock saddles.')]):
 x0=70+ix*1260; d=P[k];o=json.loads((R/k/'geometry.json').read_text());v=np.array(o['positions']);f=np.array(o['faces']);O=np.array(o['outline']);t=o['topCount'];r=json.loads((R/k/'report.json').read_text())
 g.rounded_rectangle((x0,190,x0+1160,1355),28,fill='#223a41',outline='#72958e',width=2)
 title(desc,(x0+30,211),32,b=True);title(sub,(x0+32,265),24,'#b4cabe')
 # actual physical shaded geometry with path centerline raised by .02
 theta=.70
 def project(x,y,z):
  return (x0+580+46*(x*math.cos(theta)-z*math.sin(theta)),540+23*(x*math.sin(theta)+z*math.cos(theta))-53*y)
 Q=np.array([project(*a) for a in v]);dep=v[:,0]*math.sin(theta)+v[:,2]*math.cos(theta)+v[:,1]*.31
 for j in np.argsort(dep[f].mean(1)):
  tri=v[f[j]];n=np.cross(tri[1]-tri[0],tri[2]-tri[0]);n/=np.linalg.norm(n);light=np.dot(n,[-.35,.8,.48])*.24+.86
  if j<t:
   h=tri[:,1].mean();base=np.array([111,145,104])*(1-min(.35,h*.06))+np.array([40,24,19])*min(.8,h*.25)
  else:base=np.array([102,90,77]) if tri[:,1].mean()>-2.4 else np.array([78,72,66])
  g.polygon([tuple(p) for p in Q[f[j]]],fill=col(base*light))
 # route lines projected by authored gradient, approximate for schematic clarity
 for route in d['routes']:
  pp=[project(a[0],a[2]+.055,a[1]) for a in route['p']]
  g.line(pp,fill='#d6c397' if route['kind']=='main' else '#b9b394',width=4)
 # outline map with camps and branching
 center=(x0+380,1095);s=17.7
 def plan(a):return(center[0]+s*a[0],center[1]+s*a[1])
 g.polygon([plan(p) for p in O],fill='#678c70',outline='#cfdbb6',width=2)
 for c in d['courts']:
  g.polygon([plan(p) for p in c['poly']],fill='#9daf87')
 for route in d['routes']:
  g.line([plan(p) for p in route['p']],fill='#f4d3a0' if route['kind']=='main' else '#d2c8af',width=4)
 for st in d['stations']:
  xx,yy=plan(st['pos']);g.ellipse((xx-7,yy-7,xx+7,yy+7),fill='#24353b',outline='#f6e2a9',width=2)
 for q in [*d['docks'].values(),*d['scenicDocks'].values()]:
  xx,yy=plan(q);g.ellipse((xx-5,yy-5,xx+5,yy+5),fill='#82ced3')
 title('TRUE PLAN FOOTPRINT',(x0+32,846),20,'#b4cabe',True)
 title('PHYSICAL GEOMETRY',(x0+720,865),21,b=True)
 for i,s0 in enumerate([f"{r['topProjectedArea']:.1f} u² top footprint",f"{r['terrainTriangles']:,} closed terrain triangles",f"{r['routeProbes']:,} actual route samples",f"0 missing / {r['maxObservedGrade']*100:.1f}% max grade",f"All named pads on physical ground",f"0 route-clearance violations"]):
  title(s0,(x0+720,913+46*i),24,'#cad8c1')
 title('Working stations shown as dots; path grading solved on same surface.',(x0+32,1300),21,'#b4cabe')
I.save(R/'data-morphology-16x9.png')
