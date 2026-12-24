// Wren's ceramic scout body. Same silhouette, twin curved optics and mint signal
// as the intro design. A small reusable scene graph, with no animation loop.
import * as T from '../../world/vendor/three.module.min.js';
import {mergeGeometries} from '../../world/vendor/jsm/BufferGeometryUtils.js';
export function makeWren(){
 const root=new T.Group(), hull=new T.Group();root.add(hull);
 const ceramic=new T.MeshStandardMaterial({color:0xc4cdc0,metalness:.36,roughness:.28});
 const underside=new T.MeshStandardMaterial({color:0x788780,metalness:.55,roughness:.39});
 const wingShell=new T.MeshStandardMaterial({vertexColors:true,metalness:.36,roughness:.31});
 const glass=new T.MeshStandardMaterial({color:0x08171b,metalness:.35,roughness:.15});
 const silver=new T.MeshStandardMaterial({color:0x9faea8,metalness:.70,roughness:.29});
 const mint=new T.MeshBasicMaterial({color:0xb9fff0,toneMapped:false}),blue=new T.MeshBasicMaterial({color:0x9bd6fb,toneMapped:false});
 const all=new Map();
 function push(g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
  if(g.index){const n=g.toNonIndexed();g.dispose();g=n}g.deleteAttribute('uv');g.applyMatrix4(mat);if(!all.has(m))all.set(m,[]);all.get(m).push(g)
 }
 // Elliptic sections at authored stations; smooth normals around the swept wings.
 function loft(stations,axis,side=1,n=24){
  const path=new T.CatmullRomCurve3(stations.map(a=>new T.Vector3(a[0],a[1],a[2])));
  const thick=new T.CatmullRomCurve3(stations.map(a=>new T.Vector3(a[3],a[4],0)));
  const pts=[],idx=[],steps=stations.length*5;
  for(let i=0;i<=steps;i++){let p=path.getPoint(i/steps),s=thick.getPoint(i/steps);for(let j=0;j<n;j++){let a=j/n*Math.PI*2;const c=Math.cos(a),v=Math.sin(a);pts.push(axis==='x'?p.x*side:p.x+c*Math.max(.002,s.x),p.y+v*Math.max(.002,s.y),axis==='x'?p.z+c*Math.max(.002,s.x):p.z)}}
  for(let i=0;i<steps;i++)for(let j=0;j<n;j++){let a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
  // Ensure outward orientation for all mirrored sections.
  let pos=g.attributes.position,normal=g.attributes.normal;const k=Math.floor(steps/2)*n;let expected=axis==='x'?normal.getZ(k):normal.getX(k);
  if(expected<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];g.setIndex(idx);g.computeVertexNormals()}return g
 }
 push(loft([[0,-.035,-.69,.006,.006],[0,.00,-.46,.20,.12],[0,-.015,-.18,.31,.23],[0,.025,.14,.30,.25],[0,-.065,.40,.20,.13],[0,-.23,.49,.008,.012]],'z'),ceramic);
 for(const s of [-1,1]){
  // One actual continuous wing shell. The former second underside loft
  // intersected and then separated at the tapered tips, producing a dark
  // clipping seam. Paint the two finishes onto the existing single mesh.
  const wing=loft([[.12,.04,-.08,.44,.15],[.34,-.01,-.02,.38,.115],[.62,-.045,-.15,.26,.075],[.86,-.13,-.32,.12,.035],[1.10,-.22,-.51,.003,.003]],'x',s),top=new T.Color(0xc4cdc0),bottom=new T.Color(0x788780),col=new T.Color(),colors=new Float32Array(wing.attributes.position.count*3);
  for(let i=0;i<wing.attributes.position.count;i++){const v=Math.sin((i%24)/24*Math.PI*2),f=T.MathUtils.smoothstep(v,-.34,.25);col.copy(bottom).lerp(top,f).toArray(colors,i*3);}wing.setAttribute('color',new T.BufferAttribute(colors,3));push(wing,wingShell);
  // A delicate contrasting seam completes the avian silhouette.
  push(loft([[.29,.105,.08,.02,.007],[.52,.029,-.01,.026,.009],[.76,-.075,-.26,.016,.007],[.99,-.198,-.45,.002,.002]],'x',s,12),silver);
  // Separate brushed nacelles nestled into the lower wings, blue down-firing ports.
  push(new T.SphereGeometry(1,20,12),silver,s*.43,-.145,-.05,.19,.16,.245);
  push(new T.CylinderGeometry(.116,.13,.038,20),glass,s*.43,-.280,.005);
  push(new T.TorusGeometry(.087,.017,6,20),blue,s*.43,-.303,.005,1,1,1,-Math.PI/2);
  push(new T.CircleGeometry(.061,20),mint,s*.43,-.304,.005,1,1,1,Math.PI/2);
 }
 // Keel and a flowing dorsal sail, not a generic round pod.
 push(loft([[0,.11,-.48,.01,.012],[0,.29,-.33,.065,.11],[0,.205,-.05,.125,.13],[0,.12,.20,.16,.055],[0,.045,.31,.006,.01]],'z',1,18),ceramic);
 push(loft([[0,-.27,.07,.05,.06],[0,-.26,.26,.11,.07],[0,-.43,.42,.008,.009]],'z',1,18),underside);
 // Smoked, curved visor wraps across the face.
 push(new T.SphereGeometry(1,28,14),glass,0,.012,.285,.313,.145,.178);
 // Tiny twin crescent optics on the visor. Separate mesh for blink expression.
 const eyes=new T.Group();hull.add(eyes);
 for(const s of [-1,1]){
  const geo=new T.TorusGeometry(.052,.009,6,16,Math.PI*.83);
  const eye=new T.Mesh(geo,mint);eye.position.set(s*.125,.036,.460);eye.rotation.y=s*.20;eye.rotation.z=.30;eyes.add(eye)
 }
 for(const [m,gs] of all){const merged=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());hull.add(new T.Mesh(merged,m))}
 root.userData={hull,eyes};return root
}
