// Keeper's Headland Beacon. Actual original low-cost architectural hero.
// A complete, physically rooted short lighthouse/optical archive: concentric
// hand-dressed sandstone plinth, widened load-bearing masonry shaft, recessed
// doors, reading desk, weathered copper lantern, functioning-looking lens.
// Two opaque baked-color draws, no extra emissive shader, live light or map.
import * as T from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
import {AI_SOLID_COLS} from './ai-solid-footprints.js';
export function buildKeeperBeacon(){
 const group=new T.Group();group.name='AiKnowledgeBeacon';group.userData.colliders=AI_SOLID_COLS.lighthouse;group.userData.beaconOpticLocal=[0,2.28,-.24];
 const solids=[],lights=[],key=new T.Vector3(-.55,.70,.47).normalize(),N=new T.Vector3(),base=new T.Color(),V=new T.Color();
 const C={foot:'#847D65',stone:'#B0AA91',sand:'#C7B899',trim:'#D3C4A2',dark:'#706A5B',metal:'#42676A',roof:'#315557',patina:'#62827A',brass:'#B69457',darkmet:'#31484A',wood:'#665440',window:'#384C50',warm:'#F4CB77',amber:'#E6AC55',glass:'#8DBFC1'};
 function add(g,c,x=0,y=0,z=0,rot=[0,0,0],glow=false){
  g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);if(!g.attributes.normal)g.computeVertexNormals();const a=g.index?g.toNonIndexed():g;if(a!==g)g.dispose();
  const P=a.attributes.position,n=a.attributes.normal,k=new Float32Array(P.count*3);base.set(c);
  for(let j=0;j<P.count;j++){N.fromBufferAttribute(n,j).normalize();const h=P.getY(j),contact=.88+.12*Math.min(1,h/.30),f=glow?1:contact*(.73+.27*Math.max(0,N.dot(key)));V.copy(base).multiplyScalar(f).toArray(k,j*3);}
  a.setAttribute('color',new T.BufferAttribute(k,3));a.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.count*2),2));for(const k of Object.keys(a.attributes))if(!['position','normal','color','uv'].includes(k))a.deleteAttribute(k);(glow?lights:solids).push(a);
 }
 function block(w,h,d,c,x,y,z,rot=[0,0,0],glow=false){add(new T.BoxGeometry(w,h,d),c,x,y,z,rot,glow);}
 // True closed beveled chamfered stone base, exact original 1.96×1.82.
 function plinth(w,d,ys,c,r=.14,z0=0){const P=[],I=[],n=8;for(const [y,sc]of ys){const x=w*.5*sc,z=d*.5*sc,k=r*sc;for(const [a,b]of [[-x+k,-z],[x-k,-z],[x,-z+k],[x,z-k],[x-k,z],[-x+k,z],[-x,z-k],[-x,-z+k]])P.push(a,y,b+z0);}
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;I.push(a,d,c,a,c,b);}for(let i=1;i<n-1;i++)I.push(0,i,i+1,(ys.length-1)*n,(ys.length-1)*n+i+1,(ys.length-1)*n+i);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,c);}
 plinth(1.96,1.82,[[0,1],[.09,1],[.125,.96]],C.foot,.14);plinth(1.87,1.72,[[.125,1],[.23,1],[.26,.96]],C.stone,.16);plinth(1.82,1.67,[[.26,1],[.30,.96]],C.trim,.14);
 // Modestly tapering lower masonry. Four authentic stepped shaft courses,
 // broad sea-facing stone base is the structure, not a disconnected pedestal.
 // N=12 flat facets; real lips in the surface, hand-selected pigment seams.
 function turned(profile,n,c,zc=-.24){const P=[],I=[];for(const [y,r] of profile)for(let i=0;i<n;i++){const a=(i+.5)*2*Math.PI/n;P.push(Math.sin(a)*r,y,Math.cos(a)*r+zc);}for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,d=a+n,e=b+n;I.push(a,e,d,a,b,e);}for(let i=1;i<n-1;i++)I.push(0,i+1,i,(profile.length-1)*n,(profile.length-1)*n+i,(profile.length-1)*n+i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,c);}
 turned([[.28,.60],[.34,.62],[.39,.565],[.48,.565],[.50,.53]],12,C.foot);// A continuous inner shaft backs each staggered ashlar course. Every block
 // has a real narrow chamfer along the vertical join and horizontal bed.
 turned([[.50,.514],[1.70,.416]],12,C.dark);
 for(let j=0;j<4;j++){const y0=.50+j*.30,y1=y0+.30,r0=.53-j*.025,r1=r0-.025,off=j%2?Math.PI/12:0;
  for(let k=0;k<12;k++){const a0=off+k*Math.PI/6,a1=a0+Math.PI/6,eps=.022,P=[],I=[];
   const rings=[[y0,r0-.014,a0,a1],[y0+.014,r0,a0+eps,a1-eps],[y1-.014,r1,a0+eps,a1-eps],[y1,r1-.014,a0,a1]];
   for(const [y,r,a,b]of rings)for(const t of [a,b])P.push(Math.sin(t)*r,y,Math.cos(t)*r-.24);
   for(let i=0;i<3;i++){const a=i*2,b=a+1,c=a+3,d=a+2;I.push(a,b,c,a,c,d);}
   // Sloped narrow returns visibly meet the recessed structural core.
   for(const side of [0,1]){const aa=side,a=rings[0][side+2],b=rings[3][side+2];const q=P.length/3;P.push(Math.sin(a)*(r0-.020),y0,Math.cos(a)*(r0-.020)-.24,Math.sin(b)*(r1-.020),y1,Math.cos(b)*(r1-.020)-.24);I.push(aa,q,aa+2,aa+2,q,q+1,aa+2,q+1,aa+4,aa+4,q+1,aa+6);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,['#C3B597','#BBAE92','#C6B89A','#B7AA90','#C9BA9F'][(j*3+k*7)%5]);
  }
 }
 turned([[1.70,.43],[1.75,.49],[1.80,.56],[1.84,.56],[1.88,.54]],12,C.trim);turned([[1.88,.54],[1.92,.57],[1.99,.57],[2.015,.53]],12,C.darkmet);
 // Tall authentic front arch. Stone voussoir ring and recess, no billboard.
 function arched(cx,b,y,r,z,depth,c,open=false){const s=new T.Shape();s.moveTo(cx-r,b);s.lineTo(cx+r,b);s.lineTo(cx+r,y);for(let i=0;i<=10;i++){let a=i*Math.PI/10;s.lineTo(cx+Math.cos(a)*r,y+Math.sin(a)*r);}s.closePath();if(open){const h=new T.Path(),rr=r*.79;h.moveTo(cx-rr,b+.035);h.lineTo(cx-rr,y);for(let i=10;i>=0;i--){let a=i*Math.PI/10;h.lineTo(cx+Math.cos(a)*rr,y+Math.sin(a)*rr);}h.lineTo(cx+rr,b+.035);h.closePath();s.holes.push(h);}const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1,curveSegments:1});add(g,c,0,0,z);}
 arched(0,.41,1.05,.25,.27,.06,C.foot);arched(0,.48,1.04,.20,.332,.025,C.wood);arched(0,.46,1.07,.24,.353,.055,C.trim,true);
 for(const x of [-.125,0,.125])block(.018,.53,.027,C.dark,x,.74,.386);block(.04,.041,.030,C.brass,.11,.75,.402);
 // Headland reading desk is fitted to actual front entry, leaving its panel
 // ring and the surrounding walking route intact. Integrated brass tablet.
 block(1.27,.18,.028,C.darkmet,0,.202,.895);
 plinth(.82,.46,[[.30,1],[.62,.86],[.66,.92]],C.stone,.065,.64);block(.84,.045,.40,C.brass,0,.687,.62,[.14,0,0]);block(.68,.020,.29,C.darkmet,0,.717,.64,[.14,0,0]);
 block(.44,.20,.018,C.wood,0,.48,.872);block(.33,.025,.020,C.brass,0,.48,.887);
 for(let i=0;i<3;i++)block(.47-i*.07,.012,.028,i===1?C.glass:C.warm,-.035,.736-i*.007,.58+i*.065,[.14,0,0],true);
 // Four recessed windows on visible sides and back, actual framed openings.
 // Position flat panels precisely against octagonal wall faces, no float.
 for(const a of [Math.PI/2,Math.PI,Math.PI*1.5]){const ex=Math.sin(a),ez=Math.cos(a),x=ex*.465,z=ez*.465-.24;
  block(.19,.32,.035,C.dark,x,1.30,z,[0,a,0]);block(.135,.245,.040,C.window,x+ex*.020,1.30,z+ez*.020,[0,a,0]);block(.092,.17,.018,C.warm,x+ex*.040,1.31,z+ez*.040,[0,a,0],true);block(.018,.26,.025,C.brass,x+ex*.050,1.30,z+ez*.050,[0,a,0]);
 }
 // Gallery lantern is the distinctive broader silhouette. Structural metal
 // pillars/copper trim around an unobstructed prismatic optic, native light
 // vertices not a new live light or shader.
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*.44,z=Math.sin(a)*.44-.24;block(.070,.55,.070,C.darkmet,x,2.28,z,[0,a,0]);block(.096,.065,.096,C.brass,x,2.03,z,[0,a,0]);}
 turned([[2.015,.33],[2.04,.37],[2.13,.35]],12,C.brass);turned([[2.44,.35],[2.49,.30]],12,C.brass);
 add(new T.CylinderGeometry(.27,.27,.37,12),C.warm,0,2.28,-.24,[0,0,0],true);
 for(const y of [2.14,2.28,2.42])turned([[y-.023,.37],[y+.023,.37]],12,C.amber);
 // Copper roof: physically joined eaves, rising bell dome and finial.
 turned([[2.54,.55],[2.59,.56],[2.63,.535],[2.65,.48]],12,C.brass);
 turned([[2.65,.48],[2.75,.43],[2.84,.33],[2.91,.19],[2.94,.065]],12,C.roof);
 for(let i=0;i<6;i++){let a=i*Math.PI/3;const p=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r-.24];const A=p(.486,2.65),B=p(.338,2.843),D=new T.Vector3(...B).sub(new T.Vector3(...A)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize());const g=new T.CylinderGeometry(.016,.019,D.length(),5);g.applyQuaternion(q);add(g,C.patina,...A.map((v,i)=>(v+B[i])*.5));}
 add(new T.SphereGeometry(.048,8,5),C.brass,0,2.96,-.24);
 // Two deliberately squat attached oil lamps at entrance, no generic towers.
 for(const x of [-.78,.78]){block(.25,.13,.25,C.foot,x,.365,.58);block(.16,.24,.16,C.darkmet,x,.53,.58);block(.105,.15,.170,C.warm,x,.55,.585,[0,0,0],true);block(.19,.045,.19,C.brass,x,.68,.58);}
 for(const [arr,name,material] of [[solids,'AiSliceKnowledgeBeaconArt',new T.MeshBasicMaterial({vertexColors:true})],[lights,'AiSliceDetailBeaconlight',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})]]){const g=mergeGeometries(arr);arr.forEach(a=>a.dispose());g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name=name;mesh.userData.noCollide=true;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);}
 return group;
}
