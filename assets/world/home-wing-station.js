// Visible structural stone station, traversable landing platform and a real
// ramp back to the public landscape. Mechanical lever is world-native.
import * as T from './vendor/three.module.min.js';
import {canopySupport} from './home-canopy-exchange.js';
import {wingCareerOn} from './home-wing-config.js';
const Y=1.278;
export function buildWingStation(native){const group=new T.Group();group.name='LivingWingAdmissionStation';const V=[],I=[],C=[],col=new T.Color();function put(x,y,z,c){const i=V.length/3;V.push(x,y,z);col.set(c);C.push(col.r,col.g,col.b);return i;}function tri(a,b,c){I.push(a,b,c)}function quad(P,color){const ids=P.map(p=>put(...p,color));tri(ids[0],ids[1],ids[2]);tri(ids[0],ids[2],ids[3]);}
 const deck=[[14.72,Y,11.52],[16.65,Y,11.52],[16.65,Y,14.48],[14.72,Y,14.48]],end=[[18.65,native.surface(18.65,12.65)??.02,12.65],[18.65,native.surface(18.65,14.15)??.02,14.15]],ramp=[[16.65,Y,12.25],end[0],end[1],[16.65,Y,13.75]];quad(deck,'#b5a38b');quad(ramp,'#b5a38b');
 // Career route turns north off the admission court: a visible sloped
 // stone apron provides continuous physical support rather than asking the
 // owl to drop .20 units off the deck. The old deck/ramp remain untouched.
 const aprons=[];
 if(wingCareerOn()){
 const x0=14.72,x1=15.48,z0=14.48,z1=15.44,nx=8,nz=8;
 const point=(i,j)=>{const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz,t=j/nz,foot=native.surface(x,z1)??Y,h=native.surface(x,z)??Y;
 const linear=Y+(foot-Y)*t;return[x,j===0?Y:j===nz?foot:Math.max(linear,h+.008),z];};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)quad([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],'#b5a38b');
 // Only longitudinal exterior edges; top joins original deck and the native foot.
 for(const i of[0,nx])for(let j=0;j<nz;j++)aprons.push([point(i,j),point(i,j+1)]);
 }
 const topGeom=new T.BufferGeometry();topGeom.setAttribute('position',new T.Float32BufferAttribute(V.slice(),3));topGeom.setAttribute('color',new T.Float32BufferAttribute(C.slice(),3));topGeom.setIndex(I.slice());topGeom.computeVertexNormals();const top=new T.Mesh(topGeom,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}));top.name='WingStationWalkableTop';group.add(top);
 V.length=I.length=C.length=0;for(const [a,b]of aprons)quad([a,[a[0],Math.min(a[1],native.surface(a[0],a[2])??a[1]),a[2]],[b[0],Math.min(b[1],native.surface(b[0],b[2])??b[1]),b[2]],b],'#7e8271');for(const p of [deck,ramp])for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.2);for(let k=0;k<n;k++){const P=[],f=k/n,g=(k+1)/n;for(const u of [f,g]){const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u;P.push([x,y,z],[x,Math.min(y,native.surface(x,z)??.02),z]);}quad([P[0],P[1],P[3],P[2]],'#7e8271');}}
 const wallGeom=new T.BufferGeometry();wallGeom.setAttribute('position',new T.Float32BufferAttribute(V,3));wallGeom.setAttribute('color',new T.Float32BufferAttribute(C,3));wallGeom.setIndex(I);wallGeom.computeVertexNormals();const walls=new T.Mesh(wallGeom,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));walls.name='WingStationSolidStoneFoot';walls.userData.terrainCameraSolid=true;group.add(walls);
 const lever=new T.Group();lever.name='WingMechanicalTurnoutLever';lever.position.set(15.8,Y,13);const mat=(c,m=0)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:.8});const base=new T.Mesh(new T.BoxGeometry(.37,.11,.34),mat('#575d57'));base.position.y=.055;lever.add(base);const housing=new T.Mesh(new T.BoxGeometry(.17,.38,.19),mat('#857d6a'));housing.position.y=.25;lever.add(housing);const arm=new T.Group();arm.position.y=.38;lever.add(arm);const pole=new T.Mesh(new T.CylinderGeometry(.025,.027,.38,8),mat('#927450',.15));pole.position.y=.19;arm.add(pole);const grip=new T.Mesh(new T.SphereGeometry(.065,8,6),mat('#d8b47b'));grip.position.y=.40;arm.add(grip);const flag=new T.Mesh(new T.BoxGeometry(.23,.13,.035),mat('#76b89b'));flag.position.set(0,.21,.12);lever.add(flag);group.add(lever);let selected='canopy';function tick(dt,next){selected=next;const t=selected==='canopy'?-.48:.48;arm.rotation.z+=(t-arm.rotation.z)*Math.min(1,dt*9);flag.material.color.set(selected==='canopy'?'#76b89b':'#d7a065');}
 return{group,support:canopySupport(topGeom),top,walls,lever,tick,owns(o){for(let p=o;p;p=p.parent)if(p===lever)return true;return false;}};
}
