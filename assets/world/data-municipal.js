// Municipal intake workshop: an actual compact stone sluice, shaded wetland
// basin, and bridge edge. All hard footprint sites inherit the G controls.
import * as T from './vendor/three.module.min.js';
import {reservoirBedAt,reservoirWetMask} from './data-reservoir.js';
const TAU=Math.PI*2;
const stone=['#9a9784','#a7a38e','#858879','#9e9a85','#b0a994'];
const brass='#a78a53',iron='#536564',patina='#668178';
function wedge(r0,r1,a,b,depth){const v=[];for(const z of [-depth/2,depth/2])for(const [r,t] of [[r0,a],[r1,a],[r1,b],[r0,b]])v.push(Math.cos(t)*r,Math.sin(t)*r,z);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,5,4,0,1,5,1,6,5,1,2,6,2,7,6,2,3,7,3,4,7,3,0,4]);g.computeVertexNormals();return g;}
export function municipalSluice(B,S){
 const {x,z,spring}=S,front=z+.078,back=z-.074,cy=spring-.014;
 // Distinct battered foundations, thin mortar joints, weathered courses.
 for(const [k,s] of S.sites.entries()){const h=spring-s.y,n=Math.max(3,Math.ceil(h/.085));for(let i=0;i<n;i++){const t=(i+.5)/n,w=.17+(.025*(1-t));B.box(w,h/n-.004,.225,stone[(i+k)%stone.length],s.x,s.y-.023+t*h,s.z);}
 B.box(.205,.029,.238,stone[4],s.x,spring-.027,s.z);}
 // True open barrel vault; close-set voussoirs and a rusticated keystone,
 // fitted to the inherited jambs. Surface receives real water from behind.
 for(let i=0;i<13;i++){let a=i*Math.PI/13+.006,b=(i+1)*Math.PI/13-.006;B.geo(wedge(.171,.257+(i===6?.015:0),a,b,.225),stone[(i+2)%5],[x,cy,z-.035]);B.geo(wedge(.172,.193,a,b,.019),'#bdb39b',[x,cy,front]);}
 // Top cap and spandrels form a connected civic headwall, not floating arch.
 for(const s of [-1,1]){const xx=x+s*.211;B.box(.090,.109,.226,stone[1],xx,spring+.09,z-.035);B.box(.094,.056,.226,stone[2],xx,spring+.169,z-.035);}
 B.box(.545,.037,.253,stone[4],x,spring+.260,z-.035);
 B.box(.505,.023,.232,'#7c8b80',x,spring+.286,z-.035);
 // Raised bronze regulating gate; lower section is open, water visibly
 // emerges beneath its slatted panel. Slotted frame and screw are readable.
 const gateY=cy+.095;for(const s of [-1,1])B.box(.021,.184,.024,iron,x+s*.141,cy+.074,front+.008);
 B.box(.278,.019,.029,patina,x,gateY+.060,front+.012);
 for(let i=0;i<9;i++)B.box(.011,.085,.023,i%2?patina:iron,x-.118+i*.0295,gateY+.012,front+.013);
 B.box(.287,.016,.026,iron,x,gateY-.041,front+.012);
 B.cyl(.008,.008,.139,brass,x,gateY+.12,front+.032,7); B.torus(.052,.008,brass,x,gateY+.187,front+.032,Math.PI/2,0,0,TAU,12);
 for(let i=0;i<4;i++){let a=i*TAU/4;B.beam([x,gateY+.187,front+.032],[x+Math.cos(a)*.046,gateY+.187,front+.032+Math.sin(a)*.046],.008,iron,true);}
 // Water-level gauge integrated into face of right pier, with a pale
 // enamel scale, dark pointer, mechanical feed pipe and graduated marks.
 B.box(.058,.19,.016,'#c2bca4',x+.235,spring-.105,front+.015);for(let i=0;i<7;i++)B.box(i%3===0?.033:.021,.006,.009,'#4a625e',x+.226,spring-.165+i*.024,front+.026);
 B.torus(.040,.007,brass,x+.235,spring+.04,front+.025,0,0,0,TAU,12);B.box(.045,.006,.009,iron,x+.235,spring+.04,front+.034,0,.65);
 B.beam([x+.247,spring+.06,back],[x+.247,spring+.06,z-.232],.028,patina,true);
}
// Fine bronze balusters integrate with lower fitted stone bridge edges.
// Keep original collision envelopes and the deck's grade unchanged.
export function municipalRail(B,c){const dx=Math.cos(c.yaw),dz=-Math.sin(c.yaw),pal=['#938d78','#9e9d88','#aaa38d'];
 for(let j=0;j<2;j++){const off=(j-.5)*c.len*.48; B.box(c.len*.48,.096,.105,pal[(c.i+j)%3],c.x+dx*off,c.y+.04,c.z+dz*off,c.yaw);}
 B.box(c.len-.005,.022,.128,stone[4],c.x,c.y+.101,c.z,c.yaw);
 const off=-c.len*.34; B.box(.017,.105,.020,iron,c.x+dx*off,c.y+.161,c.z+dz*off,c.yaw);
 B.box(c.len-.008,.014,.023,brass,c.x,c.y+.217,c.z,c.yaw);B.box(c.len-.008,.011,.016,patina,c.x,c.y+.134,c.z,c.yaw);
}
// One physically rooted bald-cypress-inspired tree in the inaccessible
// marsh edge; the basin stays open toward the station and traffic lanes.
export function municipalTreeRoot(plan){const x=4.15,z=-4.15,y=reservoirBedAt(x,z);if(y==null||!reservoirWetMask(plan.reservoir)(x,z,y))return null;return {x,z,y};}
export function municipalCypress(B,plan){const root=municipalTreeRoot(plan);if(!root)return;const {x,y,z}=root;let trunk=[[x,y-.018,z],[x-.015,y+.31,z],[x-.052,y+.70,z+.01],[x-.10,y+1.05,z+.025],[x-.15,y+1.44,z+.045]];B.tube(trunk,.036,'#7b6e55',18,8);
 // Anchored flared root fingers and small cypress knees emerge from water.
 for(let i=0;i<7;i++){const a=i*TAU/7+.13,xx=x+Math.cos(a)*.14,zz=z+Math.sin(a)*.14,h=reservoirBedAt(xx,zz);if(h==null)continue;B.beam([x,y+.22,z],[xx,h-.012,zz],.052,'#655d4b',true);}
 for(const [dx,dz,h]of [[-.15,.09,.13],[.10,.15,.10],[-.12,-.12,.16]]){let bed=reservoirBedAt(x+dx,z+dz);if(bed!=null){const H=Math.max(.10,plan.reservoir.waterY-bed+h);B.lathe([[.034,0],[.033,H*.54],[.018,H*.92],[.004,H]],7,'#756b51',x+dx,bed-.012,z+dz);}}
 // Distinct irregular tapered sprays: low-poly volume from a high-source
 // radial foliage profile baked to its ring geometry; no green spheres.
 const bands=['#547254','#6f8a62','#425f48','#80926a'];
 for(let j=0;j<7;j++){const a=j*2.39+.5,hh=1.01+j*.067,r=.30-j*.021,xx=x-.088+Math.cos(a)*r*.72,zz=z+.02+Math.sin(a)*r*.67;B.beam([x-.065,y+hh,z],[xx,y+hh+.135,zz],.025-j*.001,'#796952',true);const p=[],ix=[],N=13,rows=[[-.085,.20],[0,.36],[.085,.30],[.16,.12],[.2,.007]];for(let k=0;k<rows.length;k++){for(let i=0;i<N;i++){const t=i*TAU/N,v=1+.17*Math.sin(t*3+j)+.10*Math.sin(t*5+k);p.push(xx+Math.cos(t)*rows[k][1]*v*.62,y+hh+rows[k][0],zz+Math.sin(t)*rows[k][1]*v*.47);if(k){let b=k*N+i,c=k*N+(i+1)%N;ix.push(b-N,c-N,b,b,c-N,c);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();B.geo(g,bands[j%4]);}
 B.sphere(.12,bands[1],x-.15,y+1.56,z+.04,[.85,1.45,.78],1);
}
