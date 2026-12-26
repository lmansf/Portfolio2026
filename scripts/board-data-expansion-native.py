import pathlib, numpy as np,json,math
from PIL import Image,ImageDraw,ImageFont
from collections import Counter
P=pathlib.Path('/tmp/wren-data-expansion-study')
im=Image.new('RGB',(1920,1080),'#14212a');d=ImageDraw.Draw(im)
def f(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
d.text((26,16),'Data districts · actual sampled terrain geometry',font=f(39),fill='white')
d.text((26,66),'Native blockout, not gameplay • shared scale • courtyard extent in pale outline • original-size project footprint in gold',font=f(20),fill='#ccd4d3')
# project labels are explicit, not art; physical support/docks integration is pending.
labels={'fraud':'Fraud city','owl-park-pipeline':'Owl Park pipeline','roll-call':'Roll Call','rfm':'Member mosaic','nowcast':'Nowcast','patch-board':'Patch Board','attendance':'Forecast','usl':'USL arena'}
for i,ID in enumerate('AB'):
 Q=np.load(P/(ID+'-native-top.npz'));V=Q['vertices'];F=Q['faces'];plan=json.loads((P/(ID+'-plan.json')).read_text());x0=25+i*960;cx=x0+450;cy=480;scale=10.65
 d.text((x0,108),f'{ID}  {plan["name"]}',font=f(30),fill='white')
 # Ground mesh, isometric presentation; y gently amplified for legible blockout.
 def proj(p):
  x,y,z=np.asarray(p).T;return np.column_stack([cx+scale*(x-.39*z),cy+scale*(.47*x+.69*z-2.2*y)])
 def depth(p):
  return (-.39*p[:,0]+p[:,2]+.20*p[:,1])
 # skirts at boundary, correct topology includes all inner ravines.
 edges=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1)
 E,C=np.unique(edges,axis=0,return_counts=True)
 E=E[C==1]
 for a,b in sorted(E,key=lambda e: depth(V[e]).mean()):
  va,vb=V[a],V[b];ba=va.copy();bb=vb.copy();ba[1]-=4.4;bb[1]-=4.4
  coords=proj([va,vb,bb,ba]);col='#6b6755' if b%3 else '#79735e';d.polygon([tuple(x)for x in coords],fill=col)
 for ix in np.argsort(depth(V[F].mean(1))):
  face=V[F[ix]];h=face[:,1].mean();col=(round(83+max(0,h)*28),round(113+max(0,h)*25),round(92+max(0,h)*13))
  if h<-.10:col=(55,111,126)
  # native visual top, tiny relief on the coastal shelves
  d.polygon([tuple(x)for x in proj(face)],fill=col)
 def at(p):return tuple(proj([[p[0],p[2]+.07,p[1]]])[0])
 for road in plan['roads']:d.line([at(q)for q in road],fill='#d6c99c',width=5,joint='curve')
 for id,(x,z,h,rx,rz) in plan['courts'].items():
  t=np.linspace(0,math.tau,80);poly=np.column_stack([x+rx*.72*np.cos(t),h+np.zeros_like(t)+.1,z+rz*.72*np.sin(t)])
  d.line([tuple(p)for p in proj(poly)],fill='#b8b68a',width=2)
  rad=3.65 if id=='fraud' else 1.1
  poly=np.column_stack([x+rad*np.cos(t),h+np.zeros_like(t)+.15,z+rad*np.sin(t)])
  d.polygon([tuple(p)for p in proj(poly)],fill='#efcf86',outline='#443e27')
  px,py=at([x,z,h]);tt=labels[id];tw=d.textlength(tt,font=f(17));d.rounded_rectangle((px-tw/2-5,py-30,px+tw/2+5,py-6),radius=4,fill='#16222b');d.text((px-tw/2,py-29),tt,font=f(17),fill='white')
 # waterfall headwater envelope and bridge, anchor identical to K.
 d.line([at(q) for q in plan['channel']],fill='#6eb8c1',width=10,joint='curve')
 d.line([at([3.38,-2.75,1.05]),at([6.14,-2.7,1.55])],fill='#e3bd78',width=7)
 px,py=at(plan['arrival']);d.ellipse((px-5,py-5,px+5,py+5),fill='white');d.text((px+8,py-10),'Arrival',font=f(18),fill='white')
 m=plan['metrics'];d.text((x0,880),f'{m["footprint"]:.0f} u² land  ·  {m["publicUsable"]:.0f} u² predicted public dry area',font=f(23),fill='white')
 d.text((x0,918),f'{m["minProjectCenterDistance"]:.1f} u minimum project-center spacing  ·  {m["maxRoadGrade"]*100:.1f}% peak authored road grade',font=f(19),fill='#ced9d8')
 d.text((x0,950),f'{m["triangles"]:,} native top triangles before production LOD / support',font=f(18),fill='#ced9d8')
d.text((25,1020),'Current Data: 230 u² • Home Living Wing: 1,870 u² • both candidates sized for original-scale, distinct project worlds',font=f(22),fill='#d0c6ab')
im.save(P/'Data-expansion-isometric-16x9.jpg',quality=94)
