#!/usr/bin/env python3
"""Original Signal Exchange: architected low-poly shell and real native mesh
texture bake. All dimensions in island-local world units; one packed atlas.
No external texture/photo/AI asset. Export editable .obj and final .glb.
"""
from pathlib import Path
import math, json, struct, sys, io
import numpy as np
from PIL import Image
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
faces=[]; V=np.asarray
# Planar polygon, outward winding, semantic metric material UV. Faces kept
# separately as editable named surfaces, then packed into one atlas.
def face(p,mat,tag):
 p=np.array(p,np.float32);n=np.cross(p[1]-p[0],p[2]-p[0]);L=np.linalg.norm(n)
 if L>1e-8:faces.append((p,mat,tag,n/L))
def box(c,size,mat,tag):
 x,y,z=c;w,h,d=np.array(size)/2;p=[(x-w,y-h,z-d),(x+w,y-h,z-d),(x+w,y+h,z-d),(x-w,y+h,z-d),(x-w,y-h,z+d),(x+w,y-h,z+d),(x+w,y+h,z+d),(x-w,y+h,z+d)]
 for i in [(0,3,2,1),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2),(0,1,5,4)]:face([p[j]for j in i],mat,tag)
def prism(poly,y0,y1,mat,tag):
 # CCW XZ outline; sides and visible top, bottom properly wound.
 p=np.array(poly);area=np.sum(p[:,0]*np.roll(p[:,1],-1)-p[:,1]*np.roll(p[:,0],-1));p=p if area>0 else p[::-1]
 face([(x,y1,z)for x,z in p[::-1]],mat,tag)
 face([(x,y0,z)for x,z in p],mat,tag)
 for i,a in enumerate(p):b=p[(i+1)%len(p)];face([(a[0],y0,a[1]),(a[0],y1,a[1]),(b[0],y1,b[1]),(b[0],y0,b[1])],mat,tag)
def chamfer(c,size,mat,tag,b=.04):
 x,y,z=c;w,h,d=np.array(size)/2;b=min(b,w*.45,d*.45);p=[(x-w+b,z-d),(x+w-b,z-d),(x+w,z-d+b),(x+w,z+d-b),(x+w-b,z+d),(x-w+b,z+d),(x-w,z+d-b),(x-w,z-d+b)];prism(p,y-h,y+h,mat,tag)
def beam(a,b,w,mat,tag,sidew=None):
 a,b=V(a,float),V(b,float);D=b-a;n=D/np.linalg.norm(D);u=np.cross(n,[0,1,0]);
 if np.linalg.norm(u)<.01:u=np.cross(n,[0,0,1]);
 u=u/np.linalg.norm(u)*w/2;v=np.cross(n,u);v=v/np.linalg.norm(v)*(sidew or w)/2;p=[a-u-v,a+u-v,a+u+v,a-u+v,b-u-v,b+u-v,b+u+v,b-u+v]
 for i in [(0,3,2,1),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2),(0,1,5,4)]:face([p[j]for j in i],mat,tag)
def revolve(center,profile,mat,tag,axis=(0,1,0),N=12):
 A=V(axis,float);A/=np.linalg.norm(A);U=np.cross(A,[0,0,1]);
 if np.linalg.norm(U)<.01:U=np.cross(A,[1,0,0]);
 U/=np.linalg.norm(U);W=np.cross(A,U);C=V(center,float);rings=[]
 for r,h in profile:rings.append([C+A*h+r*(U*math.cos(a*2*math.pi/N)+W*math.sin(a*2*math.pi/N)) for a in range(N)])
 for k in range(len(rings)-1):
  for j in range(N):l=(j+1)%N;pp=[rings[k][j],rings[k][l],rings[k+1][l],rings[k+1][j]];face(pp,mat,tag)
def roof_sweep(profile,z0,z1,mat,tag):
 # Thick actual curved sectional roof. Exterior/soffit panel skin; each
 # two-dimensional segment extruded along Z, cap shape explicitly closed.
 for i in range(len(profile)-1):
  x,y=profile[i];xx,yy=profile[i+1];face([(x,y,z0),(x,y,z1),(xx,yy,z1),(xx,yy,z0)],mat,tag)
# WEST: actual inhabited open working hall on raised receiving court .74.
# Long side facing east path completely opens. Gabled front is a fan of
# strong timber joinery with sightline to dish, storage and processing bay.
base=.76; x0=-.10;x1=1.64;z0=-5.67;z1=-2.72
chamfer(((x0+x1)/2,base-.045,(z0+z1)/2),(1.94,.15,3.12),'foundation','West stepped foundation',.10)
chamfer(((x0+x1)/2,base+.10,(z0+z1)/2),(1.86,.15,3.04),'slab','West floor and warm threshold',.06)
# Back wall, stone lower band and warmer plaster upper; north gable end
# has actual recessed stone shelf behind the human/robot scale instruments.
chamfer((x0+.015,base+.50,(z0+z1)/2),(.23,.70,2.94),'stone','West rear masonry',.035)
box((x0+.015,base+1.18,(z0+z1)/2),(.22,.68,2.93),'plaster','West interior plaster')
chamfer(((x0+x1)/2,base+.47,z0),(1.72,.64,.22),'stone','North retained wall',.03)
box(((x0+x1)/2,base+1.12,z0),(1.72,.64,.20),'plaster','North interior plaster')
# Structural stone plinths with shaped timber supports, rather than blocks.
for i,z in enumerate([z1-.06,-3.66,-4.65,z0+.10]):
 chamfer((x1-.02,base+.18,z),(.31,.22,.30),'stone','Open arcade pier foundation',.05)
 chamfer((x1-.02,base+.99,z),(.15,1.42,.15),'timber','Open arcade timber post',.022)
 chamfer((x1-.02,base+1.72,z),(.25,.16,.24),'timber','Post capital',.025)
 for side in [-1,1]:
  if z+.28*side<z0 or z+.28*side>z1:continue
  beam((x1-.02,base+1.45,z),(x1-.02,base+1.77,z+.28*side),.105,'timber','Knee joint')
beam((x1,base+1.77,z0-.10),(x1,base+1.77,z1+.10),.19,'timber','Long arcade header')
beam((x0,base+1.83,z0-.10),(x0,base+1.83,z1+.10),.16,'timber','Rear header')
# Real asymmetrical cut gable section, continuous aged copper roof skin,
# enclosed soffits, projecting corners, standing seam relief and ridge cap.
profile=[(x0-.22,base+1.96),(x0+.28,base+2.33),(x0+.68,base+2.48),(x0+1.17,base+2.27),(x1+.21,base+1.97)]
roof_sweep(profile,z0-.23,z1+.23,'copper','West asymmetrical standing seam roof')
roof_sweep([(x,y-.07)for x,y in profile[::-1]],z0-.23,z1+.23,'timber','Sheltered roof soffit')
for z in [z0-.23,z1+.23]:
 for i in range(len(profile)-1):
  a,b=profile[i],profile[i+1];beam((a[0],a[1],z),(b[0],b[1],z),.09,'bronze','Raised roof end fascia')
for z in np.linspace(z0-.10,z1+.10,7):
 for a,b in zip(profile,profile[1:]):beam((a[0],a[1]+.018,z),(b[0],b[1]+.018,z),.025,'patina','Standing seam joint')
# Exposed triangular truss above front and north, craft joints honestly meet.
for z in [z1+.02,z0+.08]:
 beam((x0,base+1.79,z),(x1,base+1.79,z),.12,'timber','Exposed tie beam')
 beam((x0,base+1.79,z),(profile[2][0],profile[2][1]-.08,z),.10,'timber','Exposed principal rafter')
 beam((x1,base+1.79,z),(profile[2][0],profile[2][1]-.08,z),.10,'timber','Exposed principal rafter')
 beam((profile[2][0],base+1.79,z),(profile[2][0],profile[2][1]-.08,z),.085,'timber','King post')
# Physical workstations along rear wall, large visible processing bay.
chamfer((.43,base+.62,-4.25),(.92,.14,2.25),'timber','Continuous craft workbench',.045)
for z in [-5.24,-3.27]:chamfer((.42,base+.30,z),(.73,.48,.19),'stone','Workbench masonry foot',.035)
# Large signal dish in south bay, tilted into opening. Thick bowl with
# interior/exterior lips and central probe; clear sculptural story.
revolve((.54,base+.70,-3.10),[(0,0),(.18,0),(.18,.07),(.11,.22),(.14,.31)],'bronze','Signal dish foot',N=10)
revolve((.61,base+.99,-3.10),[(.025,0),(.14,.03),(.29,.11),(.43,.27),(.48,.35),(.48,.38),(.43,.37),(.36,.29),(.18,.12),(.025,.035)],'brass','Actual concave receiving dish',axis=(.64,.72,.21),N=12)
beam((.61,base+1.02,-3.10),(.84,base+1.39,-3.02),.05,'bronze','Offset dish probe');revolve((.84,base+1.40,-3.02),[(0,0),(.065,.03),(.061,.09),(0,.11)],'glassamber','Receiver probe tip',N=8)
# Instrument cabinet with modeled glass front, recessed control plate,
# physical brass sockets and glass pillars visible from open east arcade.
chamfer((.44,base+1.00,-4.15),(.69,.62,.73),'ink','Reading cabinet casing',.055)
chamfer((.80,base+1.07,-4.15),(.035,.39,.56),'glasteal','Reading cabinet glazed display',.006)
box((.823,base+.82,-4.15),(.035,.10,.57),'bronze','Recessed control lip')
for j in range(3):revolve((.85,base+.83,-4.34+j*.19),[(.043,0),(.049,.055),(.034,.075)],'brass','Instrument dials',axis=(1,0,0),N=8)
for j,z in enumerate([-4.86,-5.09,-5.32]):
 revolve((.49,base+.69,z),[(.095,0),(.095,.06),(.065,.085),(.065,.41-j*.05),(.085,.43-j*.05),(.085,.46-j*.05)],'glassamber' if j==1 else 'glasteal','Transmission chamber',N=10)
# Storage wall: lower wooden drawers and a top row of tightly fitted
# spool rolls, actual corners, carved metal handles visible on walk.
chamfer((.20,base+.67,-5.34),(.36,.66,.64),'timber','Tool cabinet',.025)
for y in [base+.51,base+.72,base+.91]:
 box((.389,y,-5.34),(.024,.165,.55),'wood','Drawer face');beam((.408,y,-5.40),(.408,y,-5.28),.033,'bronze','Drawer handle')
# East exposed mirror receiver wing: staggered side of route, foundation
# at actual 1.02u raised pocket. Low vaulted weather equipment housing.
E=1.04;ex0=4.77;ex1=6.10;ez0=-6.81;ez1=-5.45
chamfer((5.44,E-.05,-6.12),(1.55,.16,1.55),'foundation','East pocket foundation',.10)
chamfer((5.44,E+.10,-6.12),(1.46,.16,1.48),'slab','East equipment floor',.07)
# Compact faceted structural casing, open west-facing instrument recess.
chamfer((5.96,E+.55,-6.12),(.22,.75,1.39),'stone','East rear stone wall',.05)
for z in [ez0+.06,ez1-.06]:
 chamfer((5.53,E+.54,z),(1.18,.73,.22),'stone','East flank walls',.045)
 chamfer((4.81,E+.19,z),(.29,.23,.29),'stone','East iron pillar seat',.06)
 beam((4.81,E+.28,z),(4.81,E+1.57,z),.13,'timber','East open pillar')
# Sloping one-sided low roof, actual copper edges and top finial.
P=[(4.65,E+1.70),(5.4,E+2.01),(6.27,E+1.77)]
roof_sweep(P,ez0-.15,ez1+.15,'copper','East copper shade');roof_sweep([(x,y-.07)for x,y in P[::-1]],ez0-.15,ez1+.15,'timber','East shade soffit')
for z in [ez0-.15,ez1+.15]:
 for a,b in zip(P,P[1:]):beam((a[0],a[1],z),(b[0],b[1],z),.09,'bronze','East roof trim')
# Large exposed lens and brass concentric shaped collar on the actual west
# facing receiver. Recess in dark housing, not a copied game prop.
chamfer((5.33,E+.67,-6.12),(.83,.75,.92),'ink','Receiver cabinet',.07)
revolve((4.84,E+.74,-6.12),[(.36,0),(.38,.05),(.34,.12),(.28,.17),(.23,.17),(.25,.12),(.31,.05)],'bronze','Receiver lens collar',axis=(-1,0,0),N=16)
revolve((4.70,E+.74,-6.12),[(.01,0),(.20,.038),(.22,.065),(.17,.095),(.01,.11)],'glasteal','Baked optical lens',axis=(-1,0,0),N=12)
# The working pair connects through low, fitted service conduits entering
# their actual foundations, with the underground run not rendered. Keep
# the entire central thoroughfare open and the Academy silhouette clear.
for a,b in [((.80,base+.83,-4.15),(1.50,base+.83,-4.15)),((1.50,base+.83,-4.15),(1.50,base+.20,-5.54)),((1.50,base+.20,-5.54),(1.66,base+.12,-5.54)),((4.82,E+.84,-6.12),(4.89,E+.22,-5.52)),((4.89,E+.22,-5.52),(4.70,E+.12,-5.52))]:beam(a,b,.065,'brass','Physical side signal conduit')
for x,y,z in [(1.64,base+.17,-5.54),(4.72,E+.17,-5.52)]:
 chamfer((x,y,z),(.18,.23,.27),'bronze','Grounded conduit terminal',.03)
 revolve((x,y,z),[(.07,0),(.07,.08),(.043,.115)],'ink','Recessed conduit socket',axis=(1 if x<3 else -1,0,0),N=8)
# Warm work lights are baked into actual material surfaces; no actual lights.
for x,z,y in [(1.52,-3.36,base+1.62),(1.52,-4.92,base+1.62),(4.91,-6.12,E+1.57)]:
 chamfer((x,y,z),(.13,.16,.13),'bronze','Service lamp cage',.018);box((x-.017,y-.015,z),(.145,.095,.095),'glassamber','Service lamp pane')
# ------------------------------------------------------------ BAKE --------
# For each planar chart, unique metric UV; pack with padded bleed and no
# mirrored faces. Atlas is 1024x1024 4MiB decoded, one opaque unlit mesh.
S=1024;PAD=4
charts=[]
for p,mat,tag,n in faces:
 u=p[1]-p[0];u/=np.linalg.norm(u);v=np.cross(n,u);q=np.stack([(p-p[0])@u,(p-p[0])@v],1);mn=q.min(0);mx=q.max(0);charts.append(dict(p=p,mat=mat,tag=tag,n=n,u=u,v=v,q=q,mn=mn,mx=mx))
# Packed size scaled repeatably to fit; large planes get greater density.
def pack(density):
 for c in charts:
  wh=np.maximum(6,np.ceil((c['mx']-c['mn'])*density).astype(int))+2*PAD;c['w'],c['h']=map(int,wh)
 rows=[];height=0
 for c in sorted(charts,key=lambda c:-c['h']):
  for row in rows:
   if row[1]>=c['h'] and row[2]+c['w']<=S:break
  else:
   row=[height,c['h'],0];height+=c['h'];rows.append(row)
  c['px']=row[2];c['py']=row[0];row[2]+=c['w']
 return height
D=49
while pack(D)>S:D*=.9
# Actual model directional depth rasterization, contact shadows derive from
# geometry not painted fake outline. Multiple hemi projections sample AO.
tri=np.array([c['p'][[0,i,i+1]]for c in charts for i in range(1,len(c['p'])-1)],np.float32)
def depthmap(direction,N=512):
 d=V(direction,float);d/=np.linalg.norm(d);u=np.cross([0,1,0],d)
 if np.linalg.norm(u)<.01:u=np.cross([0,0,1],d)
 u/=np.linalg.norm(u);v=np.cross(d,u);axes=np.stack([u,v,d]);t=tri@axes.T;lo=t[:,:,:2].min((0,1))-.08;hi=t[:,:,:2].max((0,1))+.08;pix=(t[:,:,:2]-lo)/(hi-lo)*(N-1);res=np.full((N,N),-1e6,np.float32)
 for k,p in enumerate(pix):
  mn=np.maximum(0,np.floor(p.min(0)).astype(int));mx=np.minimum(N-1,np.ceil(p.max(0)).astype(int));a,b,c=p;d1=b-a;e=c-a;den=d1[0]*e[1]-d1[1]*e[0]
  if abs(den)<1e-9 or (mn>mx).any():continue
  xx,yy=np.meshgrid(np.arange(mn[0],mx[0]+1),np.arange(mn[1],mx[1]+1));px=xx-a[0];py=yy-a[1];w=(px*e[1]-py*e[0])/den;k2=(d1[0]*py-d1[1]*px)/den;ok=(w>=-1e-4)&(k2>=-1e-4)&(w+k2<=1.0001);zz=t[k,0,2]+(t[k,1,2]-t[k,0,2])*w+(t[k,2,2]-t[k,0,2])*k2;s=res[mn[1]:mx[1]+1,mn[0]:mx[0]+1];np.maximum(s,np.where(ok,zz,-1e6),out=s)
 return axes,lo,hi,res
maps=[depthmap(d)for d in [[-.55,.68,.48],[0,1,0],[.8,1,.3],[-.8,1,-.3],[0,.9,-.7]]]
def vis(P,m):
 ax,lo,hi,dep=m;q=P@ax.T;n=len(dep);i=np.clip(np.rint((q[...,:2]-lo)/(hi-lo)*(n-1)).astype(int),1,n-2);return sum((dep[i[...,1]+dy,i[...,0]+dx]<=q[...,2]+.035).astype(float)for dx,dy in [(0,0),(-1,0),(1,0),(0,-1),(0,1)])/5
pal={'foundation':(132,125,104),'stone':(170,155,125),'slab':(174,157,120),'plaster':(182,171,140),'timber':(124,92,65),'wood':(145,109,73),'copper':(90,127,111),'patina':(123,150,125),'bronze':(160,121,69),'brass':(203,159,84),'ink':(65,76,77),'glasteal':(65,126,132),'glassamber':(196,157,84)}
img=np.zeros((S,S,3),np.uint8);rng=np.random.default_rng(143)
for c in charts:
 w,h=c['w'],c['h'];qx,qy=np.meshgrid(np.linspace(c['mn'][0],c['mx'][0],w-2*PAD),np.linspace(c['mn'][1],c['mx'][1],h-2*PAD));P=c['p'][0]+qx[...,None]*c['u']+qy[...,None]*c['v'];n=c['n'];A=P+n*.018
 mat=c['mat'];base=np.array(pal[mat],float);grit=np.sin(P[...,0]*39.2+P[...,1]*17.3+P[...,2]*11.9)*np.sin(P[...,2]*41.3-P[...,1]*14.7)*.035
 if mat in ['stone','foundation','slab']:
  vertical=abs(n[1])<.5;U=qx if vertical else P[...,0];Y=P[...,1] if vertical else P[...,2];r=np.floor(Y/.21);row=(Y/.21)%1;xx=(U/.37+r*.5)%1;seam=np.minimum(np.minimum(row,1-row),np.minimum(xx,1-xx));chip=np.clip((seam-.025)/.08,0,1);grain=np.sin(np.floor(U/.37+r*.5)*17.1+r*31.8)*.07+grit;rgb=base*(.88+grain[...,None]+.12*chip[...,None]);rgb*=.70+.30*chip[...,None];rgb+=np.clip((row-.05)/.09,0,1)[...,None]*1.8
 elif mat in ['timber','wood']:
  grain=.07*np.sin(qy*93+np.sin(qx*6)*1.9)+.06*np.sin(qy*18+np.sin(qx*3))*np.sin(qx*4);rgb=base*(1+grain[...,None]+grit[...,None])
 elif mat in ['copper','patina','bronze','brass']:
  grain=.085*np.sin(P[...,2]*7.4+P[...,1]*3.1)*np.cos(P[...,0]*8.6)+.035*np.sin(qy*43)+grit;rgb=base*(1+grain[...,None]);rgb+=np.maximum(0,np.sin(qx*3+qy*2))[...,None]*np.array([10,7,2])
 elif mat.startswith('glas') or mat.startswith('glass'):
  glow=np.exp(-((qx-qx.mean())**2+(qy-qy.mean())**2)/.035);reflection=np.clip(1-abs(qx/(max(qx.max()-qx.min(),.001))*.67+qy/(max(qy.max()-qy.min(),.001))-.8)*8,0,1);rgb=base+glow[...,None]*np.array([35,28,15])+reflection[...,None]*35
 else:rgb=base*(1+grit[...,None]+.04*np.sin(P[...,1]*18.4)[...,None])
 key=vis(A,maps[0])*max(0,n@maps[0][0][2]);ao=sum(vis(A,m)for m in maps[1:])/4;illum=np.array([.73,.76,.80])[None,None,:]*(.76+.24*ao[...,None])+key[...,None]*np.array([.35,.27,.18]);
 # Baked local service illumination on receiving interior, with contrast.
 for pos,r,strength in [((1.52,base[0]*0+2.38,-3.36),.65,.32),((1.52,2.38,-4.92),.65,.30),((4.91,2.61,-6.12),.55,.31)]:
  delta=P-V(pos);dd=np.sum(delta**2,axis=-1);illum+=np.exp(-dd/(r*r))[...,None]*strength*np.array([1,.65,.33])
 rgb=np.clip(rgb*illum,0,255).astype(np.uint8);tile=np.pad(rgb,((PAD,PAD),(PAD,PAD),(0,0)),mode='edge');img[c['py']:c['py']+h,c['px']:c['px']+w]=tile
# Export one mesh / texture original UV. GLB UV origin top-left, image atlas
# PNG raw baked colors, no PBR lights needed.
pos=[];norm=[];uv=[];triangleTags=[]
for c in charts:
 p=c['p'];q=(c['q']-c['mn'])/np.maximum(c['mx']-c['mn'],1e-6);tex=np.stack([(c['px']+PAD+q[:,0]*(c['w']-2*PAD-1)+.5)/S,(c['py']+PAD+q[:,1]*(c['h']-2*PAD-1)+.5)/S],1)
 for i in range(1,len(p)-1):
  triangleTags.append(c['tag']);
  for j in [0,i,i+1]:pos.append(p[j]);norm.append(c['n']);uv.append(tex[j]);
P=np.array(pos,dtype='<f4');N=np.array(norm,dtype='<f4');U=np.array(uv,dtype='<f4');png=io.BytesIO();Image.fromarray(img).save(png,format='PNG',optimize=True);image=png.getvalue();(out/'signal-exchange-atlas.png').write_bytes(image)
# Original editable OBJ with exact UV charts and semantic groups in source.
with (out/'signal-exchange.obj').open('w') as f:
 f.write('mtllib signal-exchange.mtl\nusemtl atlas\n');f.writelines(f'v {x:.6f} {y:.6f} {z:.6f}\n'for x,y,z in P);f.writelines(f'vt {u:.6f} {1-v:.6f}\n'for u,v in U);f.writelines(f'vn {x:.6f} {y:.6f} {z:.6f}\n'for x,y,z in N);f.writelines('f '+' '.join(f'{j}/{j}/{j}'for j in range(i+1,i+4))+'\n'for i in range(0,len(P),3))
(out/'signal-exchange.mtl').write_text('newmtl atlas\nKd 1 1 1\nmap_Kd signal-exchange-atlas.png\n')
# Exact indexed vertex welding within each UV chart. No quantization or positional changes.
combined=np.concatenate([P,N,U],1);unique,inv=np.unique(combined,axis=0,return_inverse=True);P=unique[:,:3].astype('<f4');N=unique[:,3:6].astype('<f4');U=unique[:,6:].astype('<f4');IND=inv.astype('<u2');
# Exact shared-surface far mesh: same atlas UVs, actual structural silhouette
# intact. Drop small details only (no runtime simplification or color shift).
omit={'Standing seam joint','Knee joint','Drawer handle','Drawer face','Instrument dials','Receiver probe tip','Service lamp cage','Service lamp pane','Tool cabinet','Transmission chamber','Post capital','King post','Offset dish probe','Recessed control lip','Physical side signal conduit','Recessed conduit socket'};FAR=IND.reshape(-1,3)[[t not in omit for t in triangleTags]].reshape(-1).astype('<u2');
buf=bytearray();views=[]
for ar,target in [(P,34962),(N,34962),(U,34962),(IND,34963),(FAR,34963),(image,None)]:
 b=ar.tobytes()if hasattr(ar,'tobytes')else ar;off=len(buf);buf+=b;buf+=b'\0'*((-len(buf))%4);v={'buffer':0,'byteOffset':off,'byteLength':len(b)}
 if target:v['target']=target
 views.append(v)
acc=[{'bufferView':i,'componentType':5126,'count':len(P),'type':ty,**({'min':P.min(0).tolist(),'max':P.max(0).tolist()}if i==0 else {})}for i,ty in enumerate(['VEC3','VEC3','VEC2'])]+[{'bufferView':3,'componentType':5123,'count':len(IND),'type':'SCALAR','min':[int(IND.min())],'max':[int(IND.max())]},{'bufferView':4,'componentType':5123,'count':len(FAR),'type':'SCALAR','min':[int(FAR.min())],'max':[int(FAR.max())]}]
glb={'asset':{'version':'2.0','generator':'Original Wren Signal Exchange native bake'},'extensionsUsed':['KHR_materials_unlit'],'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':[{'name':'SignalExchangeOpaque','mesh':0},{'name':'SignalExchangeFar','mesh':1}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]},{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':4,'material':0}]}],'materials':[{'name':'Baked architectural atlas','doubleSided':False,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1},'extensions':{'KHR_materials_unlit':{}}}],'textures':[{'sampler':0,'source':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':5,'mimeType':'image/png'}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
j=json.dumps(glb,separators=(',',':')).encode();j+=b' '*((-len(j))%4);raw=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf;(out/'signal-exchange.glb').write_bytes(raw)
print(json.dumps(dict(faces=len(faces),triangles=len(IND)//3,farTriangles=len(FAR)//3,vertices=len(P),atlas=S,density=D,atlasHeight=pack(D),pngBytes=len(image),glbBytes=len(raw),bounds=[P.min(0).tolist(),P.max(0).tolist()])))
