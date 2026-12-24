// Fraud Foundry · Wren (OpenAI) · fictional, deterministic exhibit.
// UI state is independent of the optional 3D renderer. No network or inference calls.
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const samples = [
  {name:'A',id:'DEMO-001',rule:false,model:true,truth:true,title:'The rules missed it.',note:'The example passed the checkout rules, but the independent audit flagged it. A later simulated fraud label shows what the earlier rule missed.'},
  {name:'B',id:'DEMO-002',rule:false,model:false,truth:false,title:'A good order passed both.',note:'Both scorers left this simulated legitimate checkout unflagged. Catching fraud is only half the goal; good orders need to pass.'},
  {name:'C',id:'DEMO-003',rule:false,model:true,truth:false,title:'The model raised a false alarm.',note:'The checkout rule passed the order, and the independent model flagged it. The fictional outcome is legitimate: more sensitive detection can also flag good orders.'}
];
const stations = [
  {title:'Checkout arrives.',kicker:'01 / INTAKE',detail:'Python simulated webstore traffic in time order. Each checkout gets one transaction ID and its order features.',name:'Checkout',color:'#9ce6cd'},
  {title:'The rules judge the checkout.',kicker:'02 / RULE SCORER',detail:'Weighted rules produced a score, reason codes and a checkout decision. Scoring that exceeded 150 ms failed open so the checkout was not held up.',name:'Rules',color:'#e4bb83'},
  {title:'One order, one ledger.',kicker:'03 / SUPABASE',detail:'The transaction, decision, checkout response and simulated truth were stored together. The ID follows the same order through the pipeline.',name:'Ledger',color:'#9ce6cd'},
  {title:'A second detector audits it.',kicker:'04 / MODEL',detail:'The newer real-time model wrote its own fraud probability, flag and scoring time beside the rules, keyed by the same transaction ID. Airflow retrained it weekly.',name:'Model',color:'#bdafea'},
  {title:'The truth arrives later.',kicker:'05 / DELAYED LABEL',detail:'In the actual simulation, chargeback-like fraud labels became available 5–60 days later, for fraud that got through. Reveal the known fictional outcome to compare the two scorers.',name:'Label',color:'#dec194'}
];
const shortInfo=['Simulated intake','Weighted checkout rules','Same transaction ID','Independent real-time audit','Chargeback-like delay'];
const fallbackPoints=[[74,79],[170,79],[266,79],[266,159],[170,159]];
const btns = [...document.querySelectorAll('[data-sample]')], steps=[...$('progress-steps').children];
const run=$('run'),secondary=$('secondary'),reset=$('reset'),panel=$('verdict'),stationBox=$('stations'),sceneEl=$('scene');
const visited=new Set();
let sample=0,mode='idle',index=-1,elapsed=0,raf=0,last=0,inspected=-1,vis=null;
const LEG=1150,MOVE=680,END=4*LEG+MOVE;
const buttons=stations.map((s,i)=>{
  const b=document.createElement('button');b.type='button';b.className='station';b.dataset.station=i;b.title=s.name;b.setAttribute('aria-label',`Station ${i+1}: ${s.name}`);
  b.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span>`;
  b.addEventListener('click',()=>inspect(i));stationBox.append(b);return b;
});
function setButton(b,txt,arrow=false){b.replaceChildren(document.createTextNode(txt));if(arrow){const s=document.createElement('span');s.setAttribute('aria-hidden','true');s.textContent='→';b.append(s);}}
function describe(i){
  if(i<0){$('stage-kicker').textContent='READY / CHECKOUT';$('stage-title').textContent='Follow the order.';$('stage-description').textContent='Select an example and send it through the miniature. The original rules and newer model will score the same transaction.';return;}
  const s=stations[i],x=samples[sample];$('stage-kicker').textContent=s.kicker;$('stage-title').textContent=s.title;
  const add=i===0&&index>=0?` Now receiving ${x.id}.`:i===1&&index>=1?' This fictional example passes the rules.':i===3&&index>=3?` This fictional audit ${x.model?'flags':'does not flag'} the order.`:'';
  $('stage-description').textContent=s.detail+add;
}
function result(id,note,done,flag){
  const el=$(id);el.textContent=done?(flag?'FLAG':'PASS'):'—';el.className=done?(flag?'flag':'clear'):'pending';$(note).textContent=done?(id==='model-result'?'Illustrative audit result':'Illustrative rule result'):(id==='model-result'?'Independent audit':'At checkout');
}
function updateStage(i){
  if(i===index&&inspected<0)return;
  index=i;inspected=-1;
  const x=samples[sample];
  result('rules-result','rules-note',i>=1,x.rule);result('model-result','model-note',i>=3,x.model);
  $('scene-outcomes').hidden=i<1;document.querySelector('.scene-key').hidden=i>=1;
  $('scene-rules').textContent=i>=1?(x.rule?'FLAG':'PASS'):'—';$('scene-rules').className=i>=1&&x.rule?'flag':'';
  $('scene-model').textContent=i>=3?(x.model?'FLAG':'PASS'):'—';$('scene-model').className=i>=3&&x.model?'flag':'';
  steps.forEach((el,j)=>{el.classList.toggle('active',j===i);el.classList.toggle('done',j<i);});
  buttons.forEach((b,j)=>{b.setAttribute('aria-current',String(j===i));b.dataset.done=String(j<i);delete b.dataset.inspected});
  $('progress-fill').style.width=i<0?'0':`calc((100% - 20px) * ${i/4})`;
  $('scene-state').textContent=i<0?'Ready · tap a station to inspect':`0${i+1} · ${stations[i].name}`;
  describe(i);
  vis?.highlight(i,false);
}
function updateButtons(){
  secondary.hidden=true;reset.hidden=mode==='idle';run.disabled=false;
  if(mode==='idle')setButton(run,`Process order ${samples[sample].name}`,true);
  else if(mode==='playing'){setButton(run,'Pause');secondary.hidden=false;setButton(secondary,'Skip to audit');}
  else if(mode==='paused'){setButton(run,'Resume',true);secondary.hidden=false;setButton(secondary,'Skip to audit');}
  else if(mode==='step'){setButton(run,'Next station',true);secondary.hidden=false;setButton(secondary,'Skip to audit');}
  else if(mode==='await')setButton(run,'Reveal fictional outcome',true);
  else if(mode==='revealed')setButton(run,visited.size<samples.length?'Try next order':'Replay order',true);
}
function placeToken(a,b,t=1,bob=0,work=0){
  if(vis){vis.token(a,b,t,bob,work);return;}
  const x=fallbackPoints[a],y=fallbackPoints[b];$('fallback-token').setAttribute('cx',x[0]+(y[0]-x[0])*t);$('fallback-token').setAttribute('cy',x[1]+(y[1]-x[1])*t+29);
  $('fallback-token').setAttribute('fill',b>=4?'#dec194':b>=3?'#bdafea':'#a8f2e6');
}
function stopLoop(){cancelAnimationFrame(raf);raf=0;last=0;}
function clearOrder(){
  stopLoop();mode='idle';elapsed=0;index=-2;inspected=-1;panel.hidden=true;updateStage(-1);placeToken(0,0);updateButtons();
}
function settle(i){updateStage(i);placeToken(i,i);}
function finish(){stopLoop();elapsed=END;mode='await';settle(4);updateButtons();$('scene-state').textContent='Awaiting fictional label';}
function tick(now){
  if(mode!=='playing'){raf=0;return;}
  if(last)elapsed+=Math.min(70,now-last);
  last=now;
  if(elapsed>=END){finish();return;}
  const i=Math.min(4,Math.floor(elapsed/LEG)),phase=elapsed-i*LEG;
  if(i!==index||inspected>=0)updateStage(i);
  const t=i===0?1:Math.min(1,phase/MOVE),ease=t*t*(3-2*t);
  const work=i===0?Math.min(1,phase/LEG):Math.max(0,Math.min(1,(phase-MOVE)/(LEG-MOVE)));
  placeToken(Math.max(0,i-1),i,ease,Math.sin(t*Math.PI)*.12,work);
  raf=requestAnimationFrame(tick);
}
function start(){
  clearOrder();mode=reduced.matches?'step':'playing';settle(0);updateButtons();if(mode==='playing')raf=requestAnimationFrame(tick);
}
function pause(){if(mode!=='playing')return;stopLoop();mode='paused';updateButtons();}
function resume(){
  if(inspected>=0){const active=index;index=-2;updateStage(active);}
  if(reduced.matches){mode='step';settle(Math.max(0,index));updateButtons();return;}
  mode='playing';last=0;updateButtons();raf=requestAnimationFrame(tick);
}
function reveal(){
  if(mode!=='await')return;mode='revealed';const x=samples[sample];panel.hidden=false;
  visited.add(sample);btns[sample].dataset.visited='true';btns[sample].setAttribute('aria-label',`Order ${x.name}, outcome explored`);
  $('sample-legend').textContent=`Fictional orders · ${visited.size} of ${samples.length} explored`;
  $('verdict-label').textContent=x.truth?'FICTIONAL LABEL · FRAUD':'FICTIONAL LABEL · LEGITIMATE';$('verdict-title').textContent=x.title;$('verdict-note').textContent=x.note;
  $('scene-state').textContent=x.truth?'Fictional fraud · model caught it':x.model?'Fictional legitimate · false alarm':'Fictional legitimate · both passed';vis?.highlight(4,true);updateButtons();
}
function inspect(i){
  if(mode==='playing')pause();
  inspected=i;buttons.forEach((b,j)=>{b.dataset.inspected=String(j===i);});
  describe(i);$('scene-state').textContent=`${stations[i].name} · ${shortInfo[i]}`;
  // Do not move the order or expose scoring outcomes early when reading a station.
}
run.addEventListener('click',()=>{
  if(mode==='revealed'&&visited.size<samples.length){selectSample(samples.findIndex((_,i)=>!visited.has(i)));start();}
  else if(mode==='idle'||mode==='revealed')start();
  else if(mode==='playing')pause();
  else if(mode==='paused')resume();
  else if(mode==='step'){if(index>=3)finish();else settle(index+1);}
  else if(mode==='await')reveal();
});
secondary.addEventListener('click',finish);reset.addEventListener('click',clearOrder);
function selectSample(i){sample=i;btns.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));$('order-id').textContent=`ORDER · ${samples[i].name}`;clearOrder();}
btns.forEach((b,i)=>b.addEventListener('click',()=>selectSample(i)));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
reduced.addEventListener('change',()=>{if(reduced.matches&&mode==='playing'){pause();resume();}});
function fallbackLayout(){const w=sceneEl.clientWidth,h=sceneEl.clientHeight,k=Math.min(w/340,h/260),dx=(w-340*k)/2,dy=(h-260*k)/2;buttons.forEach((b,i)=>{b.style.left=Math.max(22,Math.min(w-22,dx+fallbackPoints[i][0]*k))+'px';b.style.top=Math.max(22,Math.min(h-22,dy+(fallbackPoints[i][1]-12)*k))+'px';});}
new ResizeObserver(()=>{if(!sceneEl.classList.contains('webgl'))fallbackLayout();}).observe(sceneEl);
fallbackLayout();clearOrder();

// Native miniature: build once, batch static geometry by material; draw only
// on state, resizing, or animation changes. CSS/HTML remains fully usable if
// the renderer fails, and the world page never imports this module.
async function makeScene(){
  const [T,U]=await Promise.all([import('/assets/world/vendor/three.module.min.js'),import('/assets/world/vendor/jsm/BufferGeometryUtils.js')]);
  const renderer=new T.WebGLRenderer({canvas:$('foundry-canvas'),alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.26;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,4,-4,.1,80);
  const hemi=new T.HemisphereLight(0xe0efff,0x34314d,2.25);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffe5b7,3.0);sun.position.set(-5,10,5);scene.add(sun);
  const rim=new T.DirectionalLight(0x9ebde9,1.8);rim.position.set(7,4,-6);scene.add(rim);
  const M=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const solid={body:M(0x344454,.3),base:M(0x1e2b3a,.3),deck:M(0x536578,.15),tile:M(0x394d5c,.1),trim:M(0x9b825a,.55,.42),ivory:M(0xc9cfbf,.22),black:M(0x17222d,.15),copper:M(0xa58662,.65,.4),cyan:M(0x79c8b9,.35,.34),purple:M(0xa197ce,.38,.34),amber:M(0xd7b67d,.35,.4),glass:M(0x638d9c,.3,.28)};
  const E=color=>new T.MeshBasicMaterial({color});
  const glow={cyan:E(0x92e3d4),warm:E(0xffd192),violet:E(0xc6b8ff),blue:E(0x7baac2),dark:E(0x1e293a),gray:E(0x576d77)};
  const batches=new Map(),matrix=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1),p=new T.Vector3(),eul=new T.Euler();
  function add(geo,mat,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    p.set(x,y,z);q.setFromEuler(eul.set(rx,ry,rz));scale.set(sx,sy,sz);matrix.compose(p,q,scale);
    let g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(matrix);if(g!==geo)geo.dispose();
    if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(g);
  }
  const box=(w,h,d,mat,x,y,z,ry=0)=>add(new T.BoxGeometry(w,h,d),mat,x,y,z,0,ry);
  const cyl=(r,h,mat,x,y,z,n=20,r2=r,ry=0)=>add(new T.CylinderGeometry(r,r2,h,n),mat,x,y,z,0,ry);
  const tor=(r,t,mat,x,y,z,n=28)=>add(new T.TorusGeometry(r,t,6,n),mat,x,y,z,-Math.PI/2);
  const oct=(r,mat,x,y,z,sx=1,sy=1,sz=1)=>add(new T.OctahedronGeometry(r),mat,x,y,z,0,Math.PI/4,0,sx,sy,sz);
  function line(a,b,w,h,mat,y=.15){const dx=b[0]-a[0],dz=b[1]-a[1];box(w,h,Math.hypot(dx,dz),mat,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.atan2(dx,dz))}
  function slab(w,d,h,y,mat,cut=.25){
    const s=new T.Shape(),a=w/2,b=d/2;
    [[-a+cut,-b],[a-cut,-b],[a,-b+cut],[a,b-cut],[a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut]].forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath();
    add(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),mat,0,y,0,-Math.PI/2);
  }
  // A slate industrial island, built as layered chamfered decks rather than a flat diagram.
  slab(7.5,5.5,.22,-.52,solid.black,.38);slab(7.2,5.2,.24,-.3,solid.body,.32);
  slab(7.35,5.35,.045,-.03,solid.trim,.36);slab(7.22,5.22,.095,.015,solid.deck,.33);
  for(let i=0;i<9;i++){const x=-3.25+i*.81;box(.022,.006,4.8,solid.tile,x,.114,0)}
  for(let i=0;i<7;i++)box(6.82,.006,.023,solid.tile,0,.115,-2.28+i*.76);
  for(const x of [-2.8,2.8])for(const z of [-2.05,2.05]){cyl(.13,.035,solid.trim,x,.137,z,12);cyl(.055,.04,solid.black,x,.165,z,8);}
  // Inset process tracks; brass sides, cool data ribbon, and sleepers.
  const nodes=[[-2.35,-1.35],[0,-1.35],[2.35,-1.35],[2.35,1.35],[0,1.35]];
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i];line(a,b,.36,.035,solid.black,.135);line(a,b,.19,.04,solid.glass,.15);line(a,b,.045,.014,i===3?glow.violet:i===4?glow.warm:glow.cyan,.18);
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
    for(let j=1;j<Math.floor(len/.26);j++){let k=j*.26/len;box(.405,.024,.035,solid.trim,a[0]+dx*k,.156,a[1]+dz*k,ang);}
  }
  const mats=[solid.cyan,solid.amber,solid.cyan,solid.purple,solid.amber];
  function mount(x,z,accent){
    box(1.62,.12,1.56,solid.black,x,.18,z);box(1.47,.095,1.40,solid.body,x,.285,z);
    for(const dx of [-.68,.68])for(const dz of [-.63,.63])cyl(.061,.035,solid.trim,x+dx,.355,z+dz,8);
    box(.65,.03,.055,accent,x,.35,z+.70);box(.055,.03,.65,accent,x-.74,.35,z);
  }
  nodes.forEach(([x,z],i)=>mount(x,z,mats[i]));
  // 1 · Arrival dock: a scanning gate over a ribbed delivery bed.
  {const [x,z]=nodes[0];box(1.0,.09,.95,solid.black,x,.38,z);for(let i=0;i<7;i++)box(.84,.035,.07,solid.glass,x,.445,z-.37+i*.12);
  for(const d of [-.49,.49]){box(.20,.76,.29,solid.ivory,x+d,.80,z-.14);box(.085,.53,.315,solid.body,x+d,.79,z-.14);box(.05,.29,.33,glow.cyan,x+d,1.0,z-.14);}
  box(1.21,.20,.34,solid.ivory,x,1.27,z-.14);box(1.10,.058,.36,solid.body,x,1.18,z-.14);box(.66,.045,.378,glow.cyan,x,1.22,z-.14);box(.67,.05,.31,solid.trim,x,1.40,z-.14);
  box(.27,.36,.35,solid.body,x-.54,.61,z+.50);box(.19,.12,.357,glow.blue,x-.54,.72,z+.50);}
  // 2 · Rule gate: three independent filter blades and a physical control panel.
  {const [x,z]=nodes[1];box(1.30,.14,1.12,solid.deck,x,.425,z);for(let i=-1;i<=1;i++){const X=x+i*.33;box(.205,.62,.75,solid.copper,X,.81,z-.05);box(.15,.52,.78,solid.black,X,.83,z-.05);box(.085,.30,.8,glow.warm,X,.88,z-.05);box(.23,.10,.85,solid.trim,X,1.17,z-.05);}
  for(const X of [x-.67,x+.67]){box(.14,.75,.21,solid.ivory,X,.78,z+.06);cyl(.085,.05,glow.warm,X,1.20,z+.06,10);}
  box(.92,.16,.38,solid.black,x,.55,z+.49);for(let j=0;j<4;j++)box(.11,.035,.13,j===0?glow.warm:solid.deck,x-.29+j*.19,.655,z+.49);}
  // 3 · Supabase ledger: stacked storage cylinders with luminous bands and four conduits.
  {const [x,z]=nodes[2];cyl(.59,.12,solid.trim,x,.405,z,24);
  for(let i=0;i<3;i++){const y=.55+i*.265;cyl(.51,.20,solid.body,x,y,z,24);cyl(.535,.034,solid.cyan,x,y+.10,z,24);tor(.485,.019,glow.cyan,x,y-.08,z,24);
    for(let j=0;j<6;j++){const a=j*Math.PI/3;box(.085,.07,.045,solid.ivory,x+Math.sin(a)*.511,y,z+Math.cos(a)*.511,a);}}
  cyl(.5,.085,solid.ivory,x,1.237,z,24,.48);cyl(.27,.048,solid.black,x,1.30,z,20);tor(.18,.02,glow.cyan,x,1.333,z,20);cyl(.06,.04,glow.cyan,x,1.338,z,12);
  for(const d of [-1,1]){box(.17,.55,.23,solid.black,x+d*.63,.65,z);for(let k=0;k<3;k++)box(.18,.04,.235,glow.cyan,x+d*.63,.54+k*.16,z);}}
  // 4 · Model audit: octagonal computational chamber, a faceted lavender core,
  // precision pillars and three separately logged output stripes.
  {const [x,z]=nodes[3];cyl(.69,.14,solid.black,x,.425,z,8,.72,Math.PI/8);cyl(.59,.10,solid.trim,x,.51,z,8);tor(.48,.023,glow.violet,x,.575,z,24);
  cyl(.42,.17,solid.purple,x,.66,z,8,.50);cyl(.31,.12,solid.black,x,.80,z,8);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;const X=x+Math.sin(a)*.51,Z=z+Math.cos(a)*.51;cyl(.073,.57,solid.ivory,X,.85,Z,8);cyl(.096,.09,solid.trim,X,.58,Z,8);cyl(.067,.06,glow.violet,X,1.16,Z,8);}
  tor(.51,.035,solid.purple,x,1.18,z,24);tor(.53,.014,glow.violet,x,1.225,z,24);box(.68,.07,.23,solid.black,x,.435,z+.62);for(let j=0;j<3;j++)box(.13,.02,.13,glow.violet,x-.22+j*.22,.48,z+.62);}
  // 5 · Delayed truth archive: a sealed brass time capsule and clock face.
  {const [x,z]=nodes[4];box(1.23,.17,1.05,solid.black,x,.43,z);box(1.08,.56,.82,solid.copper,x,.755,z);box(.92,.43,.84,solid.body,x,.77,z);box(1.13,.11,.87,solid.ivory,x,1.09,z);box(.88,.06,.59,solid.trim,x,1.17,z);
  add(new T.CylinderGeometry(.29,.29,.045,24),solid.black,x,.82,z+.45,Math.PI/2);add(new T.TorusGeometry(.26,.035,8,24),solid.trim,x,.82,z+.49);
  box(.037,.20,.021,glow.warm,x,.91,z+.51);add(new T.BoxGeometry(.033,.16,.022),glow.warm,x+.061,.80,z+.51,0,0,Math.PI/2.8);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;box(.032,.032,.02,solid.ivory,x+Math.sin(a)*.21,.82+Math.cos(a)*.21,z+.51);}
  for(const d of [-1,1]){box(.13,.49,.08,solid.trim,x+d*.48,.77,z+.43);}}
  // Service corner: a compact operator bench, cable grate and etched panel.
  // Its static details are batched with the same material palette.
  {const x=-2.30,z=1.30;box(1.12,.10,.87,solid.black,x,.19,z);
   for(const d of [-.46,.46])box(.09,.40,.66,solid.body,x+d,.43,z);
   box(1.12,.12,.76,solid.ivory,x,.67,z);box(.82,.27,.14,solid.black,x,.86,z-.23);
   box(.72,.20,.15,solid.glass,x,.86,z-.23);for(let j=0;j<5;j++)box(.09,.023,.16,j<3?glow.cyan:glow.gray,x-.27+j*.135,.81+j%3*.035,z-.23);
   box(.67,.034,.26,solid.body,x,.75,z+.14);for(let j=0;j<6;j++)for(let k=0;k<2;k++)box(.065,.025,.065,solid.ivory,x-.25+j*.10,.78,z+.09+k*.10);
   cyl(.15,.15,solid.trim,x+.34,.24,z+.48,12);cyl(.10,.16,solid.black,x+.34,.28,z+.48,12);
   for(let i=0;i<7;i++)box(.045,.025,.48,solid.trim,x-.34+i*.10,.14,z-.70);
  }
  // Fine structural details: guard rails and small exterior lanterns.
  for(const z of [-2.46,2.46]){for(const x of [-3,-2.1,-1.2,-.3,.6,1.5,2.4,3]){box(.055,.21,.055,solid.trim,x,.225,z);box(.115,.035,.115,solid.ivory,x,.35,z);}
    box(6.1,.038,.052,solid.trim,0,.31,z);}
  for(const [x,z] of [[-3.03,-2.14],[-3.03,2.14],[3.03,2.14],[3.03,-2.14]]){
    cyl(.105,.045,solid.trim,x,.15,z,12);cyl(.043,.45,solid.black,x,.40,z,10);box(.175,.18,.175,solid.ivory,x,.69,z);box(.129,.13,.19,glow.warm,x,.69,z);box(.20,.04,.20,solid.trim,x,.80,z);}
  for(const [material,geos] of batches){const merged=U.mergeGeometries(geos,false);if(merged){const m=new T.Mesh(merged,material);scene.add(m);}geos.forEach(g=>g.dispose());}
  // Dynamic focus ring, order carrier and delayed/revealed outcome signal.
  const ring=new T.Mesh(new T.TorusGeometry(.94,.032,6,44),new T.MeshBasicMaterial({color:0x9ce6cd}));ring.rotation.x=-Math.PI/2;ring.position.y=.38;scene.add(ring);
  // A single event-only scanning wave and rotating core convey physical work.
  // These do not trigger any idle animation or additional render loop.
  const scanMat=new T.MeshBasicMaterial({color:0x9ce6cd,transparent:true,opacity:.8,depthWrite:false});
  const scan=new T.Mesh(new T.TorusGeometry(.70,.024,6,24),scanMat);scan.rotation.x=-Math.PI/2;scan.visible=false;scene.add(scan);
  const core=new T.Mesh(new T.OctahedronGeometry(.31),solid.purple);core.position.set(nodes[3][0],1.07,nodes[3][1]);core.scale.y=1.23;core.rotation.y=Math.PI/4;scene.add(core);
  const token=new T.Group(),tokenMat=new T.MeshStandardMaterial({color:0xa8f2e6,metalness:.3,roughness:.3,emissive:0x307e70,emissiveIntensity:.6});
  const tile=new T.Mesh(new T.BoxGeometry(.43,.22,.50),tokenMat);token.add(tile);
  const stripeMat=new T.MeshBasicMaterial({color:0xe7fff8});for(let i=0;i<3;i++){const stripe=new T.Mesh(new T.BoxGeometry(.28,.008,.035),stripeMat);stripe.position.set(0,.116,-.13+i*.11);token.add(stripe);}
  const socket=new T.Mesh(new T.TorusGeometry(.31,.018,5,24),stripeMat);socket.rotation.x=-Math.PI/2;socket.position.y=-.14;token.add(socket);scene.add(token);
  let active=-1,truth=false,draws=0,peakCalls=0,peakTriangles=0;
  function draw(){renderer.render(scene,camera);draws++;peakCalls=Math.max(peakCalls,renderer.info.render.calls);peakTriangles=Math.max(peakTriangles,renderer.info.render.triangles);}
  function projectLabels(){
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const w=sceneEl.clientWidth,h=sceneEl.clientHeight;
    buttons.forEach((b,i)=>{const [x,z]=nodes[i];const v=new T.Vector3(x,2.14,z).project(camera);b.style.left=Math.max(22,Math.min(w-22,(v.x+1)*w/2))+'px';b.style.top=Math.max(22,Math.min(h-22,(1-v.y)*h/2))+'px';});
  }
  function resize(){
    const w=sceneEl.clientWidth,h=sceneEl.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(w,h,false);
    const aspect=w/h,v=Math.max(3.48,4.9/aspect);camera.left=-v*aspect;camera.right=v*aspect;camera.top=v;camera.bottom=-v;camera.position.set(8.3,10.6,11.4);camera.lookAt(0,.35,0);camera.updateProjectionMatrix();projectLabels();draw();
  }
  function highlight(i,rev=false){
    active=Math.max(0,i);truth=rev;const [x,z]=nodes[active];ring.position.set(x,.355,z);ring.material.color.set(rev?0xffd192:stations[active].color);ring.visible=i>=0;draw();
  }
  function move(a,b,t,bob,work=0){const A=nodes[a],B=nodes[b];token.position.set(A[0]+(B[0]-A[0])*t,1.63+bob,A[1]+(B[1]-A[1])*t);token.rotation.y=.28+Math.atan2(B[0]-A[0],B[1]-A[1]);tokenMat.color.set(b>=4?0xdec194:b>=3?0xbdafea:0xa8f2e6);tokenMat.emissive.set(b>=4?0x9d6b39:b>=3?0x5a4e93:0x307e70);
    scan.visible=work>0&&work<1&&b<4;if(scan.visible){scan.position.set(B[0],.55+work*.88,B[1]);scan.scale.setScalar(.84+.27*work);scanMat.color.set(stations[b].color);scanMat.opacity=Math.sin(work*Math.PI)*.82;}
    core.rotation.y=Math.PI/4+(b===3?work*Math.PI:0);draw();}
  sceneEl.classList.add('webgl');const ro=new ResizeObserver(resize);ro.observe(sceneEl);resize();highlight(index,false);
  $('foundry-canvas').addEventListener('webglcontextlost',event=>{event.preventDefault();ro.disconnect();sceneEl.classList.remove('webgl');fallbackLayout();vis=null;});
  return {highlight,token:move,stats:()=>({draws,peakCalls,peakTriangles,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,canvas:[renderer.domElement.width,renderer.domElement.height],renderer:'WebGL'})};
}
makeScene().then(v=>{vis=v;const i=Math.max(0,index);vis.highlight(index,mode==='revealed');placeToken(i,i);}).catch(()=>{sceneEl.classList.remove('webgl');fallbackLayout();});
if(new URLSearchParams(location.search).has('debug'))window.__foundry={get state(){return{sample,mode,index,inspected};},get stats(){return vis?.stats()||{renderer:'SVG'};}};
