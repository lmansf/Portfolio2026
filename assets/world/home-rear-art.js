// Five real rear-facing façades. They are attached to their existing front
// landmarks and carry the same local coordinate system, not duplicate props.
// Near and map/far massing are authored from the same station envelope.
import { THREE } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { HOME_REAR, HOME_EDGE_POCKETS } from './home-headland.js';
function court(F,tr,id,far){const [x0,x1,z0,z1]=HOME_REAR[id],w=x1-x0,d=z1-z0,z=(z0+z1)/2;
 if(far)F.box(w,.052,d,'stone',0,.034,z,0,0,0,tr);else F.box(w,.052,d,'shade',0,.034,z,0,0,0,tr).box(w-.10,.028,d-.10,'stone',0,.070,z,0,0,0,tr);
 if(!far){for(let j=0;j<5;j++)F.geom(new THREE.PlaneGeometry(w-.23,.035),j%2?'#c1b393':'#d5c5a6',0,.091,z0+.14+j*(d-.28)/4,-Math.PI/2,0,0,[1,1,1],tr);}}
function ribs(b,tr,z,xs,h,top,c='bronze',w=.055){for(const x of xs)b.beam([x,.12,z],[x*.82,h,z],w,c,tr);b.beam([xs[0]*.82,h,z],[0,top,z],w,c,tr).beam([0,top,z],[xs.at(-1)*.82,h,z],w,c,tr);}
function esport(B,D,G,F,tr,far){
 // Rear broadcast amphitheatre: stepped stone seating facing a two-sided
 // championship signal board. The crest is a silhouette, not another UI label.
 court(F,tr,'esports',far);
 B.box(2.55,.16,1.81,'shade',0,.17,-1.75,0,0,0,tr).box(2.32,.16,1.46,'stone',0,.29,-1.76,0,0,0,tr);
 for(let s of [-1,1])B.box(.19,1.40,.26,'charcoal',s*1.06,.83,-2.50,0,0,s*.08,tr).beam([s*1.10,.31,-2.49],[s*.67,1.51,-2.41],.11,'bronze',tr);
 B.box(2.25,.18,.39,'roof',0,1.60,-2.48,0,0,0,tr).box(1.72,.75,.12,'charcoal',0,1.03,-2.48,0,0,0,tr);
 B.box(1.40,.10,.41,'wood',0,.51,-1.63,0,0,0,tr).box(1.14,.11,.35,'warmwood',0,.64,-1.49,0,0,0,tr);
 if(far)return;
 D.box(1.84,.83,.065,'bronze',0,1.03,-2.56,0,0,0,tr).box(1.68,.67,.036,'ink',0,1.03,-2.60,0,0,0,tr);
 // Actual scout board now gets an inset narrative artwork in the existing
 // bronze frame; the former anonymous bars have been replaced by the
 // roster-selection graphic in buildHomeInterpretation below.
 for(let s of [-1,1]){D.box(.08,1.16,.04,'gold',s*1.07,.82,-2.68,0,0,s*.08,tr);D.box(.89,.055,.28,'warmwood',s*.48,.54,-1.63,0,0,0,tr);D.box(.20,.11,.09,'bronze',s*1.07,.30,-2.69,0,0,0,tr);}
 D.box(2.24,.04,.05,'gold',0,1.69,-2.69,0,0,0,tr);for(let j=0;j<9;j++)D.box(.145,.09+Math.sin(j/8*Math.PI)*.13,.09,j%2?'tile':'bronze',(j-4)*.21,1.75,-2.50,0,0,0,tr);
 D.cyl(.15,.075,.17,'gold',0,1.99,-2.48,8,0,0,0,tr).cyl(.055,.065,.13,'bronze',0,1.84,-2.48,6,0,0,0,tr);for(let s of [-1,1])D.torus(.073,.014,'bronze',s*.145,2,-2.48,tr,0,Math.PI*1.25,8);
}
function zoo(B,D,G,F,tr,far){
 // A glazed-looking, open botanical arbour, using opaque jewel-toned panels
 // and carved leaf silhouettes rather than new transparent/lighting effects.
 court(F,tr,'zootampa',far);
 for(let z of [-1.25,-2.48]){for(let s of [-1,1])B.box(.17,1.30,.18,'ivory',s*1.45,.72,z,0,0,0,tr);ribs(B,tr,z,[-1.45,1.45],1.37,2.22,'bronze',.12);}
 for(let s of [-1,1])B.beam([s*1.18,1.37,-1.18],[s*1.18,1.37,-2.53],.09,'darkwood',tr).box(.35,.17,1.56,'stone',s*1.43,.17,-1.78,0,0,0,tr);
 B.beam([0,2.22,-1.16],[0,2.22,-2.55],.09,'bronze',tr);
 for(let s of [-1,1])B.ico(.36,'leaves',s*.96,.55,-2.04,[1.1,1.5,1.05],0,tr);
 if(far)return;
 for(let z of [-1.31,-1.68,-2.04,-2.49]){for(let s of [-1,1]){D.beam([s*1.45,1.40,z],[s*.77,1.90,z],.046,'gold',tr);D.beam([s*.77,1.90,z],[0,2.22,z],.055,'bronze',tr);}}
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){const z=-1.39-j*.32;D.box(.024,.58,.26,j%2?'#809c83':'#64857b',s*1.46,.83,z,0,0,0,tr);D.box(.038,.64,.018,'bronze',s*1.48,.84,z-.14,0,0,0,tr);}
  // Low sculpted planters; real leaves and a few warm blossom points.
  B.cyl(.27,.31,.26,'roof',s*.89,.21,-2.26,9,0,0,0,tr);for(let j=0;j<5;j++){const a=j*Math.PI*2/5;D.ico(.19,j%2?'sage':'leaves',s*.89+.16*Math.cos(a),.46+.07*(j%2),-2.26+.16*Math.sin(a),[.71,1.1,.82],0,tr);D.ico(.063,j%2?'warm':'tile',s*.89+.17*Math.cos(a),.63,-2.26+.16*Math.sin(a),[1,.8,1],0,tr);}
  D.box(.12,.12,.14,'bronze',s*1.40,1.43,-2.52,0,0,0,tr);G.box(.10,.14,.10,'warm',s*1.40,1.31,-2.52,0,0,0,tr);
 }
 // Hanging keeper's interpretation panel, fitted to the rear arbor
 // rather than floating above the visitor. Preserve open lower arch.
 D.box(2.14,.61,.048,'darkwood',0,1.48,-2.54,0,0,0,tr).box(2.07,.55,.025,'bronze',0,1.48,-2.575,0,0,0,tr);
 for(const side of [-1,1])D.beam([side*.68,1.77,-2.54],[side*.68,1.96,-2.49],.037,'bronze',tr,true);
}
function systems(B,D,G,F,tr,far){
 // A rear systems gallery: basalt equipment cabinets, brass rails, and a
 // service canopy with bundled signal conduits. No fake text or UI panels.
 court(F,tr,'itpos',far);
 B.box(2.40,.16,1.62,'base',0,.16,-1.51,0,0,0,tr).box(2.31,.15,1.50,'charcoal',0,1.49,-1.51,0,0,0,tr).box(1.88,.11,1.25,'roof',.11,1.62,-1.51,0,0,0,tr);
 for(let s of [-1,1])B.box(.90,1.21,.46,'charcoal',s*.59,.81,-2.10,0,0,0,tr).box(.20,1.33,.21,'shade',s*1.07,.76,-1.07,0,0,0,tr);
 if(far)return;
 for(let s of [-1,1]){const x=s*.59;D.box(.86,1.06,.06,'bronze',x,.83,-2.29,0,0,0,tr).box(.76,.97,.039,'ink',x,.83,-2.33,0,0,0,tr);
  for(let k=0;k<4;k++){const y=.42+k*.15;D.box(.63,.10,.025,k%2?'shade':'charcoal',x,y,-2.358,0,0,0,tr);for(let j=0;j<4;j++)D.geom(new THREE.PlaneGeometry(.075,.016),'stone',x-.20+j*.102,y+.012,-2.376,0,Math.PI,0,[1,1,1],tr);G.box(.040,.025,.02,k%3?'cyan':'amber',x+.27,y,-2.38,0,0,0,tr);}
  D.box(.055,.90,.038,'gold',x+s*.37,.82,-2.39,0,0,0,tr);
  for(let k=0;k<3;k++)D.beam([x-.15+k*.14,1.36,-2.12],[x-.15+k*.14,1.59,-1.10],.038,k%2?'gold':'bronze',tr,true);
 }
 D.box(2.29,.038,.055,'gold',0,1.57,-2.26,0,0,0,tr);D.box(.30,.40,.09,'bronze',0,1.73,-2.14,0,0,0,tr);G.box(.20,.13,.02,'cyan',0,1.74,-2.20,0,0,0,tr);
 D.box(2.06,.49,.05,'darkwood',0,1.18,-2.375,0,0,0,tr).box(1.99,.44,.024,'bronze',0,1.18,-2.405,0,0,0,tr);
}
function archive(B,D,G,F,tr,far){
 // The archive's existing dome gains a compact reading apse on its rear.
 // Near the Data dock the extension is deliberately shallow; roomier side
 // wings and column rhythm instead of pushing into the protected road bend.
 court(F,tr,'resume',far);
 B.box(1.96,.17,.72,'shade',0,.16,-1.32,0,0,0,tr).box(1.92,.13,.75,'roof',0,1.45,-1.32,0,0,0,tr);
 for(let s of [-1,1])B.box(.20,1.17,.22,'ivory',s*.90,.80,-1.61,0,0,0,tr);
 B.box(1.52,.99,.13,'darkwood',0,.78,-1.59,0,0,0,tr).box(1.63,.13,.24,'stone',0,.27,-1.59,0,0,0,tr);
 if(far)return;
 for(let s of [-1,1]){D.box(.17,.08,.22,'gold',s*.90,.26,-1.61,0,0,0,tr);D.box(.17,.07,.22,'gold',s*.90,1.36,-1.61,0,0,0,tr);for(let j=0;j<2;j++)D.box(.68,.053,.13,'warmwood',s*.39,.42+j*.27,-1.69,0,0,0,tr);}
 for(let s of [-1,1])for(let row=0;row<2;row++)for(let j=0;j<6;j++){const h=.13+.065*((j+row)%3);D.box(.072,h,.07,['#8e6858','#416d64','#cfbd9e','#a37049'][(j+row*2)%4],s*.39-.28+j*.106,.45+row*.27+h/2,-1.71,0,0,(j%4===0?.12:0),tr);}
 D.box(1.80,.035,.04,'gold',0,1.52,-1.68,0,0,0,tr);
 D.box(1.59,.46,.045,'darkwood',0,1.19,-1.71,0,0,0,tr).box(1.52,.40,.022,'bronze',0,1.19,-1.737,0,0,0,tr);
 // A rear open-book relief and curved bronze reading lanterns.
 for(let s of [-1,1]){D.box(.27,.19,.028,'gold',s*.14,1.66,-1.62,0,0,s*.12,tr);D.box(.23,.15,.02,'ivory',s*.14,1.66,-1.65,0,0,s*.12,tr);D.box(.13,.11,.13,'bronze',s*.84,1.11,-1.68,0,0,0,tr);G.box(.11,.15,.09,'warm',s*.84,1.00,-1.68,0,0,0,tr);}
}
function post(B,D,G,F,tr,far){
 // Rear mail-sorting porch and warm timber annexe instead of a blank cottage
 // wall. The dock-facing extension remains beneath the original ridge.
 court(F,tr,'contact',far);
 B.box(1.83,.13,1.02,'stone',0,.14,-1.39,0,0,0,tr).box(1.65,.91,.77,'ivory',0,.69,-1.23,0,0,0,tr);
 B.box(1.90,.10,1.04,'roof',0,1.30,-1.40,.08,0,0,tr);for(let s of [-1,1])B.box(.12,1.12,.13,'darkwood',s*.84,.67,-1.84,0,0,0,tr);
 if(far)return;
 for(let s of [-1,1]){D.box(.09,.91,.05,'darkwood',s*.74,.69,-1.65,0,0,0,tr);D.box(.76,.07,.06,'darkwood',s*.38,1.16,-1.66,0,0,0,tr);}
 D.box(1.55,.49,.05,'darkwood',0,.94,-1.70,0,0,0,tr).box(1.48,.43,.022,'bronze',0,.94,-1.728,0,0,0,tr);
 D.box(1.22,.08,.32,'warmwood',0,.51,-1.69,0,0,0,tr).box(1.13,.05,.31,'darkwood',0,.45,-1.69,0,0,0,tr);
 for(let j=0;j<3;j++){const x=(j-1)*.35;D.box(.28,.17,.25,j%2?'tile':'warmwood',x,.62,-1.70,0,(j-1)*.10,0,tr);D.box(.036,.18,.26,'ivory',x,.62,-1.70,0,(j-1)*.10,0,tr);}
 D.box(1.88,.037,.065,'bronze',0,1.34,-1.93,.08,0,0,tr);
}
export function buildHomeRear(B,D,G,F,tr,id,far=false){({esports:esport,zootampa:zoo,itpos:systems,resume:archive,contact:post}[id])?.(B,D,G,F,tr,far);}
// Safari is an interpretation experience, not a wall of unreadable signs.
// Each plaque sits physically inside its exhibit's existing architectural
// frame, with one oversized visual and two short high-contrast lines.
// The icon and setting jointly explain the exhibit if subtext is too small
// in the phone view. Facts copied directly from the canonical EXHIBITS records.
const INTERPRETATION={
 esports:{w:1.65,h:.64,y:1.03,z:-2.621,title:'EXCEL ESPORTS',line:'TALENT SCOUTING',bg:'#183e47',accent:'#86c9bc',icon:'scout'},
 zootampa:{w:1.99,h:.50,y:1.48,z:-2.591,title:'ZOOTAMPA',line:'GUEST REPORTING',bg:'#35513d',accent:'#e1c290',icon:'zoo'},
 itpos:{w:1.91,h:.40,y:1.18,z:-2.420,title:'IT & POS',line:'~90 TERMINALS',bg:'#263b4a',accent:'#92d1ce',icon:'pos'},
 resume:{w:1.46,h:.36,y:1.19,z:-1.751,title:'RÉSUMÉ',line:'POWER BI · SQL',bg:'#573d37',accent:'#f1c68c',icon:'resume'},
 contact:{w:1.42,h:.39,y:.94,z:-1.744,title:'GET IN TOUCH',line:'EMAIL · SOCIAL',bg:'#4a4538',accent:'#f2c99a',icon:'mail'}
};
const A_W=1024,A_H=512,S_W=512,S_H=170,PAD=5;
function icon(ctx,key,x,y,size,ink,accent){
 ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=5.8;
 const line=(x1,y1,x2,y2)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
 const rect=(x,y,w,h)=>ctx.strokeRect(x,y,w,h);
 const person=(x,y,k=1)=>{ctx.beginPath();ctx.arc(x,y,6*k,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x-10*k,y+19*k);ctx.quadraticCurveTo(x-9*k,y+8*k,x,y+8*k);ctx.quadraticCurveTo(x+9*k,y+8*k,x+10*k,y+19*k);ctx.closePath();ctx.fill();};
 if(key==='scout'){
   // Three candidates feed a shortlist: human silhouette + chart, not a generic gamepad.
   ctx.fillStyle=accent;person(15,18,.9);person(15,49,.9);person(15,80,.9);
   ctx.strokeStyle=accent;line(29,27,43,49);line(29,58,43,49);line(29,88,43,49);line(43,49,61,49);
   ctx.strokeStyle=ink;rect(63,22,32,55);ctx.fillStyle=ink;ctx.fillRect(68,61,6,10);ctx.fillRect(77,50,6,21);ctx.fillRect(86,37,6,34);
 }else if(key==='zoo'){
   // Leaf + guest + reporting checklist: guest engagement and reporting.
   ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(6,39);ctx.quadraticCurveTo(8,8,37,9);ctx.quadraticCurveTo(42,33,6,39);ctx.closePath();ctx.fill();ctx.strokeStyle=ink;line(8,46,30,17);
   ctx.fillStyle=ink;person(25,62,1);ctx.strokeStyle=accent;rect(50,10,42,76);ctx.fillStyle=accent;ctx.fillRect(62,5,20,12);
   ctx.strokeStyle=ink;for(let j=0;j<3;j++){let yy=31+j*17;line(58,yy,63,yy+4);line(63,yy+4,69,yy-4);line(75,yy,84,yy);}
 }else if(key==='pos'){
   // Terminals communicate with a central service rack.
   ctx.strokeStyle=ink;rect(4,10,39,27);line(24,37,24,47);line(14,47,33,47);rect(4,55,39,27);line(24,82,24,92);line(14,92,33,92);
   ctx.strokeStyle=accent;line(43,23,55,50);line(43,69,55,50);line(55,50,64,50);rect(65,15,30,72);
   ctx.fillStyle=ink;for(let j=0;j<4;j++)ctx.fillRect(70,25+j*14,20,4);
 }else if(key==='resume'){
   // Credential document with three data lines and a recognizable stamp/ribbon.
   ctx.strokeStyle=ink;rect(13,6,59,86);ctx.strokeStyle=accent;line(25,22,56,22);line(25,37,60,37);line(25,52,50,52);
   ctx.fillStyle=accent;ctx.beginPath();ctx.arc(72,67,20,0,Math.PI*2);ctx.fill();ctx.strokeStyle=ink;line(62,66,69,73);line(69,73,82,59);ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(59,82);ctx.lineTo(55,99);ctx.lineTo(70,91);ctx.lineTo(84,99);ctx.lineTo(83,81);ctx.fill();
 }else{
   // Envelope and offset parcel: direct correspondence.
   ctx.strokeStyle=ink;rect(5,16,90,64);line(6,18,50,51);line(94,18,50,51);line(6,78,36,54);line(94,78,64,54);
   ctx.fillStyle=accent;ctx.beginPath();ctx.arc(50,51,10,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function fit(ctx,text,maxW,size,style='700'){
 do{ctx.font=style+' '+size+'px system-ui, sans-serif';if(ctx.measureText(text).width<=maxW)break;size--;}while(size>28);
}
export function buildHomeInterpretation(dress,stations,transform){
 const c=document.createElement('canvas');c.width=A_W;c.height=A_H;const ctx=c.getContext('2d');
 // Shared single-draw artwork. Color around every tile is filled (no
 // transparent bleed or neighboring glyphs on edge mips); inset UVs.
 const geos=[];
 for(const [i,s] of stations.entries()){
  const p=INTERPRETATION[s.id];if(!p)continue;
  const X=i%2*S_W,Y=Math.floor(i/2)*S_H;
  ctx.fillStyle=p.bg;ctx.fillRect(X,Y,S_W,S_H);
  ctx.strokeStyle=p.accent;ctx.lineWidth=4;ctx.strokeRect(X+13,Y+13,S_W-26,S_H-26);
  const ink='#fff4d8';
  icon(ctx,p.icon,X+24,Y+34,104,ink,p.accent);
  ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X+148,Y+29);ctx.lineTo(X+148,Y+141);ctx.stroke();
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=ink;
  fit(ctx,p.title,330,54);ctx.fillText(p.title,X+166,Y+53);
  ctx.fillStyle=p.accent;fit(ctx,p.line,330,38,'650');ctx.fillText(p.line,X+166,Y+115);
  const tr=transform(s),g=new THREE.PlaneGeometry(p.w,p.h);
  // Face rearward, toward the route. Front face never receives a duplicate
  // graphic; UV is reversed only by the physical rotation like a normal sign.
  g.rotateY(Math.PI);g.translate(0,p.y,p.z);g.rotateY(tr.yaw);g.translate(...tr.pos);
  const u=g.attributes.uv;for(let j=0;j<u.count;j++){
   const x=u.getX(j),v=u.getY(j);u.setXY(j,(X+PAD+x*(S_W-2*PAD))/A_W,1-(Y+PAD+(1-v)*(S_H-2*PAD))/A_H);
  }geos.push(g);
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
 const m=new THREE.Mesh(mergeGeometries(geos),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.FrontSide}));
 m.name='AboutSliceDetailSafariInterpretation';m.userData.noCollide=true;m.castShadow=false;m.receiveShadow=false;dress.add(m);geos.forEach(g=>g.dispose());
}
// Quiet headland pocket accents, deliberately outside the five future pads.
// Neither a line of identical trees nor new task markers occupies reserve.
export function buildHeadlandPockets(B,D,flora,far=false,clear=null){
 for(let i=0;i<HOME_EDGE_POCKETS.length;i++){const [x,z]=HOME_EDGE_POCKETS[i],h=i===0?.87:.55+(i%2)*.12;if(clear&&clear(x,z,.30))continue;
  if(i===0){B.cyl(.045,.075,.52,'wood',x,.28,z,6);B.ico(.43,'leaves',x,.66,z,[.67,1.65,.70],0);if(!far)flora.ico(.33,'sage',x+.05,.85,z-.04,[.66,1.25,.69],0);}
  else{B.ico(.29,'stone',x-.10,.13,z,[1.10,.55,.76],0);B.ico(.22,'leaves',x+.12,.18,z+.04,[1.02,.81,.92],0);if(!far){for(let k=0;k<3;k++){const a=k*Math.PI*2/3;flora.ico(.11,k%2?'sage':'leaves',x+.18*Math.cos(a),.16,z+.18*Math.sin(a),[1,.8,1],0);flora.ico(.044,k%2?'tile':'warm',x+.19*Math.cos(a),.24,z+.19*Math.sin(a),[1,.8,1],0);}}}
 }
}
