// Hollow Oak vertical slice: authored walkable woodland loop. All additions
// are local to this island; the same route data drives paths, clearings and navigation.
import { THREE } from './kit.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

export const OAK_RADIUS = 8.3;
export const OAK_PERCH = [-4.18, 4.05];
export const OAK_SPOTS = {'owl-park':[-4.58,-2.38],'crow-game':[2.45,-4.20],'patch-board':[4.85,1.14]};
export const OAK_LOOP = [[-5.68,3.55],[-4.18,4.05],[-3.12,4.62],[-.72,4.20],[1.62,4.55],[3.62,3.64],[4.85,1.14],[4.74,-1.48],[3.96,-3.36],[2.45,-4.20],[.32,-4.82],[-2.16,-3.92],[-4.58,-2.38],[-5.24,-.15],[-5.88,1.60]];
const STATIONS = [
 {id:'owl-park', pos:[-5.40,-3.47], face:.72, title:'OWL PARK', subtitle:'THE SANCTUARY', radius:1.23, scale:1.42},
 {id:'crow-game', pos:[2.53,-5.93], face:.05, title:'CROW GAME', subtitle:'THE UNDERPASS', radius:1.28, scale:1.50},
 {id:'patch-board', pos:[6.43,1.15], face:-Math.PI/2, title:'PATCH BOARD', subtitle:'THE WATCHPOST', radius:1.18, scale:1.52},
];
const PALETTE={cream:'#f3dca5', gold:'#b49457', wood:'#76513d', darkwood:'#392f2b', lightwood:'#bc935e', slate:'#4a6262', stone:'#a2a89a', soil:'#534a38', moss:'#65804c', leaf:'#769251', darkleaf:'#315a43', teal:'#79bdad', warm:'#ffd19a', soot:'#1c3435', rust:'#b77448'};
const C = n=>PALETTE[n] || n;
function rng(seed=83172){ return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
export function oakShape(a){return 1+.10*Math.cos(2*(a+.58))+.072*Math.cos(3*(a-.2))-.12*Math.exp(-((Math.atan2(Math.sin(a+.9),Math.cos(a+.9))/.40)**2))-.08*Math.exp(-((Math.atan2(Math.sin(a-1.52),Math.cos(a-1.52))/.31)**2));}
export const OAK_BAKE_R = 10.1;
export function oakEntrance(angle){const R=OAK_RADIUS*oakShape(angle); return [Math.cos(angle)*R*.93,Math.sin(angle)*R*.93];}
export function oakPaths(angle){
 const end=oakEntrance(angle), path=[end,[-5.68,3.55]], ring=OAK_LOOP.concat([OAK_LOOP[0]]);
 return [path,ring,[[0,1.56],[0,2.45],[-.7,4.20]],...STATIONS.map(s=>[OAK_SPOTS[s.id],[s.pos[0]+Math.sin(s.face)*s.radius,s.pos[1]+Math.cos(s.face)*s.radius]])];
}
export function oakClearings(angle){const out=[[0,-.2,1.65],...STATIONS.map(s=>[...s.pos,s.radius+.12]),[...OAK_PERCH,.48],[2.58,5.65,1.7]];for(const line of oakPaths(angle))for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.22);for(let j=0;j<=n;j++){let k=j/n;out.push([a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k,.83]);}}return out;}

// Art budget: batch all opaque parts of each landmark into one vertex-colour
// mesh, a small emissive batch and a single hand-lettered plaque. Sectors
// remain separate for frustum culling; no transparent billboard forest.
const solidMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02,emissive:0x26392d,emissiveIntensity:.12});
paintLit(solidMat,.36);coolShadow(solidMat,.012,.055,.30);
let leafMaterial;function leafMat(){if(leafMaterial)return leafMaterial;const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=rng(1264);q.fillStyle='#bfc6ad';q.fillRect(0,0,256,256);for(let i=0;i<2200;i++){let X=r()*256,Y=r()*256,w=2+r()*7,h=w*.48,a=r()*6.28;const g=['#d0d6bd','#b2bca2','#a8b39a','#d8dbc6','#a6b298'][i%5];for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const xx=X+dx*256,yy=Y+dz*256;if(xx+w<0||xx-w>256||yy+w<0||yy-w>256)continue;q.save();q.translate(xx,yy);q.rotate(a);q.fillStyle=g;q.beginPath();q.moveTo(-w,0);q.quadraticCurveTo(0,-h,w,0);q.quadraticCurveTo(0,h,-w,0);q.fill();q.strokeStyle='#8e9c804b';q.lineWidth=.38;q.beginPath();q.moveTo(-w,0);q.lineTo(w*.82,0);q.stroke();q.restore();}}const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2,2);tex.anisotropy=4;leafMaterial=new THREE.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.96,emissive:0x203b2c,emissiveIntensity:.18});paintLit(leafMaterial,.25);return leafMaterial;}
let barkMaterial;function barkMat(){if(barkMaterial)return barkMaterial;const c=document.createElement('canvas');c.width=256;c.height=128;const q=c.getContext('2d'),r=rng(82617);q.fillStyle='#c5b7a3';q.fillRect(0,0,256,128);for(let i=0;i<48;i++){const v=i/48*128+2*r(),w=.8+r()*2.4; q.strokeStyle=i%3?'#8075688c':'#e9d8b58c';q.lineWidth=w;q.beginPath();q.moveTo(0,v);q.bezierCurveTo(64,v+2*(r()-.5),192,v+4*(r()-.5),256,v);q.stroke();}for(let i=0;i<170;i++){let x=r()*256,y=r()*128,l=7+r()*42;q.strokeStyle=i%4?'#64584b70':'#eee0c299';q.lineWidth=.3+r()*.8;q.beginPath();q.moveTo(x,y);q.lineTo(x+l,y+(r()-.5)*2.0);q.stroke();}const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2.6,1);tex.anisotropy=4;barkMaterial=new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.055,vertexColors:true,roughness:.95});paintLit(barkMaterial,.19);return barkMaterial;}
const glowMat=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
class Batch{
 constructor(name){this.g=new THREE.Group();this.g.name=name;this.opaque=[];this.glow=[];this.leaves=[];this.bark=[];this.r=rng(name.split('').reduce((s,c)=>s+c.charCodeAt(0),199));}
 geom(geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sc=[1,1,1],glow=false,foliage=false){
   geo=geo.index?geo.toNonIndexed():geo;geo.scale(...sc);geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);for(const a of Object.keys(geo.attributes))if(!['position','normal',...(foliage?['uv']:[])].includes(a))geo.deleteAttribute(a);
   if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,arr=new Float32Array(p.count*3),base=new THREE.Color(C(col)),c=new THREE.Color();
   for(let k=0;k<p.count;k++){const ny=n.getY(k),grain=1+(Math.sin(p.getX(k)*18+p.getY(k)*5+p.getZ(k)*13)*.055),v=glow?1:(.86+Math.max(0,ny)*.22-Math.max(0,-ny)*.15)*grain;c.copy(base).multiplyScalar(v).toArray(arr,k*3);}
   geo.setAttribute('color',new THREE.BufferAttribute(arr,3));(glow?this.glow:foliage==='bark'?this.bark:foliage?this.leaves:this.opaque).push(geo);return this;
 }
 box(w,h,d,col,x,y,z,rz=0,ry=0,rx=0,glow=false){return this.geom(new THREE.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 cyl(rt,rb,h,col,x,y,z,seg=12,rx=0,ry=0,rz=0,glow=false){return this.geom(new THREE.CylinderGeometry(rt,rb,h,seg),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 sphere(r,col,x,y,z,sc=[1,1,1],detail=1,glow=false){return this.geom(new THREE.IcosahedronGeometry(r,detail),col,x,y,z,0,0,0,sc,glow);}
 beam(a,b,w,col,round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dir=B.clone().sub(A),len=dir.length(),mid=A.clone().lerp(B,.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()),e=new THREE.Euler().setFromQuaternion(q,'XYZ');const geo=round?new THREE.CylinderGeometry(w*.45,w*.56,len,7):new THREE.BoxGeometry(w,len,w);geo.applyQuaternion(q);return this.geom(geo,col,mid.x,mid.y,mid.z);}
 tube(points,r,col,seg=12){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return this.geom(new THREE.TubeGeometry(curve,seg,r,7,false),col);}
 torus(r,t,col,x,y,z,rx=0,ry=0,rz=0,arc=Math.PI*2,glow=false){return this.geom(new THREE.TorusGeometry(r,t,6,24,arc),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 finish(cols=[]){for(const [geos,mat,suffix] of [[this.opaque,solidMat,'Craft'],[this.glow,glowMat,'Glow'],[this.leaves,this.leaves.length?leafMat():solidMat,'Foliage'],[this.bark,this.bark.length?barkMat():solidMat,'Bark']]){if(!geos.length)continue;const g=mergeGeometries(geos);geos.forEach(x=>x.dispose());if(!g)throw new Error('oak mesh merge failed');g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.name=this.g.name+suffix;m.castShadow=false;m.receiveShadow=false;this.g.add(m);}this.g.userData.colliders=cols;return this.g;}
}
function plaque(parent,title,subtitle,x,y,z,w=1.28,h=.32,yaw=0){const c=document.createElement('canvas');c.width=384;c.height=100;const q=c.getContext('2d');q.fillStyle='#352b38';q.fillRect(0,0,384,100);q.strokeStyle='#c39c62';q.lineWidth=4;q.strokeRect(6,6,372,88);q.fillStyle='#f5e2bb';q.textAlign='center';q.font='750 35px Georgia, serif';q.fillText(title,192,43);q.font='600 19px system-ui,sans-serif';q.fillStyle='#c5d9ce';q.fillText(subtitle,192,75);q.fillStyle='#d6aa66';q.beginPath();q.arc(20,50,3,0,6.28);q.arc(364,50,3,0,6.28);q.fill();const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=yaw;m.name='OakWayfindingPlaque';m.userData.noCollide=true;parent.add(m);return m;}
function lantern(b,x,y,z,s=1){b.box(.16*s,.045*s,.16*s,'darkwood',x,y-.08*s,z).box(.13*s,.16*s,.13*s,'warm',x,y,z,0,0,0,true);for(const a of [-1,1])for(const c of [-1,1])b.box(.018*s,.18*s,.018*s,'gold',x+a*.067*s,y,z+c*.067*s);b.cyl(0,.12*s,.085*s,'darkwood',x,y+.11*s,z,4).sphere(.022*s,'gold',x,y+.16*s,z);}
function timbPost(b,x,z,h=1.18){b.box(.16,h,.16,'wood',x,h/2,z).box(.20,.075,.20,'stone',x,.045,z).box(.19,.045,.19,'gold',x,h-.12,z).box(.20,.055,.20,'lightwood',x,h,z);}
function arch(b,r,y,z,thick=.12,colors=['stone','slate'],start=0,end=Math.PI,n=13){for(let i=0;i<n;i++){const a=start+(i+.5)*(end-start)/n,L=(end-start)/n*r*.92;b.box(thick,L,.22,colors[i%colors.length],Math.cos(a)*r,y+Math.sin(a)*r,z,a).box(thick*.6,L*.80,.025,'gold',Math.cos(a)*r,y+Math.sin(a)*r,z+.124,a);}}
function roof(b,w,d,y){ // shingled, layered silhouette; one merged mesh, not separate draw calls
 const slope=.42,l=Math.sqrt((d/2)**2+slope*slope),ang=Math.atan2(slope,d/2);
 for(const side of [-1,1]){b.box(w,.085,l+.15,'darkwood',0,y+slope*.5,side*d*.25,0,0,side*ang);for(let row=0;row<5;row++)for(let j=0;j<9;j++){const x=(j-4)*w/9+(row%2?.022:0),z=side*(.10+row*(d*.48-.10)/4),h=y+slope*(1-Math.abs(z)/(d/2));b.box(w/9*.95,.045,.20,['slate','#55706b','#6f8071'][Math.floor(b.r()*3)],x,h+.05,z,0,0,side*ang);}}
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
function trailRibbon(points,closed=false,width=1.08){const pp=points.map(([x,z])=>new THREE.Vector3(x,.034,z)),curve=new THREE.CatmullRomCurve3(pp,closed,'centripetal'),n=Math.max(12,Math.ceil(curve.getLength()/.18)),pos=[],norm=[],colors=[],idx=[],c0=new THREE.Color('#8f805d'),c1=new THREE.Color('#c9b68b'),c2=new THREE.Color('#8b9a6a'),v=new THREE.Vector3(),t=new THREE.Vector3(),side=new THREE.Vector3(),c=new THREE.Color();
 for(let i=0;i<=n;i++){let u=i/n;curve.getPoint(u,v);curve.getTangent(u,t);side.set(-t.z,0,t.x).normalize();let w=width*(.5+.04*Math.sin(i*.7));for(const [j,f] of [-1,-.72,0,.72,1].entries()){let p=v.clone().addScaledVector(side,w*f);pos.push(p.x,p.y+(1-Math.abs(f))*.004,p.z);norm.push(0,1,0);c.copy(Math.abs(f)>.9?c2:c0).lerp(c1,(1-Math.abs(f))*.45+Math.sin(i*1.8+j*1.2)*.06);colors.push(c.r,c.g,c.b);}if(i<n)for(let j=0;j<4;j++){let k=i*5+j;idx.push(k,k+1,k+5,k+1,k+6,k+5);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(idx);return g;}
// ELDERWOOD / cinematic art. Branches are physically tapered, foliage crowns
// are asymmetrical scalloped hulls with individual leaf-lobe silhouettes. No
// extra texture downloads, no dynamic shadow maps or per-leaf materials.
function tapered(b,points,r0,r1,col,segments=13,sides=7){
 const c=new THREE.CatmullRomCurve3(points.map(x=>new THREE.Vector3(...x))),g=new THREE.TubeGeometry(c,segments,1,sides,false),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){const t=uv.getX(i),q=c.getPoint(t),f=r0*(1-t)**.77+r1*t;let X=p.getX(i)-q.x,Y=p.getY(i)-q.y,Z=p.getZ(i)-q.z;const wiggle=1+.12*Math.sin(uv.getY(i)*Math.PI*6+t*6);p.setXYZ(i,q.x+X*f*wiggle,q.y+Y*f,q.z+Z*f*wiggle);}
 g.computeVertexNormals();return b.geom(g,col,0,0,0,0,0,0,[1,1,1],false,b.g.name==='ElderwoodBark'?'bark':false);
}
function crownLobe(b,r,x,y,z,seed,detail=1,flatten=.58){
 const q=new THREE.IcosahedronGeometry(1,detail),p=q.attributes.position,rand=rng(seed),a=rand()*6.28,shade=rand();
 for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);let l=1+.13*Math.sin(X*9+Z*7+a)*Math.cos(Y*6+a)+.06*Math.cos(Z*13+X*10);p.setXYZ(i,X*l*r,Y*l*r*flatten,Z*l*r*.93);}
 const n=q.attributes.normal;for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i)/(flatten*flatten),p.getZ(i)/(.93*.93)).normalize();n.setXYZ(i,v.x,v.y,v.z);} const col=shade<.18?'#426448':shade<.42?'#5c7a4f':shade<.73?'#849556':'#a5ab6e';
 return b.geom(q,col,x,y,z,0,a,0,[1,1,1],false,detail>0);
}
function fern(b,x,z,s,seed){
 const r=rng(seed); // A palm of tapered serrated fronds, single merged opaque batch
 for(let k=0;k<5;k++){let a=k*Math.PI*2/5+r()*.32,len=s*(.43+r()*.25),H=s*(.24+r()*.20),vv=[],colors=[];
  for(let j=0;j<5;j++){let t=j/4,dx=Math.sin(a),dz=Math.cos(a),w=(1-t)*Math.sin(t*Math.PI)*s*.18,xx=x+dx*len*t,zz=z+dz*len*t,yy=.025+H*Math.sin(t*1.94);
   vv.push([xx-dz*w,yy,zz+dx*w],[xx,yy+.025*s,zz],[xx+dz*w,yy,zz-dx*w]);}
  const P=[],I=[];vv.forEach(v=>P.push(...v));for(let j=0;j<4;j++){let i=j*3;I.push(i,i+3,i+1,i+1,i+3,i+4,i+1,i+4,i+2,i+2,i+4,i+5);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;if(n.getY(7)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals();}
  b.geom(g,k%2?'#92ab61':'#587f4b');
 }
}
function elderGrove(b,x,z,s,seed,low=false){
 const r=rng(seed),h=(2.15+r()*.60)*s, dx=(r()-.5)*.36*s,dz=(r()-.5)*.38*s;
 tapered(b,[[x,.02,z],[x+dx*.4,h*.37,z+dz*.34],[x+dx,h*.72,z+dz],[x+dx*.8,h,z+dz*1.1]],.15*s,.035*s,'#614a34',low?5:9);
 for(let k=0;k<(low?3:5);k++){
  const a=k*6.28/(low?3:5)+r()*.38,rr=(.72+r()*.40)*s,ex=x+dx+Math.cos(a)*rr,ez=z+dz+Math.sin(a)*rr,y=h*(.76+r()*.23);
  tapered(b,[[x+dx*.55,h*.49,z+dz*.45],[x+dx+Math.cos(a)*rr*.46,h*.73,z+dz+Math.sin(a)*rr*.56],[ex,y,ez]],.075*s,.012*s,'wood',low?4:7);
  crownLobe(b,(.50+r()*.20)*s,ex,y+.10*s,ez,seed+k*93,low?0:1,.65);
  if(!low)crownLobe(b,.35*s,ex+Math.cos(a)*.29*s,y+.34*s,ez+Math.sin(a)*.29*s,seed+k*571+7,1,.66);
 }
 crownLobe(b,.65*s,x+dx,h+.19*s,z+dz,seed+763,low?0:2,.68);
 if(!low)for(let k=0;k<4;k++){let a=k*1.57+r()*.2;tapered(b,[[x,.26*s,z],[x+Math.cos(a)*.28*s,.10*s,z+Math.sin(a)*.28*s],[x+Math.cos(a)*.49*s,.022,z+Math.sin(a)*.49*s]],.095*s,.008*s,'wood',5);}
}
// Seamlessly grow out of the original hollow model, whose open shell is
// about 1.1 m across at y=2.3. Preserve its below-1.65 interior exactly.
function elderTrunk(b,detail=1){
 const rings=[[1.64,.94,0,0],[1.96,1.01,-.01,.02],[2.30,1.05,-.025,.025],[2.62,1.02,.035,.03],[3.06,.91,.03,-.01],[3.56,.75,.14,-.11],[4.16,.57,-.02,-.15],[4.85,.38,-.15,-.19],[5.54,.23,-.04,-.11],[6.35,.065,.13,-.04]],n=detail?48:12,P=[],I=[],U=[];
 for(let j=0;j<rings.length;j++){const[y,r,dx,dz]=rings[j];for(let k=0;k<n;k++){const a=k/n*6.2831853,flute=Math.cos(a*9+j*.17),lobe=.046*Math.cos(a*3+j*.25),rad=r*(1+lobe+.055*flute+.022*Math.sin(a*17-j*.36));P.push(dx+Math.cos(a)*rad,y,dz+Math.sin(a)*rad);U.push((y-1.64)/4.71,k/n);}}
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){let a=j*n+k,c=j*n+(k+1)%n,b=a+n,d=c+n;I.push(a,b,c,b,d,c);}
 // outward winding
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getX(0)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals();}
 b.geom(g,'#6c5044',0,0,0,0,0,0,[1,1,1],false,detail?'bark':false);
 if(detail)for(let k=0;k<11;k++){const a=k*6.28/11,pts=[[.92,1.72],[1.00,2.10],[1.06,2.46],[.94,2.85],[.75,3.46]].map(([r,y],i)=>[Math.cos(a+i*.026)*r,y,Math.sin(a+i*.026)*r]);tapered(b,pts,.056,.008,k%2?'#72513e':'#493a34',11,5);}
}
export function buildElderCrown(hero){
 if(!hero)return; // preserve shipped hollow, door, actual interior and egg
 for(const c of [...hero.children])if(c.name==='OakCanopy')hero.remove(c);
 const bark=new Batch('ElderwoodBark'),canopy=new Batch('ElderwoodCrown'),seed=7346,R=rng(seed);
 elderTrunk(bark);
 const limbs=[[-.2,2.54,.1,-2.85,4.12,1.38,.40],[-.08,2.70,-.1,2.82,4.15,-.63,.39],[.12,3.12,-.25,.62,4.70,-2.58,.31],[-.05,3.26,.18,-.64,4.73,2.75,.30],[-.13,4.02,-.05,-1.97,5.48,-1.70,.28],[.0,4.13,.2,1.95,5.45,1.62,.25]];
 for(let j=0;j<limbs.length;j++){
   const [sx,sy,sz,ex,ey,ez,r0]=limbs[j],vx=ex-sx,vz=ez-sz;
   tapered(bark,[[sx,sy,sz],[sx+vx*.35,sy+.43,sz+vz*.40],[sx+vx*.72,ey-.18,sz+vz*.68],[ex,ey,ez]],r0,.018,'#59443b',18,9);
   for(let k=0;k<3;k++){let a=Math.atan2(vz,vx)+(k-1)*1.16,l=.75+R()*.35,X=ex+Math.cos(a)*l,Z=ez+Math.sin(a)*l,Y=ey+.54+R()*.43;
     tapered(bark,[[sx+vx*.58,ey-.40,sz+vz*.60],[ex+Math.cos(a)*.18,ey+.16,ez+Math.sin(a)*.18],[X,Y,Z]],r0*.45,.012,'#5e473b',10,7);
     crownLobe(canopy,.98+R()*.35,X,Y+.14,Z,360+j*179+k*23,1,.57);crownLobe(canopy,.62+R()*.2,X+Math.cos(a)*.6,Y+.18,Z+Math.sin(a)*.65,512+j*29+k*63,1,.56);
     // Small scalloped leaf clusters along edge, not spherical balloon clumps.
     for(let m=0;m<2;m++){let u=a+m*2.09; crownLobe(canopy,.30+R()*.15,X+Math.cos(u)*.91,Y+.25+(R()-.5)*.35,Z+Math.sin(u)*.80,150+j*712+k*23+m*359,1,.59);}
   }
 }
 crownLobe(canopy,1.55,.10,6.18,-.11,37,2,.56);crownLobe(canopy,1.08,-.94,5.90,.47,312,2,.69);crownLobe(canopy,.95,1.02,6.0,-.50,32,1,.60);
 // Distinct tall silhouette from above, matched cutaway inside the hollow.
 const hi=new THREE.Group(),lo=new THREE.Group();for(const g of [bark.finish(),canopy.finish()])for(const m of [...g.children]){m.name='OakCanopy';m.userData.noCollide=true;m.userData.elderCrown=true;hi.add(m);}
 const L=new Batch('ElderwoodFar');elderTrunk(L,0);
 for(let j=0;j<limbs.length;j++){const [sx,sy,sz,ex,ey,ez,r0]=limbs[j];tapered(L,[[sx,sy,sz],[(sx+ex)*.53,(sy+ey)*.53,(sz+ez)*.53],[ex,ey,ez]],r0,.04,'wood',8,7);crownLobe(L,1.6,ex,ey+.65,ez,63+j*82,0,.60);crownLobe(L,.94,ex*1.15,ey+.85,ez*1.17,331+j*61,0,.63);}
 crownLobe(L,1.55,.1,6.18,-.11,37,0,.65);for(const m of [...L.finish().children]){m.name='OakCanopy';m.userData.noCollide=true;m.userData.elderCrown=true;lo.add(m);}const lod=new THREE.LOD();lod.name='ElderwoodCrownLOD';lod.addLevel(hi,0);lod.addLevel(lo,18,.08);hero.add(lod);
}
// Each district has a large, medium and small story silhouette, not a row of
// copied huts. New structures remain behind the project rings.
function gardenRuins(){
 const b=new Batch('OakOwlGarden'),x=-5.55,z=-3.85,cols=[];
 // sanctuary horseshoe: curved pergola with weathered upright slate piers
 for(let i=0;i<6;i++){let a=Math.PI*.87+i*Math.PI*.23,X=x+Math.sin(a)*1.8,Z=z+Math.cos(a)*1.62,H=1.05+.20*Math.cos(i*1.68);
   b.box(.25,H,.27,'stone',X,H*.5,Z,.025*Math.sin(i),a).box(.34,.11,.35,'slate',X,H+.05,Z,0,a);b.box(.38,.14,.39,'moss',X,.07,Z,0,a);cols.push([X,Z,.18]);
   if(i<5){let a2=a+Math.PI*.23,X2=x+Math.sin(a2)*1.8,Z2=z+Math.cos(a2)*1.62;b.beam([X,H+.08,Z],[X2,1.08+.20*Math.cos((i+1)*1.68),Z2],.17,'wood');for(let j=0;j<4;j++){let d=(j+.5)/4,xx=X+(X2-X)*d,zz=Z+(Z2-Z)*d;b.sphere(.17,'moss',xx,H+.17,zz,[1,.50,.9],1);}}
 }
 for(const [i,[X,Z]] of [[-6.84,-2.35],[-6.9,-3.10],[-4.84,-4.75],[-4.24,-4.18]].entries()){fern(b,X,Z,1.24,88+i*32);b.sphere(.16,'stone',X,.07,Z,[1.2,.46,.9],0);}
 return b.finish(cols)
}
function crowGorge(){
 const b=new Batch('OakCrowGorge'),R=b.r,cols=[];
 // Gorge rock fans & age-polished stone channel run BEHIND the culvert.
 // Shallow turquoise water is a static opaque painted plane, no reflections.
 const pts=[[1.05,-6.32],[1.94,-6.90],[3.06,-6.83],[3.77,-6.19],[3.89,-5.54]];
 const cg=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,.031,z))),P=[],C=[],I=[],n=25;
 for(let j=0;j<=n;j++){let t=j/n,p=cg.getPoint(t),d=cg.getTangent(t),w=.22+.10*Math.sin(t*Math.PI);for(let side of [-1,0,1]){P.push(p.x-d.z*w*side,p.y+(side===0?.004:0),p.z+d.x*w*side);};if(j<n){let a=j*3;I.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();b.geom(geo,'#6a9c91');
 for(let i=0;i<17;i++){let t=i/16,pt=cg.getPoint(t),tan=cg.getTangent(t);for(let side of [-1,1]){let x=pt.x-tan.z*.44*side,z=pt.z+tan.x*.44*side;b.sphere(.20+R()*.25,i%3?'slate':'stone',x,.08+R()*.09,z,[1.0,.50+R()*.5,.74],1);if(i%3===0)fern(b,x,z,.63,90+i*87+side);}}
 for(const [x,z,h] of [[1.0,-5.52,.76],[.7,-6.07,.95],[3.91,-5.98,.80],[4.36,-5.48,.60]]){b.sphere(.46,'slate',x,h*.31,z,[.82,h,.93],1).sphere(.38,'moss',x-.10,h*.64,z,[.92,.22,.76],1);cols.push([x,z,.24]);}
 return b.finish(cols)
}
function watchCliffs(){
 const b=new Batch('OakWatchCliffs'),cols=[];
 // Far east a sheltered lookout, stone parapet segment (NOT a blocked route).
 for(let k=0;k<5;k++){let a=-.92+k*.40,x=6.48+Math.cos(a)*.91,z=1.20+Math.sin(a)*1.63,H=.28+.07*k;
  b.sphere(.34,k%2?'slate':'stone',x,.14,z,[1.05,.52,.79],1);b.box(.26,.51,.24,'wood',x,.34,z,0,a);b.box(.32,.075,.32,'stone',x,.63,z,0,a);cols.push([x,z,.18]);
  if(k<4){let v=a+.4;b.beam([x,.57,z],[6.48+Math.cos(v)*.91,.57,1.20+Math.sin(v)*1.63],.070,'wood');}}
 for(const [x,z,h] of [[5.81,2.74,.50],[6.84,-.33,.45],[6.4,2.98,.50]]){b.sphere(.36,'slate',x,.20,z,[1.1,h,.78],1);fern(b,x,z,.9,177+Math.round(x*31));}
 return b.finish(cols);
}
function elderHedges(){
 const b=new Batch('OakElderHedges'),cols=[];
 // Low beds of sword ferns create negative space and protect the path edges.
 // Avoid the hollow entrance and the destination circles.
 for(const [i,[x,z,s]] of [[-3.11,2.25,1.1],[-2.10,3.15,.92],[-3.12,-.45,.88],[-3.18,-2.13,.94],[2.43,1.72,.95],[3.22,.18,1.03],[2.70,-2.14,.95],[-.63,-2.62,.94],[-1.72,-2.8,.77]].entries()){
  for(let j=0;j<4;j++){let a=j*1.571,x1=x+Math.sin(a)*.35*s,z1=z+Math.cos(a)*.35*s;fern(b,x1,z1,.85*s,127+i*137+j);if(j%2)b.sphere(.15*s,'moss',x1,.07,z1,[1,.45,.88],0)}
  cols.push([x,z,.28*s])
 }
 for(const [i,[x,z]] of [[-3.9,2.14],[-2.6,2.52],[3.0,2.37],[3.45,-2.0],[-3.32,-1.3],[-2.9,-3.15],[.8,-3.52],[1.64,3.05]].entries())for(let k=0;k<5;k++){let a=k*2.399,rr=.15+.08*k,xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr,h=.16+.03*(k%2);b.beam([xx,.02,zz],[xx,h,zz],.018,'leaf',true);for(let j=0;j<4;j++){let t=j*Math.PI*.5;b.sphere(.036,i%2?'cream':'rust',xx+Math.cos(t)*.035,h,zz+Math.sin(t)*.035,[1,.65,1],0);}b.sphere(.022,'warm',xx,h+.035,zz,[1,1,1],0)}
 return b.finish(cols)
}
function groveTree(b,x,z,s,seed){let r=rng(seed); // asymmetrical, tapered branches instead of a puffy sphere tree
 const H=1.6*s; b.tube([[x,.015,z],[x+.04*s,H*.38,z-.08*s],[x-.07*s,H*.77,z],[x+.04*s,H,z+.07*s]],.10*s,'wood',7);
 for(let i=0;i<5;i++){let a=i*1.256+r()*.3,rr=.42*s;const ex=x+Math.cos(a)*rr,ez=z+Math.sin(a)*rr,y=H*(.73+r()*.18);b.beam([x,H*.53,z],[ex,y,ez],.08*s,'darkwood',true);b.sphere(.35*s,i%2?'darkleaf':'leaf',ex,y+.08*s,ez,[1.12,.65,.90],1);for(let j=0;j<2;j++)b.sphere(.19*s,j?'moss':'leaf',ex+(r()-.5)*.33*s,y+.23*s,ez+(r()-.5)*.30*s,[1.08,.64,1],1);}
 b.sphere(.37*s,'leaf',x,H+.13*s,z,[1.15,.74,1],1);for(let k=0;k<5;k++){let a=k*1.26;b.beam([x,.14*s,z],[x+Math.cos(a)*.28*s,.02,z+Math.sin(a)*.28*s],.075*s,'wood',true);} }
function grassPatch(b,x,z,s,seed){const r=rng(seed);for(let i=0;i<3;i++){let a=r()*6.28;b.sphere(.11*s,'darkleaf',x+Math.cos(a)*.13*s,.07*s,z+Math.sin(a)*.13*s,[1,.65,1],0);}for(let i=0;i<4;i++){let a=r()*6.28,xx=x+Math.cos(a)*.14*s,zz=z+Math.sin(a)*.14*s,h=(.09+r()*.08)*s;b.beam([xx,.05,zz],[xx+.035*s,h+.06,zz],.018*s,'leaf',true);b.sphere(.032*s,i%2?'cream':'rust',xx+.035*s,h+.06,zz,[1,.6,1],0);}}
function classicEntrance(angle){const p=oakEntrance(angle),d=[Math.cos(angle),Math.sin(angle)],b=new Batch('OakBridgeGate');const x=p[0]-.85*d[0],z=p[1]-.85*d[1];for(const k of [-1,1]){timbPost(b,k*.64,0,1.34);lantern(b,k*.64,1.21,.13,.82);b.beam([k*.64,.97,0],[k*.34,1.4,0],.075,'gold');}
 b.box(1.6,.13,.18,'wood',0,1.42,0).box(1.68,.045,.23,'gold',0,1.52,0);for(const k of [-1,1]){b.beam([k*.72,1.46,0],[k*.40,1.67,0],.075,'wood');b.beam([k*.4,1.67,0],[0,1.78,0],.075,'wood');b.sphere(.042,'warm',k*.64,1.49,.1,[1,1,.7],1,true);}
 b.sphere(.14,'gold',0,1.69,0,[.8,1.25,.65],1);for(const k of [-1,1]){b.sphere(.049,'cream',k*.048,1.74,.07,[1,1,.5],1);b.sphere(.024,'soot',k*.048,1.74,.102,[1,1,.45],1);}b.geom(new THREE.ConeGeometry(.026,.047,4),'rust',0,1.65,.1,Math.PI/2);const g=b.finish([[-.64,0,.12],[.64,0,.12]]);g.position.set(x,0,z);g.rotation.y=Math.atan2(d[0],d[1]);g.scale.setScalar(1.28);plaque(g,'HOLLOW OAK','GAMES & SOFTWARE',0,1.40,.11,1.11,.24);plaque(g,'TINKERING','SKY BRIDGE',0,1.40,-.11,1.11,.24,Math.PI);return g;}
function entrance(angle){const p=oakEntrance(angle),d=[Math.cos(angle),Math.sin(angle)],b=new Batch('OakBridgeGate'),x=p[0]-.85*d[0],z=p[1]-.85*d[1];
 // Intertwined living roots make a much taller threshold. The whole opening
 // is traversable; ground collision is ONLY the feet on either side.
 for(const side of [-1,1]){
  tapered(b,[[side*1.02,.025,.05],[side*.94,.48,-.04],[side*.98,1.15,.03],[side*.68,1.87,-.05],[side*.25,2.28,-.12],[0,2.38,-.13]],.28,.052,side<0?'wood':'#8b6b46',14,9);
  tapered(b,[[side*1.02,.20,.03],[side*1.22,.10,.30],[side*1.39,.025,.44]],.17,.025,'darkwood',7);
  tapered(b,[[side*.95,.54,-.05],[side*1.22,1.23,-.14],[side*1.44,1.56,.01]],.105,.02,'wood',9);
  crownLobe(b,.31,side*.76,2.04,-.15,555+side,1,.70);crownLobe(b,.32,side*1.34,1.50,-.06,731+side,1,.72);
  fern(b,side*1.14,.22,.85,471+side);
  lantern(b,side*.74,1.68,.12,.96);
 }
 b.box(1.30,.31,.09,'darkwood',0,2.08,.04).box(1.40,.05,.12,'gold',0,2.27,.04);
 const g=b.finish([[-1.02,.02,.32],[1.02,.02,.32]]);g.position.set(x,0,z);g.rotation.y=Math.atan2(d[0],d[1]);plaque(g,'ELDERWOOD','HOLLOW OAK',0,2.08,.096,1.25,.29);plaque(g,'TINKERING','SKY BRIDGE',0,2.08,-.008,1.25,.29,Math.PI);return g;
}
// A painterly local turf map using metric UVs. No unrelated material edits or
// runtime texture fetches; one reusable, opaque 512px surface texture.
let turfMap=null;
export function oakTerrainMaterial(base){
 if(!turfMap){const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d'),r=rng(51391);q.fillStyle='#a5b180';q.fillRect(0,0,512,512);
  // Broad, overlapping moss and earth washes; seamless repeat at tile edges.
  function repeat(x,y,w,h,draw){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){let X=x+i*512,Y=y+j*512;if(X+w>=0&&Y+h>=0&&X-w<=512&&Y-h<=512)draw(X,Y);}}
  const col=['#92a477','#809865','#b2bf89','#a8ac79','#789164','#c7b68c'];
  for(let i=0;i<64;i++){let x=r()*512,y=r()*512,w=18+r()*85,h=12+r()*45,colour=col[i%col.length],angle=r()*6.28;repeat(x,y,w,h,(X,Y)=>{q.save();q.translate(X,Y);q.rotate(angle);q.scale(1,h/w);const g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,colour+'59');g.addColorStop(1,colour+'00');q.fillStyle=g;q.fillRect(-w,-w,w*2,w*2);q.restore();});}
  for(let i=0;i<1400;i++){let x=r()*512,y=r()*512;q.strokeStyle=i%5?'#52724a34':'#d4d9a338';q.lineWidth=.35+r()*.65;q.beginPath();q.moveTo(x,y);q.lineTo(x+2+r()*5,y-1-r()*4);q.stroke();}
  turfMap=new THREE.CanvasTexture(c);turfMap.colorSpace=THREE.SRGBColorSpace;turfMap.wrapS=turfMap.wrapT=THREE.RepeatWrapping;turfMap.anisotropy=4;
 }
 base.traverse(o=>{if(!o.isMesh||!o.userData.ground)return;const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*.56;uv[i*2+1]=p.getZ(i)*.56;}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:turfMap,vertexColors:!!o.geometry.attributes.color,roughness:.92});});
}
function pond(){const b=new Batch('OakPool');b.cyl(.89,.94,.055,'soil',0,.035,0,25).cyl(.74,.76,.03,'darkleaf',0,.073,0,24);
 b.cyl(.69,.70,.014,'#377e80',0,.097,0,25).torus(.69,.018,'#a5b8a1',0,.105,0,-Math.PI/2);
 for(let i=0;i<17;i++){let a=i/17*Math.PI*2,r=.77+b.r()*.075;b.sphere(.12+b.r()*.09,i%4===0?'stone':'slate',Math.sin(a)*r,.09,Math.cos(a)*r,[1.05,.55,.84],1);}
 for(const [x,z,s] of [[-.30,.18,1],[.29,-.16,.86],[.05,.40,.78],[-.35,-.29,.68]]){b.geom(new THREE.CylinderGeometry(.13*s,.14*s,.018,10,1,false,.15,5.7),'leaf',x,.125,z,0,.6,0,[1,1,1]);for(let k=0;k<5;k++){let a=k*1.256;b.sphere(.037*s,'cream',x+Math.cos(a)*.04*s,.151,z+Math.sin(a)*.04*s,[1,.6,1],1);}b.sphere(.029*s,'gold',x,.158,z,[1,.7,1],1);}
 for(const a of [-.6,.3,1.3,2.4]){const x=Math.cos(a)*.81,z=Math.sin(a)*.81;for(let i=0;i<4;i++){let r=.035*i,h=.22+b.r()*.23;b.beam([x+r,.07,z],[x+r*.55,.07+h,z+.045],.018,'leaf',true);b.sphere(.025,'rust',x+r*.55,.07+h,z+.045,[.6,1.6,.6],0);}}
 // A small stone basin is an ecological vignette, not an obstructed shortcut.
 const high=b.finish([[0,0,.90]]),low=new Batch('OakPoolLOD');low.cyl(.89,.93,.06,'slate',0,.045,0,12).cyl(.72,.73,.023,'teal',0,.088,0,12);for(let i=0;i<10;i++){let a=i/10*6.28;low.sphere(.14,'stone',Math.sin(a)*.78,.08,Math.cos(a)*.78,[1,.45,.8],0);}const g=lodGroup(high,low.finish(),11.0);g.position.set(2.58,0,5.65);g.scale.setScalar(1.55);return g;}
function cobbles(angle){const b=new Batch('OakPavingInlays'),r=rng(2821);for(const line of oakPaths(angle)){const pts=line.map(p=>new THREE.Vector3(p[0],.037,p[1]));const curve=new THREE.CatmullRomCurve3(pts,line.length>8,'centripetal');const L=curve.getLength(),n=Math.floor(L/.52);for(let i=0;i<n;i++){if(i>2 && i<n-3 && i%9>1)continue;let t=(i+.5)/n,v=curve.getPoint(t),d=curve.getTangent(t),yaw=Math.atan2(d.x,d.z);for(const j of [-1,0,1]){let x=v.x+j*.20*d.z,z=v.z-j*.20*d.x;let s=.14+r()*.045;b.cyl(s,s+.01,.018,['#778279','#858878','#9e9c85'][Math.floor(r()*3)],x,.044,z,5,0,yaw+r()*.4);}}}const g=b.finish();g.userData.noCollide=true;return g;}
function signsNearArrival(){const b=new Batch('OakTrailSign');timbPost(b,0,0,.97);b.box(.65,.125,.03,'wood',0,.82,0);b.box(.54,.11,.03,'gold',-.04,.62,0);const g=b.finish([[0,0,.10]]);g.position.set(-2.9,0,4.0);g.rotation.y=-.45;plaque(g,'↖ OWL PARK','CROW & PATCH ↗',0,.89,.025,.78,.24);return g;}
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
 const lines=oakPaths(angle),geos=lines.map((l,i)=>trailRibbon(i===1?OAK_LOOP:l,i===1,i===0?1.23:i===1?1.16:.92));const pgeo=mergeGeometries(geos);geos.forEach(g=>g.dispose());const path=new THREE.Mesh(pgeo,solidMat);path.name='OakPromenade';path.userData.noCollide=true;path.userData.ground=true;const paving=cobbles(angle),archive=treeArchive();group.add(path,pond(),signsNearArrival(),archive);
 const sets=[owlPark(),crowGame(),patchBoard()];sets.forEach((high,i)=>{const s=STATIONS[i],g=lodGroup(high,lowStation(i),14);g.position.set(s.pos[0],0,s.pos[1]);g.rotation.y=s.face;g.scale.setScalar(s.scale);group.add(g);});group.add(entrance(angle));
 // Authored landscape pockets at the periphery. Explicit groups and collision
 // proxies let the camera cull each pocket; no collision along the trails.
 const pockets=[[-7.0,.45,1.06],[-1.72,6.20,.86],[.63,6.69,1.10],[4.82,5.43,.87],[6.65,3.6,.82],[6.42,-1.64,.81],[4.56,-5.87,1.0],[-.88,-6.67,.98],[-3.3,-5.65,.93]];
 for(const [i,[x,z,s]] of pockets.entries()){const b=new Batch('OakGrove'+i);elderGrove(b,0,0,s,164+i*33);for(let k=0;k<4;k++){const a=k*1.55+i,rr=.46+.22*b.r();fern(b,Math.cos(a)*rr,Math.sin(a)*rr,.65+b.r()*.42,i*100+k+99);}const high=b.finish([[0,0,.25*s]]),low=new Batch('OakGroveLow'+i);elderGrove(low,0,0,s,164+i*33,true);const g=lodGroup(high,low.finish(),9.4);g.position.set(x,0,z);group.add(g);}
 // Woodland precincts around each project: handcrafted environmental shelter
 // and unique stone silhouette, with an open project interaction footprint.
 group.add(gardenRuins(),crowGorge(),watchCliffs(),elderHedges());
 // Storytelling detail: benches and mileposts with restrained lantern pools.
 const furnishings=new Batch('OakTrailFurniture');for(const [x,z,ry] of [[-3.03,5.33,0],[-.04,-5.54,Math.PI],[3.55,4.72,-.8]]){for(const s of [-1,1])furnishings.box(.07,.25,.09,'slate',x+s*.23,.125,z);furnishings.box(.60,.055,.22,'lightwood',x,.27,z,0,ry);furnishings.box(.58,.20,.05,'wood',x,.39,z-.10,0,ry);}
 for(const [x,z] of [[-5.54,3.01],[-4.92,-1.42],[-3.72,-3.55],[1.75,-4.78],[4.25,-2.05],[4.97,2.11],[1.08,3.97],[-1.22,3.57],[.71,1.84]]){furnishings.cyl(.035,.055,.72,'darkwood',x,.37,z,8);furnishings.box(.13,.06,.13,'gold',x,.07,z);lantern(furnishings,x,.82,z,.75);}
 const fg=furnishings.finish([[-3.03,5.33,.30],[-.04,-5.54,.30],[3.55,4.72,.30],[-5.54,3.01,.06],[-4.92,-1.42,.06],[-3.72,-3.55,.06],[1.75,-4.78,.06],[4.25,-2.05,.06],[4.97,2.11,.06],[1.08,3.97,.06],[-1.22,3.57,.06],[.71,1.84,.06]]);group.add(fg);
 const markers=new Batch('OakStoneEdging');const r=rng(442);for(let k=0;k<OAK_LOOP.length;k++){const a=OAK_LOOP[k],b=OAK_LOOP[(k+1)%OAK_LOOP.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(d/.34),ux=(b[0]-a[0])/d,uz=(b[1]-a[1])/d;for(let j=0;j<n;j++){const f=(j+.5)/n,side=k%2?1:-1,x=a[0]+(b[0]-a[0])*f-uz*.63*side,z=a[1]+(b[1]-a[1])*f+ux*.63*side;markers.sphere(.09+r()*.06,j%2?'stone':'slate',x,.039,z,[1.05,.38,.75],0);}}const mg=markers.finish(),archMesh=archive.children[0],merged=mergeGeometries([mg.children[0].geometry,paving.children[0].geometry,archMesh.geometry]);archive.remove(archMesh);archMesh.geometry.dispose();const stoneMesh=new THREE.Mesh(merged,solidMat);stoneMesh.name='OakTrailStones';stoneMesh.userData.noCollide=true;group.add(stoneMesh);mg.children[0].geometry.dispose();paving.children[0].geometry.dispose();
 // Sunbreak: two very soft, static warm rays pierce the new crown.
 const shafts=[];for(const [x,y,z,w,h,rot] of [[-1.1,2.7,2.05,1.25,5.4,.73],[1.5,2.95,-.50,.82,5.8,1.04]]){const g=new THREE.PlaneGeometry(w,h);g.rotateY(rot);g.rotateZ(-.38);g.rotateX(.24);g.translate(x,y,z);shafts.push(g);}const sh=new THREE.Mesh(mergeGeometries(shafts),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 V;void main(){V=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 V;void main(){float x=pow(sin(V.x*3.14159),3.0)*smoothstep(0.0,.25,V.y)*(1.0-smoothstep(.74,1.0,V.y));gl_FragColor=vec4(.64,.36,.13,x*.095);}' }));shafts.forEach(g=>g.dispose());sh.name='OakMapDetailSunbreak';sh.userData.noCollide=true;sh.raycast=()=>{};group.add(sh);
 // Child collider lists are harvested explicitly by the caller: avoid one giant
 // enclosing collider over all the disconnected structures.
 const colliders=[]; for(const child of group.children){for(const [x,z,R] of child.userData.colliders||[]){const a=child.rotation.y,cs=Math.cos(a),sn=Math.sin(a);colliders.push([child.position.x + (x*cs+z*sn)*child.scale.x,child.position.z+(-x*sn+z*cs)*child.scale.z,R*child.scale.x]);}}group.userData.colliders=colliders;
 return group;}

// Visibility-graph path routing. It is robust to the three stations, bridge
// approach, and the existing hollow room: the caller adds door egress first.
export function oakRouteNodes(start,end,colliders,inside){
 const nodes=[start,end,...OAK_LOOP,...Object.values(OAK_SPOTS),OAK_PERCH,[0,1.75],[0,2.20],[0,2.45],[-.7,4.2],[-5.68,3.55]];
 const valid=(a,b)=>{const len=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(len/.06));for(let i=1;i<=n;i++){const f=i/n,x=a[0]*(1-f)+b[0]*f,z=a[1]*(1-f)+b[1]*f;if(!inside(x,z)||colliders.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+.13))return false;}return true;};
 const ds=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();ds[0]=0;
 for(let k=0;k<nodes.length;k++){let j=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(j<0||ds[i]<ds[j]))j=i;if(j<0||!Number.isFinite(ds[j])||j===1)break;seen.add(j);for(let i=1;i<nodes.length;i++){if(seen.has(i)||i===j||!valid(nodes[j],nodes[i]))continue;let d=ds[j]+Math.hypot(nodes[j][0]-nodes[i][0],nodes[j][1]-nodes[i][1]);if(d<ds[i]){ds[i]=d;prev[i]=j;}}}
 if(!Number.isFinite(ds[1]))return [];const out=[];for(let i=prev[1];i>0;i=prev[i])out.unshift(nodes[i]);return out;
}
