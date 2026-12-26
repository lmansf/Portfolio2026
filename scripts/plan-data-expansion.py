#!/usr/bin/env python3
"""Native geometry study, exact 8056/K headwater anchors preserved.
Mesh studies only: no runtime integration, art or game score."""
import json, math, pathlib, numpy as np
from scipy.ndimage import gaussian_filter, binary_fill_holes, label, distance_transform_edt
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFont
ROOT=pathlib.Path(__file__).resolve().parents[1]
old=json.loads((ROOT/'scripts/data-morphology-plan.json').read_text())['G']
# Each court is a spatially distinct outdoor room; h = court deck datum.
names={'fraud':'Fraud / processing city','owl-park-pipeline':'Owl Park data intake','roll-call':'Roll Call / blue spring','rfm':'Member mosaic','nowcast':'Nowcast observatory','patch-board':'Patch Board watchpost','attendance':'Forecast + Tomorrow Park','usl':'USL / match-day arena'}
def design(id, name, courts, arrival, hub, roads, docks, channel, reserves):
 return dict(id=id,name=name,courts=courts,arrival=arrival,hub=hub,roads=roads,docks=docks,channel=channel,reserves=reserves)
# [x,z,height,rx,rz] radii are rock/green room, NOT scaled project props.
A=design('A','Tributary Districts',{
'fraud':[-9,2,.48,8,7],'owl-park-pipeline':[-12,20,.10,8,8],'roll-call':[12,20,.1,8,8],
'rfm':[-23,5,.65,8,9],'nowcast':[-19,-14,1.25,8,8],'patch-board':[-3,-21,1.55,8,7],
'attendance':[4.55,-5.7,1.5,8,8],'usl':[19,7,.85,8,8]},[0,29,.05],[.3,9,.38],
[
[[-.3,28,.05],[.2,22,.1],[.1,15,.22],[.3,9,.38],[-5,5,.48],[-9,2,.48]],
[[.2,22,.1],[-6,22,.1],[-12,20,.1]],[[.2,22,.1],[6,22,.1],[12,20,.1]],
[[-9,2,.48],[-15,5,.57],[-23,5,.65]], [[-23,5,.65],[-25,-2,.88],[-22,-9,1.10],[-19,-14,1.25]],
[[-19,-14,1.25],[-12,-19,1.4],[-3,-21,1.55]],
[[-3,-21,1.55],[5,-19,1.55],[9,-13,1.5],[8,-9,1.5],[4.55,-5.7,1.5]],
[[.3,9,.38],[5,7,.4],[10,7,.55],[19,7,.85]],
[[19,7,.85],[14,1,1.1],[9,-1,1.5],[7.3,-2.6,1.5]],
[[-9,2,.48],[-3,-.2,.38],[.35,.04,.38],[1.85,-.02,.38],[2.52,-1.8,.48],[3.10,-3.52,.70],[2.65,-5.3,.94],[2.7,-7.2,1.18],[4,-8.05,1.36],[5.9,-7.9,1.5],[6.45,-5.7,1.5]],
[[2.84,-2.76,.95],[3.38,-2.75,1.05],[6.14,-2.70,1.55],[7.3,-2.6,1.52]],
[[6.45,-5.7,1.5],[6.85,-3.9,1.5],[7.3,-2.6,1.5],[7.1,-.65,1.5]]
],{'oak':[-22,-19,1.25],'about':[20,14,.85],'scenic-oak':[-27,11,.65],'scenic-about':[-12,25,.1]},
[[4.25,-2.65,.91],[3.55,0,.46],[2.5,4,.20],[2.3,9,.02],[1.8,15,-.20],[1.4,21,-.42],[2.6,28,-.58],[4.5,34,-.74]],
[[-15,11,.84,7,5],[9,12,.7,5,5],[-11,-10,1.15,7,5],[8,-16,1.6,5,4],[-2,21,.20,5,6]])
B=design('B','Oxbow Reserve',{
'fraud':[-13,5,.48,8,7],'owl-park-pipeline':[-22,19,.10,8,8],'roll-call':[12,20,.1,8,8],
'rfm':[-25,-1,.65,8,8],'nowcast':[-20,-19,1.25,8,8],'patch-board':[-3,-25,1.55,8,6],
'attendance':[4.55,-5.7,1.5,8,8],'usl':[20,-4,.85,8,8]},[-6,28,.05],[-5,14,.35],
[
[[-6,28,.05],[-9,23,.10],[-15,21,.10],[-22,19,.1]],
[[-9,23,.1],[-5,14,.35],[-10,8,.48],[-13,5,.48]],
[[-13,5,.48],[-20,3,.58],[-25,-1,.65]],[[-25,-1,.65],[-28,-8,.85],[-25,-14,1.05],[-20,-19,1.25]],
[[-20,-19,1.25],[-13,-25,1.42],[-3,-25,1.55]], [[-3,-25,1.55],[6,-23,1.55],[11,-16,1.5],[8,-9,1.5],[4.55,-5.7,1.5]],
[[4.55,-5.7,1.5],[10,-7,1.35],[15,-6,1.10],[20,-4,.85]], [[20,-4,.85],[23,4,.62],[20,12,.38],[12,20,.1]],
[[12,20,.1],[5,24,.1],[-3,25,.1],[-6,28,.05]], [[-13,5,.48],[-6,2,.4],[.35,.04,.38],[1.85,-.02,.38],[2.52,-1.8,.48],[3.1,-3.52,.70],[2.65,-5.3,.94],[2.7,-7.2,1.18],[4,-8.05,1.36],[5.9,-7.9,1.5],[6.45,-5.7,1.5]],
[[2.84,-2.76,.95],[3.38,-2.75,1.05],[6.14,-2.70,1.55],[7.3,-2.6,1.52]],
[[6.45,-5.7,1.5],[6.85,-3.9,1.5],[7.3,-2.6,1.5],[7.1,-.65,1.5]]
],{'oak':[-24,-23,1.25],'about':[23,4,.85],'scenic-oak':[-27,20,.10],'scenic-about':[-9,29,.05]},
[[4.25,-2.65,.91],[3.55,0,.46],[3,5,.24],[1,10,.06],[-2,13,-.2],[-6,16,-.35],[-11,17,-.46],[-18,15,-.55],[-24,14,-.64],[-31,17,-.79]],
[[-12,-5,.88,6,6],[-9,-15,1.15,8,5],[12,9,.55,6,6],[-10,28,.2,7,4],[-23,9,.48,5,4],[10,-19,1.6,5,5]])
step=.34;axis=np.arange(-36,37,step);X,Z=np.meshgrid(axis,axis)
S=X.shape
def ell(q,ratio=1):
 x,z,h,rx,rz=q;theta=np.arctan2((Z-z)/rz,(X-x)/rx)
 return ((X-x)/(rx*ratio))**2+((Z-z)/(rz*ratio))**2 <= (1+.045*np.sin(5*theta+.7)+.025*np.cos(3*theta))**2
def line(p):
 dist=np.full(S,999.); height=np.zeros(S)
 for a,b in zip(p,p[1:]):
  ax,az,ay=a; bx,bz,by=b; vx,vz=bx-ax,bz-az
  if vx*vx+vz*vz<1e-9: continue
  t=np.clip(((X-ax)*vx+(Z-az)*vz)/(vx*vx+vz*vz),0,1)
  d=np.hypot(X-ax-t*vx,Z-az-t*vz);m=d<dist;dist[m]=d[m];height[m]=(ay+t*(by-ay))[m]
 return dist,height
def polygon_mask(poly):
 im=Image.new('1',(S[1],S[0]));d=ImageDraw.Draw(im);d.polygon([((x-axis[0])/step,(z-axis[0])/step) for x,z in poly],fill=1);return np.array(im,dtype=bool)
def nearest_road(q,roads):
 p=np.concatenate([np.asarray(r) for r in roads],axis=0); return p[np.argmin(np.linalg.norm(p[:,:2]-q[:2],axis=1))].tolist()
def gen(d):
 roads=d['roads'][:]
 # Keep generous distinct court centers but tune native land footprint rather than uniform island scale.
 fac=.91 if d['id']=='A' else .79
 for q in [*d['courts'].values(),*d['reserves']]:q[3]*=fac;q[4]*=fac
 if d['id']=='B':d['docks']['about'][2]=.62
 # Inset dock approach on authored rock sill; later exact scenic fraction is audited.
 for q in d['docks'].values():q[0]*=.91;q[1]*=.91
 for q in d['docks'].values(): roads.append([nearest_road(q, roads),q])
 M=polygon_mask(old['outline']); terrainH=np.zeros(S)+.00002; terrainW=np.zeros(S)+.001
 for q in [*d['courts'].values(),*d['reserves']]:
  M|=ell(q); x,z,h,rx,rz=q;r2=((X-x)/rx)**2+((Z-z)/rz)**2;w=np.exp(-r2*2.2);terrainH+=w*h;terrainW+=w
 terrainH/=terrainW
 # Larger native rock connectors maintain continuous mass through narrow saddles.
 for r in roads:
  ds,h=line(r);M|=ds<(3.1 if d['id']=='A' else 2.8)
  w=np.clip((2.7-ds)/1.1,0,1);terrainH=terrainH*(1-w)+h*w
 for q in [*d['docks'].values(),d['arrival']]:M|=ell([*q,3.5,3.5])
 # Open estuary channels are not painted as fake paths. Stream bed lowers
 # outside physical protected walk band; crossings are flagged for engineering.
 chan,hch=line(d['channel']);M|=chan<2.35;w=np.clip((1.7-chan)/.9,0,1);terrainH=terrainH*(1-w)+hch*w
 # Shape boundary follows authored structural lobes and negative space.
 M=gaussian_filter(M.astype(float),1.5)>.49
 lab,n=label(M);assert n==1,(d['name'],n)
 filled=binary_fill_holes(M)
 if d['id']=='A':M=filled
 else:
  # Oxbow holds large interior negative space as genuine open gorge,
  # not filled turf. Close only tiny raster artifacts; connected rim stays.
  holes,nH=label(filled&~M); area=np.bincount(holes.ravel()); small=(area*step**2<12);small[0]=False
  M|=small[holes]
 court=np.zeros(S,bool)
 for q in d['courts'].values():court|=ell(q,.78)
 # Keep existing K headwater (visual comparison uses exact mesh later). This
 # planning mesh flags preservation envelope, not a substitute for runtime.
 source=(X-4.7)**2+(Z+3.8)**2<2.5**2
 dry=M&(chan>1.3)&~source
 gy,gx=np.gradient(terrainH,step); slope=np.hypot(gx,gy)
 usable=dry&(slope<=.50)
 # Conservatively exclude original project footprint plus 1u perimeter;
 # fraud's processing city has larger existing collision envelope.
 for id,q in d['courts'].items():
  rr=4.2 if id=='fraud' else 2.15
  usable&=(X-q[0])**2+(Z-q[1])**2>rr*rr
 # Court centers are near path and on flat assigned floor.
 paths=roads; maxGrade=max(abs(a[2]-b[2])/max(np.hypot(a[0]-b[0],a[1]-b[1]),.01) for r in paths for a,b in zip(r,r[1:]))
 # Triangle mesh of top lattice; mask every vertex, support equals real grid area.
 pts=np.column_stack((X[M], terrainH[M], Z[M]));idx=np.full(S,-1);idx[M]=np.arange(M.sum())
 a=idx[:-1,:-1];b=idx[:-1,1:];c=idx[1:,:-1];dd=idx[1:,1:];faces=np.vstack([np.stack([a,b,dd],-1).reshape(-1,3),np.stack([a,dd,c],-1).reshape(-1,3)]);faces=faces[(faces>=0).all(1)]
 boundary=M&~(distance_transform_edt(M)>1.2)
 bx,bz=X[boundary],Z[boundary]
 docks={}
 for id,q in d['docks'].items():
  theta=math.atan2(q[1],q[0]);L=math.hypot(q[0],q[1]);u=np.array([math.cos(theta),math.sin(theta)]);r=np.sqrt(bx**2+bz**2);angle=np.arctan2(bz,bx);ad=np.abs(np.angle(np.exp(1j*(angle-theta))));rim=float(np.max(r[ad<.045]));docks[id]={'at':q,'rimRatio':round(L/rim,3)}
 # footprint is raster; actual native top coverage triangle-area separately.
 d.update(metrics={'footprint':round(M.sum()*step**2,2),'nativeTop':round(len(faces)*step**2/2,2),'publicUsable':round(usable.sum()*step**2,2),'triangles':len(faces),'vertices':len(pts),'bounds':[round(float(bx.min()),2),round(float(bx.max()),2),round(float(bz.min()),2),round(float(bz.max()),2)],'maxRoadGrade':round(maxGrade,3),'minProjectCenterDistance':round(min(math.hypot(x[0]-y[0],x[1]-y[1]) for i,x in enumerate(d['courts'].values()) for y in list(d['courts'].values())[i+1:]),2),'docks':docks})
 d['roads']=roads
 return dict(d=d,mask=M,terrain=terrainH,channel=chan,usable=usable,pts=pts,faces=faces,edge=boundary)
OUT=pathlib.Path('/tmp/wren-data-expansion-study');OUT.mkdir(exist_ok=True)
r=[gen(A),gen(B)]
for q in r:
 d=q['d'];print(d['id'],json.dumps(d['metrics']),flush=True);np.savez_compressed(OUT/(d['id']+'-native-top.npz'),vertices=q['pts'],faces=q['faces']);(OUT/(d['id']+'-plan.json')).write_text(json.dumps(d,indent=2))
# Draw the real sampled terrain / physical native board, not concept-only
# illustrations. Flat markers represent original-size project footprints.
im=Image.new('RGB',(1920,1080),'#101a24');draw=ImageDraw.Draw(im)
def ff(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
draw.text((25,17),'Data districts · two native landform studies',font=ff(39),fill='#f1efe4')
draw.text((26,70),'Exact current watershed anchor retained • same-scale layouts • actual sampled native top mesh, not in-game renders',font=ff(20),fill='#c1d1d1')
scale=10.5
for i,Q in enumerate(r):
 d=Q['d'];x0=50+i*960;z0=118;size=880
 draw.text((x0,z0),d['id']+'  '+d['name'],font=ff(29),fill='white')
 # Actual raster mesh beneath contours; native cells rendered at matched scale.
 M=Q['mask'];H=Q['terrain'];C=Q['channel'];U=Q['usable'];rgb=np.zeros((*S,3),np.uint8);rgb[:]=[17,26,36]
 lv=np.clip(H,0,1.7)/1.7;v=np.stack([82+lv*70,110+lv*40,93+lv*23],-1).astype(np.uint8);rgb[M]=v[M];rgb[M&~U]=[109,117,100];rgb[M&(C<1.3)]=[58,113,126];rgb[Q['edge']]=[175,169,131]
 block=Image.fromarray(rgb).resize((int(S[1]*step*scale),int(S[0]*step*scale)),Image.Resampling.NEAREST)
 yy=z0+36;im.paste(block,(x0,yy))
 def T(q):return (x0+(q[0]-axis[0])*scale, yy+(q[1]-axis[0])*scale)
 for j,q in enumerate(d['reserves']):
  x,z=T(q);rx=q[3]*scale*.62;rz=q[4]*scale*.62;draw.ellipse((x-rx,z-rz,x+rx,z+rz),outline='#9eaa7f',width=2)
 for route in d['roads']:draw.line([T(q)for q in route],fill='#d9caa1',width=5,joint='curve')
 for id,q in d['courts'].items():
  x,z=T(q);rx=q[3]*scale*.72;rz=q[4]*scale*.72;draw.ellipse((x-rx,z-rz,x+rx,z+rz),outline='#c1bb91',width=2)
  rad=(4 if id=='fraud' else 1.06)*scale;draw.ellipse((x-rad,z-rad,x+rad,z+rad),fill='#e3c680',outline='#614f32',width=2)
  label=names[id];w=draw.textlength(label,font=ff(17));draw.rounded_rectangle((x-w/2-5,z+rad+4,x+w/2+5,z+rad+27),radius=4,fill='#18252d');draw.text((x-w/2,z+rad+5),label,font=ff(17),fill='white')
 for id,q in d['docks'].items():
  x,z=T(q);draw.polygon([(x,z-7),(x+7,z),(x,z+7),(x-7,z)],fill='#e7e5cd');draw.text((x+7,z-13),id,font=ff(14),fill='white')
 # current K preserve zone; hatch outline, exact bridge
 x,z=T([4.7,-3.8]);rad=2.5*scale;draw.ellipse((x-rad,z-rad,x+rad,z+rad),outline='#f8bc66',width=3)
 draw.line([T([3.38,-2.75]),T([6.14,-2.7])],fill='#fce0ab',width=8)
 x,z=T(d['arrival']);draw.ellipse((x-7,z-7,x+7,z+7),fill='white');draw.text((x+9,z-10),'Arrival',font=ff(15),fill='white')
 # draw current silhouette outline in white dashed-like dashes.
 op=old['outline']
 for j in range(0,len(op),3):draw.line([T(op[j]),T(op[(j+1)%len(op)])],fill='#e6ece7',width=1)
 met=d['metrics'];y=999
 draw.text((x0,y),f"{met['footprint']:.0f} u² footprint  |  {met['publicUsable']:.0f} u² conservative public  |  {met['triangles']:,} top tris",font=ff(17),fill='#f0e9d7')
 draw.text((x0,y+27),f"Original Data 230 u² • Home Living Wing 1870 u² • gold = unscaled project footprint",font=ff(15),fill='#b9cacc')
im.save(OUT/'Data-expansion-native-16x9.jpg',quality=94)
