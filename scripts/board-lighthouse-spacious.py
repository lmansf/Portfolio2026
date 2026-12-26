"""Actual indexed native mesh layout board. No game/render claims."""
import json
from PIL import Image,ImageDraw,ImageFont
q=json.load(open('/tmp/wren-lighthouse-space-geometry.json'));bg='#192b2e';fg='#f0e2c2';mut='#b6c7ba';F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';f=lambda n:ImageFont.truetype(F,n);r=lambda n:ImageFont.truetype(R,n);im=Image.new('RGB',(1920,1080),bg);d=ImageDraw.Draw(im)
d.text((44,30),'LIGHTHOUSE  /  Three working courtyards, one living island',font=f(39),fill=fg);d.text((46,83),'Actual native triangles at common world scale; original exhibit sizes retained. Indexed terrain proof, not gameplay or finished art.',font=r(24),fill=mut)
roles={0:'#6d9380',1:'#c4b48b',2:'#a7b895',3:'#919c85',8:'#7d8675'};labels={'quack-query':'Quack Query','software-factory':'Software Factory','learning-labs':'Learning Labs','lighthouse':'Lighthouse','crew':'Crew Workyard','loom':'Signal Loom'};colors={'quack-query':'#f0c16f','software-factory':'#f5a276','learning-labs':'#b2cee3','lighthouse':'#e4efdc','crew':'#dfb5e7','loom':'#92d2d0'}
for i,(mode,title) in enumerate([('old','CURRENT | crowded'),('fan','A | COASTAL FAN · selected'),('longshore','B | LONGSHORE · alternative')]):
 x0=36+i*630;y0=147;w=605;h=755;d.rounded_rectangle((x0,y0,x0+w,y0+h),18,fill='#22373a',outline='#4d6968',width=2);d.text((x0+20,y0+16),title,font=f(25),fill=fg);P=q['positions'][mode];I=q['faces'];rr=q['roles'];l=q['layouts'][mode];scale=7.6;centre=(x0+w/2,y0+204);xy=lambda x,z:(centre[0]+x*scale,centre[1]+z*scale)
 for j,k in enumerate(rr):
  if k not in roles:continue
  idx=I[3*j:3*j+3];d.polygon([xy(P[t*3],P[t*3+2]) for t in idx],fill=roles[k])
 for route in l['villageRoutes']:d.line([xy(p[0],p[1]) for p in route['p']],fill='#e8d8ae',width=3,joint='curve')
 ss=[(s['id'],s['pos'][0],s['pos'][1]) for s in l['villageStations']]+[('crew',*l['villageRobot'][:2]),('loom',0,0)]
 for k,x,z in ss:
  xx,yy=xy(x,z);col=colors[k];d.rectangle((xx-scale,yy-scale,xx+scale,yy+scale),fill='#2b4547',outline=col,width=2);d.ellipse((xx-3,yy-3,xx+3,yy+3),fill=col)
  if mode!='old':
   label='Factory' if k=='software-factory' else labels[k];dx=12;dy=-20 if k!='loom' else 11
   if k in ('quack-query','lighthouse'):dx=-int(d.textlength(label,font=r(17)))-12
   if k=='learning-labs':dx=9;dy=-24
   if k=='software-factory':dy=-28
   d.text((xx+dx,yy+dy),label,font=r(17),fill=fg,stroke_width=2,stroke_fill='#22373a')
 for p in [l['villagePerch'],*l['villageDocks'].values(),*l['villageScenicDocks'].values()]:
  xx,yy=xy(*p[:2]);d.ellipse((xx-5,yy-5,xx+5,yy+5),outline='#93d4e1',width=2)
 if mode=='old':
  d.text((x0+25,y0+320),'CURRENT LOWER VILLAGE  /  enlarged inset',font=f(20),fill=mut);cx=x0+w/2;cy=y0+485;sc=24;xy2=lambda x,z:(cx+x*sc,cy+z*sc)
  for j,k in enumerate(rr):
   if k not in roles:continue
   idx=I[3*j:3*j+3];zv=[P[t*3+2] for t in idx]
   if min(zv)<-3.4 or max(zv)>7.8:continue
   d.polygon([xy2(P[t*3],P[t*3+2]) for t in idx],fill=roles[k])
  for k,x,z in ss:
   if z<-3.4:continue
   xx,yy=xy2(x,z);d.rectangle((xx-sc,yy-sc,xx+sc,yy+sc),fill='#2b4547',outline=colors[k],width=3);label={'quack-query':'Query','software-factory':'Factory','crew':'Crew','loom':'Loom'}.get(k,k);d.text((xx+8,yy-22),label,font=f(16),fill=fg,stroke_width=2,stroke_fill=bg)
  d.text((x0+24,y0+h-48),'208.5 u² native top · Factory/Crew 3.52u apart',font=r(19),fill=mut)
 else:
  s=json.load(open('/tmp/wren-lighthouse-space-'+mode+'.json'));d.text((x0+24,y0+h-73),f"{s['topArea']:,.0f} u² native top  •  {s['publicArea']:,.0f} u² public",font=f(21),fill=fg);d.text((x0+24,y0+h-44),f"Factory/Crew {s['sep']['crew-factory']:.1f}u  •  Query/Crew {s['sep']['query-crew']:.1f}u",font=r(20),fill=mut)
d.text((44,928),'Same scale above: 10u',font=r(22),fill=mut);d.line((302,943,378,943),fill='#e6d1a6',width=4);d.text((410,928),'Three separate open stone courts, unscaled real projects; upper Beacon/Academy and ridge route remain exact.',font=r(22),fill=fg)
d.text((44,967),'Route/shoulder probes: Fan 10,929 / Longshore 10,788 · no unsupported route samples. Full game camera, flight & device tests still pending.',font=r(22),fill=mut)
d.text((44,1006),'Blue circles = arrivals/docks; paths shown as exact centerlines. Rooted walls/planting and art refinements remain local studies.',font=r(21),fill=mut)
im.save('/tmp/wren-lighthouse-spacious-native-comparison-16x9.png')
