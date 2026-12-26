"""Original 3D playable morphology blockouts. No external art assets.

SDF union of authored module footprints and physical graded corridor ribbons,
clipped to shared mesh edges; closed tapered underside from actual top faces.
All elevations are constrained from named project/flight/route points. Offline
geometry only; normal game proof required before any publication.
"""
import re,json,math,base64
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
PANORAMA_PASS=False
RIDGEWATCH_PASS=False
W=ROOT/'assets/world'
base=json.loads((W/'spatial-village-layout.js').read_text().split('export const SPATIAL_LAYOUTS=',1)[1].split(';\nexport const spatialId',1)[0].strip().rstrip(';'))['B']
def route(id,p):return {'id':id,'p':p}
def ell(id,x,z,rx,rz,h,style,rot=0,n=12):
    a=np.arange(n)*2*np.pi/n
    freq={'lens':(2,.055,4,.045),'basin':(3,.11,5,.035),'dock':(4,.08,2,.035),'diamond':(4,.055,3,.08),'industrial':(2,.06,5,.065),'carved':(3,.11,4,.035),'tower':(5,.07,3,.05),'grove':(4,.10,3,.04),'flight':(3,.04,5,.03)}
    k,A,j,B=freq[style];swell=1+A*np.sin(k*a+rot)+B*np.cos(j*a)
    U=np.array([rx*np.cos(a)*swell,rz*np.sin(a)*swell]).T
    R=np.array([[np.cos(rot),-np.sin(rot)],[np.sin(rot),np.cos(rot)]])
    return {'id':id,'center':[x,z],'h':h,'poly':(U@R.T+[x,z]).round(5).tolist(),'style':style}
def layout(kind):
    d=json.loads(json.dumps(base))
    if kind=='constellation':
        pods=[
         ell('arrival-lens',3.6,5.7,2.05,1.6,.12,'lens',.22),
         ell('query-basin',-3.65,2.85,2.55,2.05,.15,'basin',-.20),
         ell('crew-deck',3.24,2.10,1.46,1.61,.15,'dock',.16),
         ell('exchange',-.10,-.14,2.48,2.65,.15,'diamond',.30,12),
         ell('shipwright',3.62,-2.87,1.86,1.88,.15,'industrial',-.40),
         ell('archive',-3.88,-5.93,2.47,1.86,.79,'carved',.13),
         ell('beacon',-4.01,-11.7,2.42,1.98,1.90,'tower',.25),
         ell('orchard',2.7,-7.1,1.55,1.44,1.30,'grove',.2),
        ]
        d['treePos']=[[-5.1,2.0],[4.55,-3.95]]
        d['villageRoutes'][0]['p'][-2][2]=1.69
        d['villageRoutes'] += [route('relay-approach',[[2.75,-.83,.15],[1.90,-.05,.15],[1.8,.5,.15]]),route('query-relay',[[.1,3.18,.15],[.1,1.95,.15]])]
    else:
        # Deliberate open spiral, not circular perimeter. Maintains both direct
        # and both scenic docks but relocates three actual landmarks.
        d['villageStations']=[
          d['villageStations'][0],
          {'id':'software-factory','pos':[4.5,-1.1,.35],'ring':[2.75,-1.1,.35],'scale':1.05},
          {'id':'learning-labs','pos':[1.5,-9.55,1.10],'ring':[1.5,-7.15,1.10],'scale':1.12},
          {'id':'lighthouse','pos':[-2.80,-4.50,2.12],'ring':[-4.55,-4.45,2.12],'scale':1.23},
        ]
        d['main']=[[3.6,5.8,.12],[4.05,3.45,.15],[3.84,1.9,.15],[4.10,.52,.20],[2.70,.52,.22],[2.75,-1.1,.35],[2.85,-2.80,.55],[4.40,-5.5,.75],[3.8,-7.5,.95],[1.5,-7.15,1.10],[0,-7.5,1.35],[-2.55,-8.3,1.58],[-4.85,-7.0,1.72],[-5.10,-5.40,1.91],[-4.55,-4.45,2.12]]
        d['villageRoutes']=[route('story-spiral',d['main']),route('quack-approach',[[4.05,3.45,.15],[2.05,3.45,.15],[.1,3.18,.15],[-2.1,2.7,.15],[-2.14,2.67,.15]]),route('oak-direct',[[-2.1,2.7,.15],[-3,4.1,.12],[-5.1,4.2,.12],[-6.1,3.5,.12]]),route('workshop-direct',[[3.6,5.8,.12],[5,5.4,.12],[5.7,4.9,.12]]),route('oak-scenic',[[-4.85,-7.0,1.72],[-6.1,-7.35,1.72]]),route('workshop-scenic',[[4.4,-5.5,.75],[6.35,-5.5,.75]]),route('relay-approach',[[.1,3.18,.15],[.1,1.95,.15],[1.8,.5,.15]]),route('interior-overlook',[[4.4,-5.5,.75],[3.40,-5.30,.85],[2.45,-5.10,.96]])]
        d['villageScenicDocks']['oak'][2]=1.72;d['villageScenicDocks']['workshop'][2]=.75
        pods=[
          ell('arrival-lens',3.6,5.7,2.05,1.6,.12,'lens',.22),
          ell('query-basin',-3.65,2.85,2.45,2.0,.15,'basin',-.20),
          ell('crew-deck',3.05,2.1,1.85,1.8,.15,'dock',.22),
          ell('exchange',-.06,-.15,2.62,2.75,.15,'diamond',.2,16),
          ell('shipwright',4.5,-1.1,1.85,1.60,.35,'industrial',-.10),
          ell('archive',1.5,-9.50,2.27,1.83,1.10,'carved',.02),
          ell('beacon',-2.80,-4.50,1.86,1.72,2.12,'tower',.0),
          ell('overlook',2.45,-5.10,1.25,.94,.96,'grove',-.18),
        ]
        if PANORAMA_PASS:
          # Actual graded outer headland observation terrace, attached to the
          # Academy ascent with a wide traversable ribbon. Natural solid core
          # and turn toward the beacon on its west-facing leg.
          d['villageRoutes'].append(route('panorama-terrace',[[3.8,-7.5,.95],[4.55,-7.8,1.03],[5.15,-8.45,1.16],[5.15,-9.15,1.25],[4.40,-8.80,1.27]]))
          pods.append(ell('panorama',4.78,-8.82,1.70,1.37,1.23,'carved',-.12))
          if RIDGEWATCH_PASS:
            # Watcher's Ridge: a high, naturally joined north coastal fold.
            # Long outward route earns actual altitude, no compulsory detour.
            d['villageRoutes'].append(route('watchers-ridge',[[4.40,-8.80,1.27],[5.20,-9.90,1.51],[6.50,-11.30,1.88],[6.55,-13.45,2.27],[6.50,-15.55,2.64],[5.10,-17.00,3.02],[2.60,-17.10,3.43],[1.65,-15.20,3.80],[1.90,-13.50,3.99]]))
            pods.extend([ell('ridge-lower',6.28,-11.20,1.60,2.02,1.94,'carved',.30),ell('ridge-high',6.25,-14.20,1.50,2.10,2.40,'tower',.12),ell('ridge-bend',4.15,-16.88,2.35,1.53,3.27,'carved',-.12),ell('ridge-turn',2.28,-16.65,1.35,1.53,3.50,'grove',.16),ell('ridge-watch',1.95,-13.70,1.65,1.42,3.99,'tower',.13)])

        # Beacon and archive gardens can be distinct rooms in the spiral.
        d['treePos']=[[-5.1,2.0],[5.65,-6.80]]
        d['view']={'yaw':.70,'aimX':-.6,'aimZ':-1.6,'pitch':.31,'distancePhone':6.2,'distanceDesktop':7.4,'eyeY':1.35}
    for k,xyz in {**d['villageDocks'],**{'scenic-'+a:b for a,b in d['villageScenicDocks'].items()}}.items():
      x,z,h=xyz;pods.append(ell(k,x,z,1.05,1.02,h,'flight',.15,10))
    # Every module authored as an identifiable actual planform, not a generic box.
    d['villageCourts']=[{'id':p['id'],'name':p['id'],'h':p['h'],'color':'#8da099','wall':'#576968','poly':p['poly']}for p in pods]
    d['villageLandShelves']=[];d['banks']=[]
    d['main']=d['villageRoutes'][0]['p']
    return d,pods
def sdpoly(X,Z,poly):
    inside=np.zeros(X.shape,dtype=bool);dist=np.full(X.shape,99.)
    for a,b in zip(poly,poly[1:]+poly[:1]):
      dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1)
      dist=np.minimum(dist,np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz))
      if abs(dz)>1e-10:inside^=((a[1]>Z)!=(b[1]>Z))&(X<(dx*(Z-a[1])/dz+a[0]))
    return np.where(inside,-dist,dist)
def segment(X,Z,a,b):
    dx=b[0]-a[0];dz=b[1]-a[1];u=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz or 1),0,1)
    return np.hypot(X-a[0]-u*dx,Z-a[1]-u*dz),a[2]+(b[2]-a[2])*u
def build(kind,grid=.31):
    d,pods=layout(kind); routes=d['villageRoutes']
    x=np.arange(-9,(10.24 if RIDGEWATCH_PASS else 9)+grid,grid);z=np.arange((-15-15*grid if RIDGEWATCH_PASS else -15),9+grid,grid);X,Z=np.meshgrid(x,z)
    pds=np.stack([sdpoly(X,Z,p['poly']) for p in pods]); pd=pds.min(0);pi=pds.argmin(0)
    segs=[(r['id'],a,b) for r in routes for a,b in zip(r['p'],r['p'][1:])]
    near=np.full(X.shape,99.);rh=np.zeros_like(X);sdf=np.full(X.shape,99.);mainDist=np.full(X.shape,99.);shellDist=np.full(X.shape,99.);shellOuter=np.zeros_like(X);shellWidth=np.zeros_like(X);neckT=np.zeros_like(X);neckDist=np.full(X.shape,99.)
    for id,a,b in segs:
      dis,h=segment(X,Z,a,b);mask=dis<near
      if kind=='nautilus' and id=='story-spiral':
       # Outer rocky rim swells away from the bowl; inward rim remains a
       # clearly carved edge, with space for a real safe overlook.
       if min(a[2],b[2])>=.74:
        dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz or 1),0,1)
        qx=a[0]+dx*t;qz=a[1]+dz*t
        VX=X-qx;VZ=Z-qz;ux=qx+.25;uz=qz+4.70
        outward=(VX*ux+VZ*uz)/np.maximum(np.hypot(VX,VZ)*np.hypot(ux,uz),1e-5)
        # Arc is broad outside, narrow inside; room remains 2.2u wide
        # without filling the inner ravine with generic flat terrain.
        w=1.16+1.08*np.clip(outward,0,1)
        m=dis<shellDist;shellDist[m]=dis[m];shellOuter[m]=outward[m];shellWidth[m]=w[m]
        sdf=np.minimum(sdf,dis-w)
       if abs(a[0]-2.85)<.01 and abs(a[1]+2.8)<.01 and abs(b[0]-4.4)<.01:
        dx=b[0]-a[0];dz=b[1]-a[1];neckT=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);neckDist=dis
      rh[mask]=h[mask];near=np.minimum(near,dis);width=1.08 if kind=='constellation' or id!='story-spiral' else 1.18
      sdf=np.minimum(sdf,dis-width)
      if id.startswith('story-'):mainDist=np.minimum(mainDist,dis)
    # For Nautilus the biological ribbon is broader outside the main road.
    # An offset thickening affords a shell-like flank, not a ring road.
    if kind=='nautilus': sdf=np.minimum(sdf,mainDist-1.13)
    mask=np.minimum(pd,sdf)
    # Exact route elevations and nearby floor pads. Smooth transition away
    # from path centre to pad centre; nearest route height is preserved.
    ph=np.array([p['h'] for p in pods])[pi];w=np.clip(-pd/.72,0,1)*np.clip((near-.30)/.70,0,1)
    H=rh*(1-w)+ph*w
    # Live Signal Courtyard radius 1.47*1.45=2.132 and arch
    # feet at z=-1.58*1.45. Keep its real floor flat and supported.
    relayD=np.hypot(X,Z);relayFix=(relayD<=2.40)|((abs(X)<.73)&(abs(Z+2.291)<.30))
    fixed=relayFix.copy();H[relayFix]=.15
    for st in d['villageStations']:
      sx,sz,sh=st['pos']; dist=np.hypot(X-sx,Z-sz); blend=np.clip((2.10*st['scale']-dist)/(.70*st['scale']),0,1); H=H*(1-blend)+sh*blend
      fixed|=dist<=1.23*st['scale']; H[dist<=1.23*st['scale']]=sh
    H[relayFix]=.15
    if RIDGEWATCH_PASS:
      # Actual level observation court, bounded inside the new geological
      # crest, not a cosmetic raised floor. Smooth the approach into it.
      dd=np.hypot(X-1.90,Z+13.50);bw=np.clip((1.30-dd)/.68,0,1);H=H*(1-bw)+3.93*bw;fixed|=dd<=.62;H[dd<=.62]=3.93
    # Smooth actual supported vertices only, enforcing a .23 grade between
    # adjacent top vertices. Avoid flattening disconnected air gaps.
    active=mask<.03
    for _ in range(64):
      for axis,dr,dc in [(0,1,0),(1,0,1),(2,1,1),(3,1,-1)]:
       r=slice(0,-1) if dr else slice(None); r2=slice(1,None) if dr else slice(None)
       c=slice(0,-1) if dc>0 else slice(1,None) if dc<0 else slice(None); c2=slice(1,None) if dc>0 else slice(0,-1) if dc<0 else slice(None)
       A=H[r,c];B=H[r2,c2];both=active[r,c]&active[r2,c2];gap=A-B;lim=.165*grid*math.hypot(dr,dc)
       change=np.where(both,np.sign(gap)*np.maximum(np.abs(gap)-lim,0)*.5,0)
       FA=fixed[r,c];FB=fixed[r2,c2]
       A-=change*np.where(FA,0,np.where(FB,2,1));B+=change*np.where(FB,0,np.where(FA,2,1))
    if kind=='nautilus':
      # Geometry of folded shell: outward slope rises into a rocky rim,
      # inward slope descends to the open ravine. Protect road shoulders,
      # actual level pad foundations and all authored side-route corridors.
      outer=np.clip(shellOuter,0,1);inner=np.clip(-shellOuter,0,1)
      flex=np.clip((shellDist-1.02)/np.maximum(shellWidth-1.02,.15),0,1)
      bank=np.where(shellDist<shellWidth+.10,(outer*.64-inner*.32)*flex**1.45,0)
      protect=np.clip((near-1.10)/.40,0,1)*np.clip(pd/.60,0,1)
      H+=bank*protect*np.where(fixed,0,1)
    if PANORAMA_PASS:
      # The exact wide inner shoulder at the upper ridge was found to reject
      # real movement due to the surrounding cut. Locally blend its physical
      # surface to the graded trail, then retain native rock beyond the shelf.
      local=np.hypot(X+1.256,Z+6.930);blend=np.clip((.90-local)/.52,0,1);blend*=np.clip((1.24-near)/.28,0,1);blend*=~fixed
      H=H*(1-blend)+rh*blend
    H+=.02
    # Deliberate platform depths differ by role, with thin engineered
    # connectors and a deep crystalline underbody beneath central modules.
    # Top faces remain the sole gameplay support; skin is a closed mesh.
    dep=np.full(X.shape,.24)
    for i,p in enumerate(pods):
      inn=np.clip((.62-pds[i])/1.32,0,1)
      depth={'flight':.75,'lens':1.45,'basin':2.20,'dock':1.55,'diamond':2.15,'industrial':2.10,'carved':2.75,'tower':3.5,'grove':1.75}[p['style']]
      dep=np.maximum(dep,.24+inn*depth)
    dep*=1+.115*np.sin(X*2.1+Z*.7)*np.sin(Z*1.35-X*.3)
    if kind=='nautilus':
      # Deep curled strata on the outer flank, projecting inward lip narrows
      # toward ravine; thick shoulders flow into strongly tapered rock roots.
      dep=np.maximum(dep,.35+np.clip((1.65-mainDist)/1.2,0,1)*1.45)
      dep=np.maximum(dep,.35+np.clip((shellWidth-shellDist)/1.30,0,1)*(1.25+1.10*np.clip(shellOuter,0,1)))
      # The rock neck is one solid arch, thick at its roots and narrow at
      # the crown. The top surface is unchanged: no invisible ledges.
      arch=.30+1.15*(abs(neckT-.50)*2)**1.85
      neckBlend=np.clip((1.40-neckDist)/.45,0,1)*np.sin(np.pi*neckT)**.55
      dep=dep*(1-neckBlend)+np.minimum(dep,arch)*neckBlend
    verts=[];faces=[];roles=[];cache={};boundary={}
    def vertex(v):
      k=tuple(round(float(q),6) for q in v[:3]);
      if k not in cache:cache[k]=len(verts);verts.append([float(q) for q in v])
      return cache[k]
    def addtri(A,B,C,role):
      ids=[vertex(q) for q in [A,B,C]]
      if len(set(ids))<3:return
      a,b,c=np.array([A[:3],B[:3],C[:3]])
      if np.linalg.norm(np.cross(b-a,c-a))<1e-8:return
      # correct top winding, keep side closure topology
      if np.cross(b-a,c-a)[1]<0:ids[1],ids[2]=ids[2],ids[1]
      faces.append(ids);roles.append(role)
      for i,j in zip(ids,ids[1:]+ids[:1]):
        key=tuple(sorted((i,j)))
        if key in boundary:del boundary[key]
        else:boundary[key]=(i,j)
    def V(i,j):return np.array([X[i,j],H[i,j],Z[i,j],dep[i,j],mask[i,j],near[i,j],pd[i,j]],float)
    def clip(T):
      P=[]
      for a,b in zip(T,T[1:]+T[:1]):
        A=a[4]<=0;B=b[4]<=0
        if A:P.append(a)
        if A!=B:P.append(a+(b-a)*a[4]/(a[4]-b[4]))
      if len(P)>2:
       # Exact linear role cuts at shared support edges. Bridge deck is the
       # part of the same solid graph outside actual rock footprints, not a
       # colored path painted onto a broad land slab.
       def split(poly,field,limit,inside):
        res=[]
        for a,b in zip(poly,poly[1:]+poly[:1]):
         A=a[field]-limit;B=b[field]-limit;ia=A<=0 if inside else A>=0;ib=B<=0 if inside else B>=0
         if ia:res.append(a)
         if ia!=ib and abs(A-B)>1e-12:res.append(a+(b-a)*A/(A-B))
        return res
       def emit(poly,role):
        for i in range(1,len(poly)-1):addtri(poly[0],poly[i],poly[i+1],role)
       if kind=='constellation':
        inside=split(P,6,0,True);outside=split(P,6,0,False)
        for j in range(1,len(inside)-1):
         tri=[inside[0],inside[j],inside[j+1]];addtri(*tri,1 if np.mean([q[5] for q in tri])<.77 else 2)
        emit(outside,3)
       else:
        for j in range(1,len(P)-1):
         tri=[P[0],P[j],P[j+1]];addtri(*tri,1 if np.mean([q[5] for q in tri])<.77 else 2 if np.mean([q[6] for q in tri])<0 else 0)
    for i in range(len(z)-1):
      for j in range(len(x)-1):
       a,b,c,e=V(i,j),V(i,j+1),V(i+1,j),V(i+1,j+1)
       if min(a[4],b[4],c[4],e[4])>0:continue
       clip([a,c,b]);clip([b,c,e])
    topn=len(faces);n=len(verts)
    # Underbody has role-dependent depth. Mesh is manifold; no loose edges.
    P=np.asarray(verts)
    for a in verts[:n]:
      px,pz=a[0],a[2]; k=int(np.argmin([math.hypot(px-p['center'][0],pz-p['center'][1]) for p in pods]));cx,cz=pods[k]['center']
      taper=min(.40,max(0,(a[3]-.38)*.15)) if a[6]<.10 else 0
      nx=px+(cx-px)*taper;nz=pz+(cz-pz)*taper
      verts.append([nx,a[1]-a[3],nz,a[3],a[4],a[5],a[6]])
    for a,b,c in faces[:topn]:faces.append([a+n,c+n,b+n]);roles.append(4)
    if kind=='nautilus':
      # Two continuous intermediate rock rings on the real boundary. They
      # follow uneven bedding around the sculpted cliff, not projected bands.
      layers={}
      for v in set(q for edge in boundary.values() for q in edge):
       p=np.array(verts[v],float);b=np.array(verts[v+n],float);phase=.065*np.sin(p[0]*.8+p[2]*.57)+.04*np.sin(p[2]*1.7)
       ids=[]
       for t,k in ((.22+phase,.12),(.58+phase,.47)):
        q=p.copy();q[0]=p[0]+(b[0]-p[0])*k;q[2]=p[2]+(b[2]-p[2])*k;q[1]=p[1]+(b[1]-p[1])*t
        ids.append(len(verts));verts.append(q.tolist())
       layers[v]=[v,*ids,v+n]
      for a,b in boundary.values():
       A,B=layers[a],layers[b]
       for j,role in enumerate([4,6,7]):
        faces.extend([[B[j],A[j],A[j+1]],[B[j],A[j+1],B[j+1]]]);roles.extend([role,role])
    else:
      for a,b in boundary.values():
       faces.extend([[b,a,a+n],[b,a+n,b+n]]);role=5 if kind=='constellation' and (verts[a][6]+verts[b][6])*.5>.05 else 4;roles.extend([role,role])
    V=np.asarray(verts,dtype=float)[:,:3];F=np.asarray(faces,dtype=np.uint16);R=np.asarray(roles,dtype=np.uint8)
    # exact topology edge incidence
    E={}
    for a,b,c in faces:
      for p,q in ((a,b),(b,c),(c,a)):
       k=tuple(sorted((p,q)));E[k]=E.get(k,0)+1
    info={'kind':kind,'vertices':len(V),'triangles':len(F),'topTriangles':topn,'boundaryEdges':len(boundary),'nonManifoldEdges':sum(v!=2 for v in E.values()),'modules':pods,'layout':d}
    return V,F,R,info
def enc(a):return base64.b64encode(a.tobytes()).decode()
out={};layouts={};reports={}
for kind,source in [('constellation','constellation'),('nautilus','nautilus'),('nautilus-panorama','nautilus'),('nautilus-ridgewatch','nautilus')]:
 PANORAMA_PASS=kind in ('nautilus-panorama','nautilus-ridgewatch')
 RIDGEWATCH_PASS=kind=='nautilus-ridgewatch'
 V,F,R,info=build(source)
 out[kind]={'positions':enc(V.astype('<f4')),'faces':enc(F.astype('<u2')),'role':enc(R),'triangleCount':len(F)}
 layouts[kind]=info['layout'];reports[kind]=info
 np.savez('/tmp/wren-signal-'+kind+'.npz',vertices=V,faces=F,roles=R)
(W/'signal-morphology-data.js').write_text('// Generated original closed geometry, no runtime polygon construction.\nexport const SIGNAL_MORPHOLOGY_DATA='+json.dumps(out,separators=(',',':'))+';\n')
(W/'signal-morphology-layout.js').write_text('// Offline authored alternatives; original B remains default.\nexport const MORPHOLOGY_LAYOUTS='+json.dumps(layouts,separators=(',',':'))+';\nexport const morphologyId=typeof location!==\'undefined\'?new URLSearchParams(location.search).get(\'morph\'):(typeof process!==\'undefined\'?process.env.MORPHOLOGY:null);\nexport const morphologyEnabled=()=>morphologyId in MORPHOLOGY_LAYOUTS;\n')
Path('/tmp/wren-signal-morphology-report.json').write_text(json.dumps(reports,indent=2))
for k,r in reports.items():print(k,{a:r[a] for a in ['vertices','triangles','topTriangles','boundaryEdges','nonManifoldEdges']})
