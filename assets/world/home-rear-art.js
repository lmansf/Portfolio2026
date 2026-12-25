// Five real rear-facing façades. They are attached to their existing front
// landmarks and carry the same local coordinate system, not duplicate props.
// Near and map/far massing are authored from the same station envelope.
import { THREE } from './kit.js';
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
 // Quiet inlaid histogram, visible from the moving truck, not a screen UI.
 for(let j=0;j<7;j++){const hh=[.24,.39,.30,.51,.43,.59,.37][j],x=(j-3)*.193;D.box(.14,hh,.035,'sage',x,.74+hh/2,-2.63,0,0,0,tr);G.box(.11,.018,.014,'cyan',x,.74+hh,-2.65,0,0,0,tr);}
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
 // An embossed fern medallion faces the safari lane, distinctive from front crown.
 D.cyl(.20,.20,.045,'bronze',0,1.78,-2.56,10,Math.PI/2,0,0,tr);for(let j=0;j<5;j++)for(let s of [-1,1])D.ico(.078,'#a6c095',s*(.07+j*.016),1.68+j*.047,-2.60,[1.03,.40,.25],0,tr);D.box(.022,.28,.025,'ivory',0,1.77,-2.61,0,0,0,tr);
}
function systems(B,D,G,F,tr,far){
 // A rear systems gallery: basalt equipment cabinets, brass rails, and a
 // service canopy with bundled signal conduits. No fake text or UI panels.
 court(F,tr,'itpos',far);
 B.box(2.40,.16,1.62,'base',0,.16,-1.51,0,0,0,tr).box(2.31,.15,1.50,'charcoal',0,1.49,-1.51,0,0,0,tr).box(1.88,.11,1.25,'roof',.11,1.62,-1.51,0,0,0,tr);
 for(let s of [-1,1])B.box(.90,1.21,.46,'charcoal',s*.59,.81,-2.10,0,0,0,tr).box(.20,1.33,.21,'shade',s*1.07,.76,-1.07,0,0,0,tr);
 if(far)return;
 for(let s of [-1,1]){const x=s*.59;D.box(.86,1.06,.06,'bronze',x,.83,-2.29,0,0,0,tr).box(.76,.97,.039,'ink',x,.83,-2.33,0,0,0,tr);
  for(let k=0;k<6;k++){const y=.42+k*.15;D.box(.63,.10,.025,k%2?'shade':'charcoal',x,y,-2.358,0,0,0,tr);for(let j=0;j<4;j++)D.geom(new THREE.PlaneGeometry(.075,.016),'stone',x-.20+j*.102,y+.012,-2.376,0,Math.PI,0,[1,1,1],tr);G.box(.040,.025,.02,k%3?'cyan':'amber',x+.27,y,-2.38,0,0,0,tr);}
  D.box(.055,.90,.038,'gold',x+s*.37,.82,-2.39,0,0,0,tr);
  for(let k=0;k<3;k++)D.beam([x-.15+k*.14,1.36,-2.12],[x-.15+k*.14,1.59,-1.10],.038,k%2?'gold':'bronze',tr,true);
 }
 D.box(2.29,.038,.055,'gold',0,1.57,-2.26,0,0,0,tr);D.box(.30,.40,.09,'bronze',0,1.73,-2.14,0,0,0,tr);G.box(.20,.13,.02,'cyan',0,1.74,-2.20,0,0,0,tr);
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
 for(let s of [-1,1]){D.box(.17,.08,.22,'gold',s*.90,.26,-1.61,0,0,0,tr);D.box(.17,.07,.22,'gold',s*.90,1.36,-1.61,0,0,0,tr);for(let j=0;j<3;j++)D.box(.68,.053,.13,'warmwood',s*.39,.42+j*.27,-1.69,0,0,0,tr);}
 for(let s of [-1,1])for(let row=0;row<3;row++)for(let j=0;j<6;j++){const h=.13+.065*((j+row)%3);D.box(.072,h,.07,['#8e6858','#416d64','#cfbd9e','#a37049'][(j+row*2)%4],s*.39-.28+j*.106,.45+row*.27+h/2,-1.71,0,0,(j%4===0?.12:0),tr);}
 D.box(1.80,.035,.04,'gold',0,1.52,-1.68,0,0,0,tr);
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
 for(let s of [-1,1]){D.box(.09,.91,.05,'darkwood',s*.74,.69,-1.65,0,0,0,tr);D.box(.76,.07,.06,'darkwood',s*.38,1.16,-1.66,0,0,0,tr);D.box(.55,.34,.06,'darkwood',s*.39,.83,-1.69,0,0,0,tr);G.box(.43,.23,.035,'warm',s*.39,.83,-1.73,0,0,0,tr);D.box(.025,.26,.045,'bronze',s*.39,.83,-1.75,0,0,0,tr);D.box(.47,.028,.044,'bronze',s*.39,.83,-1.75,0,0,0,tr);}
 D.box(1.22,.08,.32,'warmwood',0,.51,-1.69,0,0,0,tr).box(1.13,.05,.31,'darkwood',0,.45,-1.69,0,0,0,tr);
 for(let j=0;j<3;j++){const x=(j-1)*.35;D.box(.28,.17,.25,j%2?'tile':'warmwood',x,.62,-1.70,0,(j-1)*.10,0,tr);D.box(.036,.18,.26,'ivory',x,.62,-1.70,0,(j-1)*.10,0,tr);}
 D.box(1.88,.037,.065,'bronze',0,1.34,-1.93,.08,0,0,tr);D.cyl(.16,.16,.037,'bronze',0,1.15,-1.70,9,Math.PI/2,0,0,tr);D.box(.20,.11,.024,'ivory',0,1.15,-1.73,0,0,0,tr);D.beam([-.095,1.20,-1.75],[0,1.13,-1.75],.017,'darkwood',tr).beam([.095,1.20,-1.75],[0,1.13,-1.75],.017,'darkwood',tr);
}
export function buildHomeRear(B,D,G,F,tr,id,far=false){({esports:esport,zootampa:zoo,itpos:systems,resume:archive,contact:post}[id])?.(B,D,G,F,tr,far);}
// Quiet headland pocket accents, deliberately outside the five future pads.
// Neither a line of identical trees nor new task markers occupies reserve.
export function buildHeadlandPockets(B,D,flora,far=false){
 for(let i=0;i<HOME_EDGE_POCKETS.length;i++){const [x,z]=HOME_EDGE_POCKETS[i],h=i===0?.87:.55+(i%2)*.12;
  if(i===0){B.cyl(.045,.075,.52,'wood',x,.28,z,6);B.ico(.43,'leaves',x,.66,z,[.67,1.65,.70],0);if(!far)flora.ico(.33,'sage',x+.05,.85,z-.04,[.66,1.25,.69],0);}
  else{B.ico(.29,'stone',x-.10,.13,z,[1.10,.55,.76],0);B.ico(.22,'leaves',x+.12,.18,z+.04,[1.02,.81,.92],0);if(!far){for(let k=0;k<3;k++){const a=k*Math.PI*2/3;flora.ico(.11,k%2?'sage':'leaves',x+.18*Math.cos(a),.16,z+.18*Math.sin(a),[1,.8,1],0);flora.ico(.044,k%2?'tile':'warm',x+.19*Math.cos(a),.24,z+.19*Math.sin(a),[1,.8,1],0);}}}
 }
}
