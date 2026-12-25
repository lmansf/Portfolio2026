// Original reference-guided Atlas cat. Continuous indexed surface-net
// sculpt, true recessed eyes/lids, explicit smooth skin weights. No images,
// particles, network calls, textures or additional draws. Story code only
// calls animateCat(mode, clock, gesture) and floorOffset(roll, yScale).
import { RAGAMUFFIN_SCULPT as D } from './ragamuffin-sculpt-data.js';
function bytes(s){const raw=atob(s),a=new Uint8Array(raw.length);for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);return a;}
function u16(s,signed=false){const a=bytes(s),view=new DataView(a.buffer),out=signed?new Int16Array(a.length/2):new Uint16Array(a.length/2);for(let i=0;i<out.length;i++)out[i]=signed?view.getInt16(i*2,true):view.getUint16(i*2,true);return out;}
export function createPhotoRagamuffin(T,material){
 const raw=u16(D.p,true),pos=new Float32Array(raw.length),cr=u16(D.c),color=new Float32Array(cr.length),skin=bytes(D.w),index=u16(D.i);
 for(let i=0;i<raw.length;i++){pos[i]=raw[i]/1e5;color[i]=cr[i]/65535;}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals();geo.attributes.normal.setUsage(T.DynamicDrawUsage);
 const restP=pos.slice(),normal=geo.attributes.normal.array,restN=normal.slice();
 const joints=[[0,0,0],[.078,.149,0],[-.082,.102,-.039],[-.082,.102,.039],[.077,.102,-.039],[.077,.102,.039],[-.106,.139,0]];
 const bones=joints.map(p=>({p,m:new T.Matrix4(),nm:new T.Matrix3()})),t=new T.Vector3(),neg=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),scale=new T.Vector3(),tmp=new T.Matrix4();
 // Compact precomputed influences. Byte compression is normalized per
 // vertex, so weights still sum exactly one in the articulated mesh.
 const indices=new Uint8Array(D.n*3),weights=new Float32Array(D.n*3);
 for(let v=0;v<D.n;v++){
  let influences=[];for(let j=0;j<7;j++)if(skin[v*7+j])influences.push([j,skin[v*7+j]]);
  influences.sort((a,b)=>b[1]-a[1]);influences=influences.slice(0,3);let total=influences.reduce((s,p)=>s+p[1],0)||1;
  for(let i=0;i<influences.length;i++){indices[v*3+i]=influences[i][0];weights[v*3+i]=influences[i][1]/total;}
 }
 function bone(i,rx=0,ry=0,rz=0,stretch=1){
  const b=bones[i],p=b.p;
  q.setFromEuler(e.set(rx,ry,rz));b.m.compose(t.set(...p),q,scale.set(1,stretch,1));tmp.makeTranslation(...neg.set(-p[0],-p[1],-p[2]).toArray());b.m.multiply(tmp);b.nm.getNormalMatrix(b.m);
 }
 function deform(){
  for(let v=0;v<D.n;v++){
   const j=v*3,x=restP[j],y=restP[j+1],z=restP[j+2],nx=restN[j],ny=restN[j+1],nz=restN[j+2];let X=0,Y=0,Z=0,NX=0,NY=0,NZ=0;
   for(let h=0;h<3;h++){const w=weights[j+h];if(w<=0)continue;const b=bones[indices[j+h]],m=b.m.elements,n=b.nm.elements;
    X+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);Y+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);Z+=w*(m[2]*x+m[6]*y+m[10]*z+m[14]);
    NX+=w*(n[0]*nx+n[3]*ny+n[6]*nz);NY+=w*(n[1]*nx+n[4]*ny+n[7]*nz);NZ+=w*(n[2]*nx+n[5]*ny+n[8]*nz);
   }
   const l=Math.hypot(NX,NY,NZ)||1;pos[j]=X;pos[j+1]=Y;pos[j+2]=Z;normal[j]=NX/l;normal[j+1]=NY/l;normal[j+2]=NZ/l;
  }
  geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;
 }
 const mesh=new T.Mesh(geo,material);mesh.name='WorkshopSliceDetailAtlasTestSubject';mesh.userData.noCollide=true;mesh.userData.live=true;mesh.castShadow=false;mesh.receiveShadow=false;geo.boundingSphere=new T.Sphere(new T.Vector3(-.02,.15,0),.34);
 const mix=(a,b,f)=>a+(b-a)*Math.max(0,Math.min(1,f));let last='';
 mesh.userData.animateCat=(mode,clock,gesture=0)=>{
  const dynamic=['walk','meerkat','crouch','jump','swat','hop','groom'].includes(mode),key=dynamic?mode+':'+clock+':'+gesture:mode;if(key===last)return;last=key;
  const walk=mode==='walk',w=walk?gesture:clock*11,stand=mode==='meerkat',sit=mode==='sit',jump=mode==='jump'||mode==='hop',crouch=mode==='crouch',swat=mode==='swat',groom=mode==='groom';
  for(let i=0;i<4;i++){let rz=0,rx=0;const front=i>=2;if(walk){rz=Math.sin(w+((i===0||i===3)?0:Math.PI))*.37;}else if(stand){rz=front?-.82:-.84;rx=front?(i===2?.13:-.13):0;}else if(sit){rz=front?-.70:.46;}else if(crouch){rz=front?-.30:.38;}else if(jump){rz=front?mix(-.65,.30,gesture):mix(.58,-.35,gesture);}else if(swat&&i===3){rz=.72*Math.sin(Math.PI*gesture);rx=-.55*Math.sin(Math.PI*gesture);}else if(groom&&i===3){rz=1.18+.15*Math.sin(clock*6);rx=-.20;}bone(i+2,rx,0,rz,sit&&front?1.58:1);}
  const look=stand?(gesture<.52?-.24:Math.sin((gesture-.52)*Math.PI*4)*.35):groom?-.15:swat?.20:walk?Math.sin(clock*2.1)*.12:0;
  const dip=stand?(-.89+(gesture<.52?-.09:0))*Math.min(1,gesture/.22):sit?-.58:crouch?-.15:jump?-.12:swat?-.12:groom?-.42+.08*Math.sin(clock*5):walk?-.08-.09*Math.abs(Math.sin(clock*2.5)):0;
  bone(0);bone(1,0,look,dip);bone(6,0,walk?Math.sin(clock*4)*.16:stand?.12:0,stand?-.82:sit?-.35:crouch?-.12:jump?-.43:groom?-.16:walk?Math.sin(clock*2.1)*.08:0);deform();
 };
 mesh.userData.floorOffset=(roll,sy)=>{let y=Infinity;const C=Math.cos(roll),S=Math.sin(roll);for(let i=0;i<pos.length;i+=3)y=Math.min(y,pos[i]*S+pos[i+1]*sy*C);return -y;};
 // Diagnostics: true min foot height and skin binding continuity.
 mesh.userData.catPoseMetrics=(roll,sy)=>{const C=Math.cos(roll),S=Math.sin(roll);let foot=Infinity,lowest=Infinity;for(let j=0;j<D.n;j++){const i=j*3,y=pos[i]*S+pos[i+1]*sy*C;lowest=Math.min(lowest,y);if(restP[i+1]<.039&&skin[j*7+2]+skin[j*7+3]+skin[j*7+4]+skin[j*7+5]>160)foot=Math.min(foot,y);}return {foot,lowest,triangles:index.length/3,vertices:D.n};};
 mesh.userData.animateCat('rest',0,0);return mesh;
}
