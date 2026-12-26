// A single working watershed: actual native F ravine, catchment pool,
// successive stone spillways and root-driven planting. This is a new
// opt-in art candidate; the accepted F terrain/support mesh is untouched.
import * as T from './vendor/three.module.min.js';
const dist=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
const rails=[[-4.34,-3.85],[-3.85,-3.18],[-3.18,-2.52],[-2.52,-1.85],[-1.85,-1.18],[-1.18,-.54],[-.54,.04]];
const centre=(plan,z)=>{const p=plan.stream;for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i];if(z<=b[1]&&z>=a[1])return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);}return z<p[0][1]?p[0][0]:p.at(-1)[0];};
// The thalweg is measured from native rendered terrain, never guessed from
// nominal design elevations. Restrict search to the actual channel corridor.
function bed(plan,heightAt,z){const x0=centre(plan,z),points=[];for(let i=-7;i<=7;i++){const x=x0+i*.035,y=heightAt(x,z);if(y!=null)points.push({x,y,z});}return points.sort((a,b)=>a.y-b.y)[0]??null;}
function shore(heightAt,q,y,side){let a=q.x;for(let i=1;i<=22;i++){let x=q.x+side*i*.026,h=heightAt(x,q.z);if(h==null||h>y+.015){let lo=a,hi=x;for(let j=0;j<6;j++){let m=(lo+hi)*.5,v=heightAt(m,q.z);if(v==null||v>y+.015)hi=m;else lo=m;}return lo;}a=x;}return a;}
export function waterworksPlan(plan,heightAt){
 const sections=[],sills=[];let prior=Infinity;
 for(let k=0;k<rails.length;k++){
  const [a,b]=rails[k],N=Math.ceil((b-a)/.045),rows=[];for(let j=0;j<=N;j++){let q=bed(plan,heightAt,a+(b-a)*j/N);if(q)rows.push(q);}
  if(rows.length<3)continue;
  let y=Math.min(prior-.065,Math.max(...rows.map(q=>q.y))+.065);prior=y;
  const actual=rows.map(q=>({...q,level:y,left:shore(heightAt,q,y,-1),right:shore(heightAt,q,y,1)}));
  sections.push({level:y,rows:actual});
  if(k<rails.length-1){const q=actual.at(-1);sills.push({...q,width:q.right-q.left});}
 }
 return {sections,sills};
}
// Two-sided opaque water, one draw. Horizontal pools read as actual
// impounded surfaces; falling sheets join successive native-backed lips.
export function waterworksWater(plan,heightAt,parent){const W=waterworksPlan(plan,heightAt),p=[],c=[],ix=[];const colors=['#4f817d','#75aaa0','#a5c8b9','#3b6965'].map(x=>new T.Color(x));
 const add=(v,col)=>{const i=p.length/3;p.push(...v);c.push(col.r,col.g,col.b);return i;};
 for(let k=0;k<W.sections.length;k++){const s=W.sections[k],q0=p.length/3;
  for(let j=0;j<s.rows.length;j++){const q=s.rows[j],y=s.level+.008,a=q.left,b=q.right;for(let l=0;l<4;l++){let x=a+(b-a)*l/3,col=colors[l===0||l===3?3:l===1?0:1].clone();if(j===0&&k)col.lerp(colors[2],.65);else col.multiplyScalar(.97+.025*Math.sin(q.z*31+l*1.1));add([x,y,q.z],col);}}
  for(let j=1;j<s.rows.length;j++)for(let l=0;l<3;l++){const a=q0+(j-1)*4+l,b=a+4;ix.push(a,b,a+1,a+1,b,b+1);}
  if(k){const a=W.sections[k-1].rows.at(-1),b=s.rows[0],lo=Math.max(a.left,b.left),hi=Math.min(a.right,b.right);if(hi>lo){const j=p.length/3;add([lo,a.level+.008,a.z-.012],colors[2]);add([hi,a.level+.008,a.z-.012],colors[1]);add([lo,b.level+.008,b.z+.028],colors[1]);add([hi,b.level+.008,b.z+.028],colors[2]);ix.push(j,j+2,j+1,j+1,j+2,j+3);}}
 }
 const last=W.sections.at(-1)?.rows.at(-1);if(last){let j=p.length/3;add([last.left,last.level,last.z],colors[1]);add([last.right,last.level,last.z],colors[2]);add([last.x-.05,last.level-.55,last.z+.08],colors[0]);add([last.x+.05,last.level-.55,last.z+.08],colors[1]);ix.push(j,j+2,j+1,j+1,j+2,j+3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='DataNativeWaterworks';m.userData.noCollide=true;parent.add(m);return {...W,mesh:m,triangles:ix.length/3};
}
const beds=[
 {p:[[-3.0,4.63],[-1.48,4.77],[-1.54,5.58],[-2.68,5.69]],wet:false},
 {p:[[1.10,3.25],[1.55,2.62],[2.42,2.34],[2.42,3.27],[1.67,3.60]],wet:false},
 {p:[[-8.42,2.65],[-7.12,2.65],[-7.12,3.70],[-8.15,3.98]],wet:true},
 {p:[[7.94,-2.48],[8.65,-2.42],[8.70,-.72],[8.0,-.60]],wet:false},
 {p:[[3.0,6.36],[4.62,6.42],[4.62,7.11],[3.48,7.47]],wet:true}
];
const inside=(x,z,P)=>{let hit=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
export function waterworksDetails(plan,heightAt){
 const routes=plan.routes.flatMap(r=>r.p.slice(1).map((b,i)=>({a:r.p[i],b,w:r.kind==='main'?.78:r.kind==='dock'?.65:.69}))),roots=[...plan.stations.map(s=>[...s.pos.slice(0,2),s.r]),...Object.values(plan.city).map(c=>[...c.to,Math.hypot(...c.half)]),[...plan.park.slice(0,2),1.08],[-1.17,5.18,.36],[1.53,5.18,.36]];
 const safe=(x,z,r)=>!routes.some(q=>dist(x,z,q.a,q.b)<q.w+r+.07)&&!roots.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+r+.09);
 const blocks=[],plants=[],W=waterworksPlan(plan,heightAt);
 // Sill stones at actual channel bed. Each is bed-backed, crest only
 // millimetres above impounded level, with a visible downstream face.
 for(const [j,s] of W.sills.entries()){if(s.width<.075)continue;const n=Math.max(2,Math.ceil(s.width/.15));for(let i=0;i<n;i++){const w=s.width/n,x=s.left+w*(i+.5),z=s.z-.014,r=Math.hypot(w*.5,.06),y=heightAt(x,z);if(y==null||!safe(x,z,r))continue;const top=s.level-.016+(i===Math.floor(n/2)?-.032:0);if(top-y<.035)continue;blocks.push({x,z,y:y-.035,top,w:w+.009,d:.105,r,yaw:0,kind:'sill',j});}}
 // Retaining walls trace wet banks at a rhythm of masonry bays, with
 // foundation and visible cap course. No stone may enter protected path.
 for(const [j,s] of W.sections.entries())for(const side of [-1,1]){for(let i=1;i<s.rows.length-1;i+=4){const q=s.rows[i],p=s.rows[i+1],x=(side<0?q.left:q.right)+side*.08,z=q.z,y=heightAt(x,z),r=.096;if(y==null||!safe(x,z,r)||y>q.level+.5||y<q.level-.22)continue;const top=Math.max(q.level+.10,y+.09);blocks.push({x,z,y:y-.055,top,w:.18,d:.13,r,yaw:Math.PI/2,kind:'bank',j});}}
 // Dense contiguous ground-level native planting beds; systematic spacing
 // instead of random scattered objects. No tall foliage in camera corridor.
 for(const [j,B] of beds.entries()){
  // Retaining toe on the exposed garden boundary (not a freestanding
  // decorative planter). Follow actual ground at each segment midpoint.
  const P=B.p;for(let e=0;e<P.length;e++){const a=P[e],b=P[(e+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/.19);for(let i=0;i<n;i++){const t=(i+.5)/n,x=a[0]+dx*t,z=a[1]+dz*t,y=heightAt(x,z),r=Math.hypot(L/n*.5,.045);if(y==null||y<-.045||!safe(x,z,r))continue;const p0=heightAt(x-dx/(2*n),z-dz/(2*n)),p1=heightAt(x+dx/(2*n),z+dz/(2*n));if(p0==null||p1==null||Math.abs(p1-p0)>.07)continue;blocks.push({x,z,y:Math.min(y,p0,p1)-.028,top:Math.max(y,p0,p1)+.075,w:L/n+.008,d:.09,r,yaw:-Math.atan2(dz,dx),kind:'garden',j});}}
  const xs=B.p.map(p=>p[0]),zs=B.p.map(p=>p[1]);for(let x=Math.min(...xs)+.10;x<Math.max(...xs);x+=.16)for(let z=Math.min(...zs)+.10;z<Math.max(...zs);z+=.17){if(!inside(x,z,B.p)||!safe(x,z,.085))continue;const y=heightAt(x,z);if(y==null||y<-.045||[[.07,0],[-.07,0],[0,.07],[0,-.07]].some(([dx,dz])=>{const v=heightAt(x+dx,z+dz);return v==null||Math.abs(v-y)>.07;}))continue;plants.push({x,z,y,wet:B.wet,bed:j,scale:.8+.18*Math.sin(x*12+z*21)});}}
 return {blocks,plants};
}
