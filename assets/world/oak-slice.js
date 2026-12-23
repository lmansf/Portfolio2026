// Hollow Oak vertical slice: authored walkable woodland loop. All additions
// are local to this island; the same route data drives paths, clearings and navigation.
import { THREE } from './kit.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

export const OAK_RADIUS = 5.35;
export const OAK_PERCH = [-1.45, 2.75];
export const OAK_SPOTS = {'owl-park':[-2.88,-1.40],'crow-game':[1.83,-2.55],'patch-board':[3.04,.50]};
export const OAK_LOOP = [[-3.28,1.65],[-2.55,2.50],[-.98,2.83],[.98,2.83],[2.65,2.18],[3.04,.50],[2.75,-1.24],[1.83,-2.55],[0,-2.85],[-1.8,-2.55],[-2.88,-1.40],[-3.12,.10]];
const STATIONS = [
 {id:'owl-park', pos:[-3.65,-2.12], face:.88, title:'OWL PARK', subtitle:'THE SANCTUARY', radius:.83},
 {id:'crow-game', pos:[1.89,-3.71], face:.05, title:'CROW GAME', subtitle:'THE UNDERPASS', radius:.86},
 {id:'patch-board', pos:[4.02,.55], face:-Math.PI/2, title:'PATCH BOARD', subtitle:'THE WATCHPOST', radius:.76},
];
const PALETTE={cream:'#e5d3a1', gold:'#b78e50', wood:'#735347', darkwood:'#3c343d', lightwood:'#a7845a', slate:'#4b4c68', stone:'#8b8b9a', soil:'#605a55', moss:'#597e64', leaf:'#698e70', darkleaf:'#3a665c', teal:'#77b9ae', warm:'#ffc47b', soot:'#272c43', rust:'#c1875e'};
const C = n=>PALETTE[n] || n;
function rng(seed=83172){ return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
export function oakShape(a){return 1+.10*Math.cos(2*(a+.58))+.045*Math.cos(3*(a-.2))-.075*Math.exp(-((Math.atan2(Math.sin(a+.9),Math.cos(a+.9))/.39)**2));}
export const OAK_BAKE_R = 6.24;
export function oakEntrance(angle){const R=OAK_RADIUS*oakShape(angle); return [Math.cos(angle)*R*.93,Math.sin(angle)*R*.93];}
export function oakPaths(angle){
 const end=oakEntrance(angle), path=[end,[-3.28,1.65]], ring=OAK_LOOP.concat([OAK_LOOP[0]]);
 return [path,ring,[[0,1.56],[0,2.83],OAK_PERCH],...STATIONS.map(s=>[OAK_SPOTS[s.id],[s.pos[0]+Math.sin(s.face)*s.radius,s.pos[1]+Math.cos(s.face)*s.radius]])];
}
export function oakClearings(angle){const out=[[0,-.2,1.65],...STATIONS.map(s=>[...s.pos,s.radius+.12]),[...OAK_PERCH,.48],[1.88,3.72,.99]];for(const line of oakPaths(angle))for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.22);for(let j=0;j<=n;j++){let k=j/n;out.push([a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k,.56]);}}return out;}

// Art budget: batch all opaque parts of each landmark into one vertex-colour
// mesh, a small emissive batch and a single hand-lettered plaque. Sectors
// remain separate for frustum culling; no transparent billboard forest.
const solidMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02,emissive:0x262239,emissiveIntensity:.12});
paintLit(solidMat,.28);coolShadow(solidMat,.012,.055,.56);
const glowMat=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
class Batch{
 constructor(name){this.g=new THREE.Group();this.g.name=name;this.opaque=[];this.glow=[];this.r=rng(name.split('').reduce((s,c)=>s+c.charCodeAt(0),199));}
 geom(geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sc=[1,1,1],glow=false){
   geo=geo.index?geo.toNonIndexed():geo;geo.scale(...sc);geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);for(const a of Object.keys(geo.attributes))if(!['position','normal'].includes(a))geo.deleteAttribute(a);
   if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,arr=new Float32Array(p.count*3),base=new THREE.Color(C(col)),c=new THREE.Color();
   for(let k=0;k<p.count;k++){const ny=n.getY(k),grain=1+(Math.sin(p.getX(k)*18+p.getY(k)*5+p.getZ(k)*13)*.055),v=glow?1:(.86+Math.max(0,ny)*.22-Math.max(0,-ny)*.15)*grain;c.copy(base).multiplyScalar(v).toArray(arr,k*3);}
   geo.setAttribute('color',new THREE.BufferAttribute(arr,3));(glow?this.glow:this.opaque).push(geo);return this;
 }
 box(w,h,d,col,x,y,z,rz=0,ry=0,rx=0,glow=false){return this.geom(new THREE.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 cyl(rt,rb,h,col,x,y,z,seg=12,rx=0,ry=0,rz=0,glow=false){return this.geom(new THREE.CylinderGeometry(rt,rb,h,seg),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 sphere(r,col,x,y,z,sc=[1,1,1],detail=1,glow=false){return this.geom(new THREE.IcosahedronGeometry(r,detail),col,x,y,z,0,0,0,sc,glow);}
 beam(a,b,w,col,round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dir=B.clone().sub(A),len=dir.length(),mid=A.clone().lerp(B,.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()),e=new THREE.Euler().setFromQuaternion(q,'XYZ');const geo=round?new THREE.CylinderGeometry(w*.45,w*.56,len,7):new THREE.BoxGeometry(w,len,w);geo.applyQuaternion(q);return this.geom(geo,col,mid.x,mid.y,mid.z);}
 tube(points,r,col,seg=12){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return this.geom(new THREE.TubeGeometry(curve,seg,r,7,false),col);}
 torus(r,t,col,x,y,z,rx=0,ry=0,rz=0,arc=Math.PI*2,glow=false){return this.geom(new THREE.TorusGeometry(r,t,6,24,arc),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 finish(cols=[]){for(const [geos,mat,suffix] of [[this.opaque,solidMat,'Craft'],[this.glow,glowMat,'Glow']]){if(!geos.length)continue;const g=mergeGeometries(geos);geos.forEach(x=>x.dispose());if(!g)throw new Error('oak mesh merge failed');g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.name=this.g.name+suffix;m.castShadow=false;m.receiveShadow=false;this.g.add(m);}this.g.userData.colliders=cols;return this.g;}
}
function plaque(parent,title,subtitle,x,y,z,w=1.28,h=.32,yaw=0){const c=document.createElement('canvas');c.width=384;c.height=100;const q=c.getContext('2d');q.fillStyle='#352b38';q.fillRect(0,0,384,100);q.strokeStyle='#c39c62';q.lineWidth=4;q.strokeRect(6,6,372,88);q.fillStyle='#f5e2bb';q.textAlign='center';q.font='750 35px Georgia, serif';q.fillText(title,192,43);q.font='600 19px system-ui,sans-serif';q.fillStyle='#c5d9ce';q.fillText(subtitle,192,75);q.fillStyle='#d6aa66';q.beginPath();q.arc(20,50,3,0,6.28);q.arc(364,50,3,0,6.28);q.fill();const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=yaw;m.name='OakWayfindingPlaque';m.userData.noCollide=true;parent.add(m);return m;}
function lantern(b,x,y,z,s=1){b.box(.16*s,.045*s,.16*s,'darkwood',x,y-.08*s,z).box(.13*s,.16*s,.13*s,'warm',x,y,z,0,0,0,true);for(const a of [-1,1])for(const c of [-1,1])b.box(.018*s,.18*s,.018*s,'gold',x+a*.067*s,y,z+c*.067*s);b.cyl(0,.12*s,.085*s,'darkwood',x,y+.11*s,z,4).sphere(.022*s,'gold',x,y+.16*s,z);}
function timbPost(b,x,z,h=1.18){b.box(.16,h,.16,'wood',x,h/2,z).box(.20,.075,.20,'stone',x,.045,z).box(.19,.045,.19,'gold',x,h-.12,z).box(.20,.055,.20,'lightwood',x,h,z);}
function arch(b,r,y,z,thick=.12,colors=['stone','slate'],start=0,end=Math.PI,n=13){for(let i=0;i<n;i++){const a=start+(i+.5)*(end-start)/n,L=(end-start)/n*r*.92;b.box(thick,L,.22,colors[i%colors.length],Math.cos(a)*r,y+Math.sin(a)*r,z,a).box(thick*.6,L*.80,.025,'gold',Math.cos(a)*r,y+Math.sin(a)*r,z+.124,a);}}
function roof(b,w,d,y){ // shingled, layered silhouette; one merged mesh, not separate draw calls
 const slope=.42,l=Math.sqrt((d/2)**2+slope*slope),ang=Math.atan2(slope,d/2);
 for(const side of [-1,1]){b.box(w,.085,l+.15,'darkwood',0,y+slope*.5,side*d*.25,0,0,side*ang);for(let row=0;row<5;row++)for(let j=0;j<9;j++){const x=(j-4)*w/9+(row%2?.022:0),z=side*(.10+row*(d*.48-.10)/4),h=y+slope*(1-Math.abs(z)/(d/2));b.box(w/9*.95,.045,.20,['slate','#665d75','#766a7a'][Math.floor(b.r()*3)],x,h+.05,z,0,0,side*ang);}}
 b.box(w+.08,.075,.09,'gold',0,y+slope+.09,0);for(const a of [-1,1])b.beam([a*w/2,y+.06,-d*.54],[a*w/2,y+slope+.10,0],.07,'lightwood').beam([a*w/2,y+slope+.1,0],[a*w/2,y+.06,d*.54],.07,'lightwood');
}
function owlPark(){const b=new Batch('OakSanctuary'); // sheltered observation kiosk / miniature garden
 b.cyl(.93,.97,.14,'slate',0,.07,0,20).cyl(.89,.92,.07,'wood',0,.165,0,20);
 for(let j=-4;j<=4;j++)b.box(.145,.045,.99,'lightwood',j*.16,.215,0,0,0,0);
 for(const x of [-.62,.62])for(const z of [-.48,.48]){timbPost(b,x,z,1.08);b.beam([x,.83,z],[x*.65,1.05,z],.055,'lightwood');}
 for(const x of [-.62,.62]){b.beam([x,.49,.49],[x*.64,.83,.49],.055,'gold');b.beam([x,.83,.49],[x*.66,1.05,.49],.055,'lightwood');b.box(.18,.08,.18,'stone',x,.23,.48);}
 b.box(1.47,.12,.11,'wood',0,1.06,.49).box(1.47,.12,.11,'wood',0,1.06,-.49);roof(b,1.55,1.20,1.12);
 // Rail with open front, a tiny leafy diorama and carved owl sculpture.
 for(const x of [-.58,.58]){b.box(.065,.23,.80,'wood',x,.32,0);for(let z=-.37;z<.4;z+=.18)b.box(.025,.32,.035,'gold',x,.37,z);}
 b.box(.87,.07,.74,'darkwood',0,.31,-.12).box(.78,.055,.65,'moss',0,.35,-.12);b.cyl(.23,.25,.025,'teal',0,.396,-.22,18);b.torus(.22,.016,'stone',0,.414,-.22,-Math.PI/2);
 for(const [x,z,s] of [[-.28,-.24,.8],[.31,-.25,1],[.28,.04,.6]]){b.cyl(.026*s,.052*s,.22*s,'wood',x,.47,z,7);b.sphere(.15*s,'leaf',x,.64,z,[1,.9,1],1);b.sphere(.10*s,'moss',x+.07,.71,z-.01,[1,1,1],1);}
 b.cyl(.10,.12,.12,'slate',-.20,.404,.09,10);b.sphere(.105,'cream',-.20,.56,.09,[.8,1.18,.75],1);b.sphere(.082,'cream',-.20,.67,.105,[1,.92,.82],2);
 for(const x of [-.24,-.16]){b.sphere(.024,'darkwood',x,.68,.17,[1,1,.5],1);b.sphere(.008,'warm',x,.684,.184,[1,1,1],1,true);}
 b.geom(new THREE.ConeGeometry(.017,.04,5),'gold',-.2,.648,.19,Math.PI/2);lantern(b,-.62,.87,.52,.78);lantern(b,.62,.87,.52,.78);
 const g=b.finish([[0,0,.84]]);plaque(g,'OWL PARK','THE SANCTUARY',0,1.09,.65,1.17,.29);return g;}
function crowGame(){const b=new Batch('OakUnderpass'); // romantic ruined Miami storm drain, a small crow story vignette
 b.cyl(.84,.9,.12,'slate',0,.06,0,18).box(1.41,.12,1.04,'darkwood',0,.13,-.04);
 // tunnel section formed of staggered arch stones; dark tunnel terminus set back behind the arch.
 b.box(1.33,.74,.10,'soot',0,.51,-.37);const R=.53;
 for(const x of [-.56,.56])for(let j=0;j<4;j++){b.box(.27,.16,.61,j%2?'slate':'stone',x,.20+j*.157,-.14,0,(j%2-.5)*.025);}
 for(let k=0;k<3;k++){arch(b,R,.79,-.24+k*.21,.18,['slate','stone','#77788a']);}
 b.box(1.35,.085,.69,'slate',0,1.32,-.15);b.box(1.31,.04,.68,'moss',0,1.39,-.16);for(const x of [-.66,.66])for(const y of [.25,.59,1.04])b.box(.12,.045,.66,'slate',x,y,-.13);
 // Recessed brickwork, carved culvert keystone and brass rivets.
 b.box(.16,.19,.07,'gold',0,1.30,.36);b.box(.112,.14,.018,'stone',0,1.30,.403);for(const x of [-.55,.55])for(const y of [.42,.78])b.sphere(.023,'gold',x,y,.23,[1,1,.7],1);
 b.cyl(.11,.11,.82,'rust',-.77,.48,-.16,10);b.tube([[-.77,.78,-.16],[-.77,1.05,-.15],[-.64,1.13,-.11],[-.41,1.15,-.08]],.10,'rust');b.torus(.12,.022,'gold',-.77,.36,-.16,Math.PI/2);b.torus(.12,.022,'darkwood',-.77,.71,-.16,Math.PI/2);
 for(let k=0;k<5;k++){b.box(.05,.52,.04,'gold',-.27+k*.135,.43,.13);b.box(.88,.035,.04,'slate',0,.2,.17);}
 b.box(.78,.09,.42,'slate',0,.18,.57);for(let k=0;k<9;k++){b.box(.055,.024,.34,'darkwood',-.33+k*.082,.24,.58);}b.box(.75,.018,.16,'teal',0,.25,.42,0,0,0,true);
 // crow model posed on ledge (beak, wing panels, separate legs, eyes)
 b.sphere(.14,'soot',.32,1.48,-.03,[.8,.75,1.3],2).sphere(.093,'#42435a',.29,1.60,.07,[.95,1,1],2);b.geom(new THREE.ConeGeometry(.035,.15,6),'gold',.27,1.58,.18,Math.PI/2);
 for(const x of [-.071,.071]){b.sphere(.075,'#393a55',.32+x,1.48,-.03,[.4,.9,1.6],1);b.box(.022,.095,.022,'gold',.32+x*.58,1.36,.02);b.sphere(.018,'warm',.29+x*.8,1.62,.124,[1,1,1],1,true);}
 b.geom(new THREE.ConeGeometry(.077,.22,4),'darkwood',.35,1.43,-.19,-Math.PI/2);lantern(b,.63,.93,.28,.83);
 for(let i=0;i<8;i++){const x=(b.r()-.5)*1.22,z=-.43+b.r()*.54;b.sphere(.073+b.r()*.09,'moss',x,1.36,z,[1,.33,.8],0);}
 const g=b.finish([[0,0,.80],[-.77,-.16,.13],[0,.55,.38]]);plaque(g,'CROW GAME','THE UNDERPASS',0,1.27,.34,1.19,.28);return g;}
function patchBoard(){const b=new Batch('OakWatchpost'); // utility tower, brass status dial and weatherproof board
 b.cyl(.77,.83,.14,'slate',0,.07,0,16).cyl(.68,.74,.045,'wood',0,.165,0,16);for(const x of [-.47,.47]){timbPost(b,x,-.24,1.08);b.beam([x,.25,-.24],[x*.5,.82,-.24],.07,'lightwood');}
 b.box(1.04,.78,.14,'darkwood',0,.69,-.22).box(.92,.65,.04,'stone',0,.69,-.13).box(.84,.57,.042,'soot',0,.69,-.10);
 // Status strips: not live CVE counts. Embossed sample report bars and inspection tabs.
 const widths=[.59,.42,.31,.49];for(let i=0;i<4;i++){const y=.49+i*.115;b.box(.75,.079,.025,'slate',0,y,-.068);b.box(widths[i],.035,.032,i===2?'rust':'teal',-.30+widths[i]/2,y,-.045,0,0,0,true);b.box(.068,.046,.03,i===2?'warm':'gold',.34,y,-.041,0,0,0,i===2);}
 for(const x of [-.49,.49]){b.box(.025,.66,.025,'gold',x,.69,-.055);for(const y of [.41,.69,.99])b.sphere(.024,'gold',x,y,-.032,[1,1,.55],1);}
 b.box(1.12,.09,.50,'wood',0,1.09,-.21);roof(b,1.14,.65,1.16);
 // Distinct high silhouette: brass circular watch dial / compass with ribs, separate antenna.
 b.cyl(.31,.38,.16,'slate',0,1.28,-.36,10);b.cyl(.06,.10,.48,'gold',0,1.65,-.36,8);b.torus(.29,.028,'gold',0,1.70,-.29,0,0,0);b.torus(.245,.011,'teal',0,1.70,-.286,0,0,0,Math.PI*2,true);
 for(let k=0;k<8;k++){const a=k*Math.PI/4;b.box(.023,.062,.015,'cream',Math.sin(a)*.24,1.70+Math.cos(a)*.24,-.257,-a);}
 b.beam([0,1.70,-.26],[.17,1.83,-.26],.034,'gold');b.sphere(.039,'warm',0,1.70,-.25,[1,1,.8],1,true);b.cyl(.035,.065,.23,'gold',0,2.1,-.36,7);b.sphere(.047,'warm',0,2.24,-.36,[1,1,1],1,true);
 b.box(.69,.065,.36,'darkwood',0,.29,.38);for(const x of [-.27,.27])b.box(.06,.15,.065,'wood',x,.205,.38);b.box(.42,.045,.20,'cream',-.06,.34,.38);b.box(.022,.050,.22,'gold',.18,.35,.37);lantern(b,-.48,.95,.13,.82);
 const g=b.finish([[0,-.15,.60],[0,.42,.36]]);plaque(g,'PATCH BOARD','THE WATCHPOST',0,1.08,.10,1.02,.26);return g;}
function trailRibbon(points,closed=false,width=.77){const pp=points.map(([x,z])=>new THREE.Vector3(x,.032,z)),curve=new THREE.CatmullRomCurve3(pp,closed,'centripetal'),n=Math.max(12,Math.ceil(curve.getLength()/.18)),pos=[],norm=[],colors=[],idx=[],c0=new THREE.Color('#7b715d'),c1=new THREE.Color('#a59678'),c2=new THREE.Color('#507a65'),v=new THREE.Vector3(),t=new THREE.Vector3(),side=new THREE.Vector3(),c=new THREE.Color();
 for(let i=0;i<=n;i++){let u=i/n;curve.getPoint(u,v);curve.getTangent(u,t);side.set(-t.z,0,t.x).normalize();let w=width*(.5+.04*Math.sin(i*.7));for(const [j,f] of [-1,-.72,0,.72,1].entries()){let p=v.clone().addScaledVector(side,w*f);pos.push(p.x,p.y+(1-Math.abs(f))*.004,p.z);norm.push(0,1,0);c.copy(Math.abs(f)>.9?c2:c0).lerp(c1,(1-Math.abs(f))*.45+Math.sin(i*1.8+j*1.2)*.06);colors.push(c.r,c.g,c.b);}if(i<n)for(let j=0;j<4;j++){let k=i*5+j;idx.push(k,k+1,k+5,k+1,k+6,k+5);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(idx);return g;}
function groveTree(b,x,z,s,seed){let r=rng(seed); // asymmetrical, tapered branches instead of a puffy sphere tree
 const H=1.6*s; b.tube([[x,.015,z],[x+.04*s,H*.38,z-.08*s],[x-.07*s,H*.77,z],[x+.04*s,H,z+.07*s]],.10*s,'wood',7);
 for(let i=0;i<5;i++){let a=i*1.256+r()*.3,rr=.42*s;const ex=x+Math.cos(a)*rr,ez=z+Math.sin(a)*rr,y=H*(.73+r()*.18);b.beam([x,H*.53,z],[ex,y,ez],.08*s,'darkwood',true);b.sphere(.35*s,i%2?'darkleaf':'leaf',ex,y+.08*s,ez,[1.12,.65,.90],1);for(let j=0;j<2;j++)b.sphere(.19*s,j?'moss':'leaf',ex+(r()-.5)*.33*s,y+.23*s,ez+(r()-.5)*.30*s,[1.08,.64,1],1);}
 b.sphere(.37*s,'leaf',x,H+.13*s,z,[1.15,.74,1],1);for(let k=0;k<5;k++){let a=k*1.26;b.beam([x,.14*s,z],[x+Math.cos(a)*.28*s,.02,z+Math.sin(a)*.28*s],.075*s,'wood',true);} }
function grassPatch(b,x,z,s,seed){const r=rng(seed);for(let i=0;i<3;i++){let a=r()*6.28;b.sphere(.11*s,'darkleaf',x+Math.cos(a)*.13*s,.07*s,z+Math.sin(a)*.13*s,[1,.65,1],0);}for(let i=0;i<4;i++){let a=r()*6.28,xx=x+Math.cos(a)*.14*s,zz=z+Math.sin(a)*.14*s,h=(.09+r()*.08)*s;b.beam([xx,.05,zz],[xx+.035*s,h+.06,zz],.018*s,'leaf',true);b.sphere(.032*s,i%2?'cream':'rust',xx+.035*s,h+.06,zz,[1,.6,1],0);}}
function entrance(angle){const p=oakEntrance(angle),d=[Math.cos(angle),Math.sin(angle)],b=new Batch('OakBridgeGate');const x=p[0]-.60*d[0],z=p[1]-.60*d[1];for(const k of [-1,1]){timbPost(b,k*.64,0,1.34);lantern(b,k*.64,1.21,.13,.82);b.beam([k*.64,.97,0],[k*.34,1.4,0],.075,'gold');}
 b.box(1.6,.13,.18,'wood',0,1.42,0).box(1.68,.045,.23,'gold',0,1.52,0);for(const k of [-1,1]){b.beam([k*.72,1.46,0],[k*.40,1.67,0],.075,'wood');b.beam([k*.4,1.67,0],[0,1.78,0],.075,'wood');b.sphere(.042,'warm',k*.64,1.49,.1,[1,1,.7],1,true);}
 b.sphere(.14,'gold',0,1.69,0,[.8,1.25,.65],1);for(const k of [-1,1]){b.sphere(.049,'cream',k*.048,1.74,.07,[1,1,.5],1);b.sphere(.024,'soot',k*.048,1.74,.102,[1,1,.45],1);}b.geom(new THREE.ConeGeometry(.026,.047,4),'rust',0,1.65,.1,Math.PI/2);const g=b.finish([[-.64,0,.12],[.64,0,.12]]);g.position.set(x,0,z);g.rotation.y=Math.atan2(d[0],d[1]);plaque(g,'HOLLOW OAK','GAMES & SOFTWARE',0,1.40,.11,1.11,.24);plaque(g,'TINKERING','SKY BRIDGE',0,1.40,-.11,1.11,.24,Math.PI);return g;}
// A painterly local turf map using metric UVs. No unrelated material edits or
// runtime texture fetches; one reusable, opaque 512px surface texture.
let turfMap=null;
export function oakTerrainMaterial(base){
 if(!turfMap){const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d'),r=rng(51391);q.fillStyle='#6d8d6b';q.fillRect(0,0,512,512);
  // Broad, overlapping moss and earth washes; seamless repeat at tile edges.
  function repeat(x,y,w,h,draw){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){let X=x+i*512,Y=y+j*512;if(X+w>=0&&Y+h>=0&&X-w<=512&&Y-h<=512)draw(X,Y);}}
  const col=['#789a74','#536f5c','#94a47a','#7e8a63','#456c5b','#baaa82'];
  for(let i=0;i<125;i++){let x=r()*512,y=r()*512,w=18+r()*85,h=12+r()*45,colour=col[i%col.length],angle=r()*6.28;repeat(x,y,w,h,(X,Y)=>{q.save();q.translate(X,Y);q.rotate(angle);q.scale(1,h/w);const g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,colour+'78');g.addColorStop(1,colour+'00');q.fillStyle=g;q.fillRect(-w,-w,w*2,w*2);q.restore();});}
  for(let i=0;i<3300;i++){let x=r()*512,y=r()*512;q.strokeStyle=i%5?'#466a5550':'#b9bf903d';q.lineWidth=.6+r()*1.4;q.beginPath();q.moveTo(x,y);q.lineTo(x+2+r()*5,y-1-r()*4);q.stroke();}
  turfMap=new THREE.CanvasTexture(c);turfMap.colorSpace=THREE.SRGBColorSpace;turfMap.wrapS=turfMap.wrapT=THREE.RepeatWrapping;turfMap.anisotropy=4;
 }
 base.traverse(o=>{if(!o.isMesh||!o.userData.ground)return;const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*.46;uv[i*2+1]=p.getZ(i)*.46;}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:turfMap,vertexColors:!!o.geometry.attributes.color,roughness:.92});});
}
function pond(){const b=new Batch('OakPool');b.cyl(.89,.94,.055,'soil',0,.035,0,25).cyl(.74,.76,.03,'darkleaf',0,.073,0,24);
 b.cyl(.69,.70,.014,'#377e80',0,.097,0,25).torus(.69,.018,'#a5b8a1',0,.105,0,-Math.PI/2);
 for(let i=0;i<17;i++){let a=i/17*Math.PI*2,r=.77+b.r()*.075;b.sphere(.12+b.r()*.09,i%4===0?'stone':'slate',Math.sin(a)*r,.09,Math.cos(a)*r,[1.05,.55,.84],1);}
 for(const [x,z,s] of [[-.30,.18,1],[.29,-.16,.86],[.05,.40,.78],[-.35,-.29,.68]]){b.geom(new THREE.CylinderGeometry(.13*s,.14*s,.018,10,1,false,.15,5.7),'leaf',x,.125,z,0,.6,0,[1,1,1]);for(let k=0;k<5;k++){let a=k*1.256;b.sphere(.037*s,'cream',x+Math.cos(a)*.04*s,.151,z+Math.sin(a)*.04*s,[1,.6,1],1);}b.sphere(.029*s,'gold',x,.158,z,[1,.7,1],1);}
 for(const a of [-.6,.3,1.3,2.4]){const x=Math.cos(a)*.81,z=Math.sin(a)*.81;for(let i=0;i<4;i++){let r=.035*i,h=.22+b.r()*.23;b.beam([x+r,.07,z],[x+r*.55,.07+h,z+.045],.018,'leaf',true);b.sphere(.025,'rust',x+r*.55,.07+h,z+.045,[.6,1.6,.6],0);}}
 // A small stone basin is an ecological vignette, not an obstructed shortcut.
 const high=b.finish([[0,0,.90]]),low=new Batch('OakPoolLOD');low.cyl(.89,.93,.06,'slate',0,.045,0,12).cyl(.72,.73,.023,'teal',0,.088,0,12);for(let i=0;i<10;i++){let a=i/10*6.28;low.sphere(.14,'stone',Math.sin(a)*.78,.08,Math.cos(a)*.78,[1,.45,.8],0);}const g=lodGroup(high,low.finish(),11.0);g.position.set(1.88,0,3.72);return g;}
function cobbles(angle){const b=new Batch('OakPavingInlays'),r=rng(2821);for(const line of oakPaths(angle)){const pts=line.map(p=>new THREE.Vector3(p[0],.037,p[1]));const curve=new THREE.CatmullRomCurve3(pts,line.length>8,'centripetal');const L=curve.getLength(),n=Math.floor(L/.28);for(let i=0;i<n;i++){if(i>3 && i<n-4 && i%7>2)continue;let t=(i+.5)/n,v=curve.getPoint(t),d=curve.getTangent(t),yaw=Math.atan2(d.x,d.z);for(const j of [-1,0,1]){let x=v.x+j*.15*d.z,z=v.z-j*.15*d.x;let s=.12+r()*.038;b.cyl(s,s+.01,.018,['stone','#98917e','#b6a98b'][Math.floor(r()*3)],x,.044,z,5,0,yaw+r()*.4);}}}const g=b.finish();g.userData.noCollide=true;return g;}
function signsNearArrival(){const b=new Batch('OakTrailSign');timbPost(b,0,0,.97);b.box(.65,.125,.03,'wood',0,.82,0);b.box(.54,.11,.03,'gold',-.04,.62,0);const g=b.finish([[0,0,.10]]);g.position.set(-.66,0,2.22);g.rotation.y=-.45;plaque(g,'↖ OWL PARK','CROW & PATCH ↗',0,.89,.025,.78,.24);return g;}
// Hand-carved tree archive treatment: tapered roots and bracket fungi are
// low-poly silhouette accents, never replace or obstruct the walkable hollow.
function treeArchive(){const b=new Batch('OakArchiveDetail');const cs=[];
 for(const [i,a] of [2.43,3.15,3.76,4.42,5.15,.0,.70].entries()){
  const dir=new THREE.Vector2(Math.cos(a),Math.sin(a));let p=[[dir.x*.96,.26,-.2+dir.y*.96],[dir.x*1.27,.15,-.2+dir.y*1.27],[dir.x*1.58,.055,-.2+dir.y*1.58],[dir.x*1.80,.024,-.2+dir.y*1.80]],c=new THREE.CatmullRomCurve3(p.map(x=>new THREE.Vector3(...x))),g=new THREE.TubeGeometry(c,10,.10,8,false),at=g.attributes.position,uv=g.attributes.uv;
  for(let k=0;k<at.count;k++){const t=uv.getX(k),q=c.getPoint(t),f=(1-t)*1.30+.25;at.setXYZ(k,q.x+(at.getX(k)-q.x)*f,q.y+(at.getY(k)-q.y)*f*.75,q.z+(at.getZ(k)-q.z)*f);}g.computeVertexNormals();b.geom(g,i%2?'#8c684e':'wood');
  cs.push([dir.x*1.50,-.2+dir.y*1.50,.14]);for(let j=0;j<3;j++){let x=dir.x*(1.22+j*.12),z=-.2+dir.y*(1.22+j*.12);b.sphere(.07+j*.017,j%2?'moss':'darkleaf',x,.13-j*.021,z,[1.35,.26,.80],1);}
 }
 // Asymmetric oak bracket fungi with layered cream rims; three rings stay inside the roots' footprint.
 for(const [a,y,s] of [[3.0,.37,.30],[3.1,.50,.21],[4.85,.49,.28],[.36,.35,.22],[.55,.65,.16]]){
  const x=Math.cos(a)*1.16,z=-.2+Math.sin(a)*1.16;b.geom(new THREE.SphereGeometry(s,11,5,0,Math.PI*2,0,Math.PI/2),'rust',x,y,z,0,0,0,[1,.25,.72]);b.geom(new THREE.CylinderGeometry(s*.90,s*.70,.025,12),'cream',x,y+.004,z,0,0,0,[1,.7,.72]);}
 const g=b.finish(cs);return g;}
function lowStation(i){const b=new Batch('OakLandmarkLOD'+i);b.cyl(.82,.88,.14,'slate',0,.07,0,12);if(i===0){for(const x of [-.60,.60])for(const z of [-.45,.45])b.box(.15,1.05,.15,'wood',x,.58,z);for(const side of [-1,1])b.box(1.54,.12,.75,'slate',0,1.3,side*.3,0,0,side*.59);b.box(1.55,.065,.1,'gold',0,1.61,0);b.box(.8,.10,.7,'moss',0,.35,0);for(const x of [-.26,.26])b.sphere(.17,'leaf',x,.55,0,[1,.9,1],0);}else if(i===1){b.box(1.32,.75,.1,'soot',0,.52,-.36);for(const x of [-.56,.56])b.box(.27,.76,.64,'stone',x,.50,-.12);arch(b,.53,.79,0,.18,['slate','stone'],0,Math.PI,7);b.box(1.38,.10,.7,'moss',0,1.35,-.1);b.cyl(.11,.11,.95,'rust',-.77,.55,-.15,6);b.sphere(.16,'soot',.32,1.51,-.04,[.8,.8,1.2],0);}else{b.box(1.02,.78,.22,'darkwood',0,.69,-.22).box(.87,.56,.025,'teal',0,.69,-.09);for(const s of [-1,1])b.box(1.12,.09,.42,'slate',0,1.24,s*.16,0,0,s*.5);b.cyl(.065,.09,.68,'gold',0,1.76,-.36,6);b.torus(.29,.035,'gold',0,1.70,-.29);b.sphere(.047,'warm',0,2.24,-.36,[1,1,1],0,true);}return b.finish();}
function lodGroup(high,low,dist){const g=new THREE.LOD();g.name=high.name+'LOD';g.userData.colliders=high.userData.colliders;g.addLevel(high,0);g.addLevel(low,dist,.12);return g;}
export function buildOakSlice(angle){const group=new THREE.Group();group.name='OakVerticalSlice';
 // Paths are opaque authored surfaces, not high-overdraw alpha ribbons; one batch.
 const lines=oakPaths(angle),geos=lines.map((l,i)=>trailRibbon(i===1?OAK_LOOP:l,i===1,i===0?.94:i===1?.82:.65));const pgeo=mergeGeometries(geos);geos.forEach(g=>g.dispose());const path=new THREE.Mesh(pgeo,solidMat);path.name='OakPromenade';path.userData.noCollide=true;path.userData.ground=true;const paving=cobbles(angle),archive=treeArchive();group.add(path,pond(),signsNearArrival(),archive);
 const sets=[owlPark(),crowGame(),patchBoard()];sets.forEach((high,i)=>{const s=STATIONS[i],g=lodGroup(high,lowStation(i),14);g.position.set(s.pos[0],0,s.pos[1]);g.rotation.y=s.face;group.add(g);});group.add(entrance(angle));
 // Authored landscape pockets at the periphery. Explicit groups and collision
 // proxies let the camera cull each pocket; no collision along the trails.
 const pockets=[[-3.9,.25,.84],[-3.72,3.25,.78],[-2.38,4.02,.54],[.32,4.38,.73],[3.66,2.96,.76],[3.87,-1.41,.67],[.15,-4.10,.82],[-2.25,-3.77,.72]];
 for(const [i,[x,z,s]] of pockets.entries()){const b=new Batch('OakGrove'+i);groveTree(b,0,0,s,164+i*33);for(let k=0;k<5;k++){const a=k*1.25+i,rr=.32+.14*b.r();grassPatch(b,Math.cos(a)*rr,Math.sin(a)*rr,.65+b.r()*.42,i*100+k+99);}const high=b.finish([[0,0,.21*s]]),low=new Batch('OakGroveLow'+i);low.cyl(.055*s,.13*s,1.55*s,'wood',0,.78*s,0,7);for(let k=0;k<4;k++){let a=k*1.57;low.sphere(.43*s,k%2?'darkleaf':'leaf',Math.cos(a)*.30*s,1.42*s,Math.sin(a)*.30*s,[1,.74,1],0);}const g=lodGroup(high,low.finish(),11.5);g.position.set(x,0,z);group.add(g);}
 // Storytelling detail: benches and mileposts with restrained lantern pools.
 const furnishings=new Batch('OakTrailFurniture');for(const [x,z,ry] of [[-2.55,3.64,0],[.92,-3.15,Math.PI],[2.8,2.94,-.8]]){for(const s of [-1,1])furnishings.box(.07,.25,.09,'slate',x+s*.23,.125,z);furnishings.box(.60,.055,.22,'lightwood',x,.27,z,0,ry);furnishings.box(.58,.20,.05,'wood',x,.39,z-.10,0,ry);}
 for(const [x,z] of [[-3.1,2.32],[-2.36,-2.09],[1.15,-3.0],[2.9,1.55],[.55,1.98]]){furnishings.cyl(.035,.055,.72,'darkwood',x,.37,z,8);furnishings.box(.13,.06,.13,'gold',x,.07,z);lantern(furnishings,x,.82,z,.75);}
 const fg=furnishings.finish([[-2.55,3.64,.30],[.92,-3.15,.30],[2.8,2.94,.30],[-3.1,2.32,.06],[-2.36,-2.09,.06],[1.15,-3,.06],[2.9,1.55,.06],[.55,1.98,.06]]);group.add(fg);
 const markers=new Batch('OakStoneEdging');const r=rng(442);for(let k=0;k<OAK_LOOP.length;k++){const a=OAK_LOOP[k],b=OAK_LOOP[(k+1)%OAK_LOOP.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(d/.22),ux=(b[0]-a[0])/d,uz=(b[1]-a[1])/d;for(let j=0;j<n;j++){const f=(j+.5)/n,side=k%2?1:-1,x=a[0]+(b[0]-a[0])*f-uz*.44*side,z=a[1]+(b[1]-a[1])*f+ux*.44*side;markers.sphere(.08+r()*.035,j%2?'stone':'slate',x,.039,z,[1.05,.38,.75],0);}}const mg=markers.finish(),archMesh=archive.children[0],merged=mergeGeometries([mg.children[0].geometry,paving.children[0].geometry,archMesh.geometry]);archive.remove(archMesh);archMesh.geometry.dispose();const stoneMesh=new THREE.Mesh(merged,solidMat);stoneMesh.name='OakTrailStones';stoneMesh.userData.noCollide=true;group.add(stoneMesh);mg.children[0].geometry.dispose();paving.children[0].geometry.dispose();
 // Child collider lists are harvested explicitly by the caller: avoid one giant
 // enclosing collider over all the disconnected structures.
 const colliders=[]; for(const child of group.children){for(const [x,z,R] of child.userData.colliders||[]){const a=child.rotation.y,cs=Math.cos(a),sn=Math.sin(a);colliders.push([child.position.x + x*cs+z*sn,child.position.z-x*sn+z*cs,R]);}}group.userData.colliders=colliders;
 return group;}

// Visibility-graph path routing. It is robust to the three stations, bridge
// approach, and the existing hollow room: the caller adds door egress first.
export function oakRouteNodes(start,end,colliders,inside){
 const nodes=[start,end,...OAK_LOOP,...Object.values(OAK_SPOTS),OAK_PERCH,[0,1.75],[0,2.20],[-3.28,1.65]];
 const valid=(a,b)=>{const len=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(len/.06));for(let i=1;i<=n;i++){const f=i/n,x=a[0]*(1-f)+b[0]*f,z=a[1]*(1-f)+b[1]*f;if(!inside(x,z)||colliders.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+.13))return false;}return true;};
 const ds=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();ds[0]=0;
 for(let k=0;k<nodes.length;k++){let j=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(j<0||ds[i]<ds[j]))j=i;if(j<0||!Number.isFinite(ds[j])||j===1)break;seen.add(j);for(let i=1;i<nodes.length;i++){if(seen.has(i)||i===j||!valid(nodes[j],nodes[i]))continue;let d=ds[j]+Math.hypot(nodes[j][0]-nodes[i][0],nodes[j][1]-nodes[i][1]);if(d<ds[i]){ds[i]=d;prev[i]=j;}}}
 if(!Number.isFinite(ds[1]))return [];const out=[];for(let i=prev[1];i>0;i=prev[i])out.unshift(nodes[i]);return out;
}
