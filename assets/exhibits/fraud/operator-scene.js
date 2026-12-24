// Operator miniature. Static architecture based on the first Fraud Foundry review:
// batch once by material, then animate only the moving machinery and camera.
export async function makeOperatorScene(sceneEl,canvas,onResize,onLost){
  const [T,U]=await Promise.all([import('/assets/world/vendor/three.module.min.js'),import('/assets/world/vendor/jsm/BufferGeometryUtils.js')]);
  const renderer=new T.WebGLRenderer({canvas:canvas,alpha:true,antialias:true,powerPreference:'low-power'});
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
  box(.92,.16,.38,solid.black,x,.55,z+.49);box(.24,.19,.28,solid.trim,x+.74,.46,z+.50);for(let j=0;j<4;j++)box(.11,.035,.13,j===0?glow.warm:solid.deck,x-.29+j*.19,.655,z+.49);}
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
  {const [x,z]=nodes[4];box(1.23,.17,1.05,solid.black,x,.43,z);box(1.08,.56,.82,solid.copper,x,.755,z);box(.92,.43,.84,solid.body,x,.77,z);
  add(new T.CylinderGeometry(.29,.29,.045,24),solid.black,x,.82,z+.45,Math.PI/2);add(new T.TorusGeometry(.26,.035,8,24),solid.trim,x,.82,z+.49);
  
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
  // Touch-controlled brass lever. Its pivot is anchored to the actual rules machine.
  const lever=new T.Group();
  lever.position.set(nodes[1][0]+.74,.57,nodes[1][1]+.50);
  const rod=new T.Mesh(new T.CylinderGeometry(.055,.073,.57,10),solid.copper);rod.position.y=.285;lever.add(rod);
  const handle=new T.Mesh(new T.SphereGeometry(.13,14,10),solid.amber);handle.scale.set(1.15,.88,1.05);handle.position.y=.60;lever.add(handle);scene.add(lever);
  const leverPivot=new T.Mesh(new T.CylinderGeometry(.12,.12,.15,16),solid.black);leverPivot.rotation.z=Math.PI/2;leverPivot.position.copy(lever.position);scene.add(leverPivot);

  const core=new T.Mesh(new T.OctahedronGeometry(.33),solid.purple);core.position.set(nodes[3][0],1.07,nodes[3][1]);core.scale.y=1.23;scene.add(core);
  // Physical clock hands. The shaft projects from the front of the archive.
  const clockHands=new T.Group();clockHands.position.set(nodes[4][0],.82,nodes[4][1]+.515);
  const longHand=new T.Mesh(new T.BoxGeometry(.035,.19,.024),glow.warm);longHand.position.y=.082;clockHands.add(longHand);
  const shortHandGroup=new T.Group(),shortHand=new T.Mesh(new T.BoxGeometry(.035,.125,.022),solid.ivory);shortHand.position.y=.055;shortHandGroup.rotation.z=-.95;shortHandGroup.add(shortHand);clockHands.add(shortHandGroup);scene.add(clockHands);
  const cap=new T.Mesh(new T.SphereGeometry(.04,8,6),solid.trim);cap.position.copy(clockHands.position);cap.position.z+=.02;scene.add(cap);
  // The vault's lid opens only after winding the delayed label clock.
  const lid=new T.Group();lid.position.set(nodes[4][0],1.09,nodes[4][1]);const lidBase=new T.Mesh(new T.BoxGeometry(1.13,.11,.87),solid.ivory);lid.add(lidBase);
  const lidPlate=new T.Mesh(new T.BoxGeometry(.88,.06,.59),solid.trim);lidPlate.position.y=.08;lid.add(lidPlate);scene.add(lid);
  const gemMat=new T.MeshStandardMaterial({color:0xdec194,emissive:0x836128,emissiveIntensity:.6,roughness:.3,metalness:.35});
  const gem=new T.Mesh(new T.OctahedronGeometry(.24),gemMat);gem.visible=false;scene.add(gem);
  const ring=new T.Mesh(new T.TorusGeometry(.88,.029,6,40),new T.MeshBasicMaterial({color:0x9ce6cd}));ring.rotation.x=-Math.PI/2;scene.add(ring);
  // Final comparison lights are physical: the two machines light mint for a
  // correct fictional result and amber for a mismatch, only after reveal.
  const outcomeRings=[1,3].map(i=>{const m=new T.Mesh(new T.TorusGeometry(.91,.04,6,32),new T.MeshBasicMaterial({color:0x9ce6cd}));m.rotation.x=-Math.PI/2;const N=nodes[i];m.position.set(N[0],.39,N[1]);m.visible=false;scene.add(m);return m;});
  const scanMat=new T.MeshBasicMaterial({color:0x9ce6cd,transparent:true,opacity:.8,depthWrite:false});
  const scan=new T.Mesh(new T.TorusGeometry(.70,.024,6,24),scanMat);scan.rotation.x=-Math.PI/2;scan.visible=false;scene.add(scan);
  const token=new T.Group(),tokenMat=new T.MeshStandardMaterial({color:0xa8f2e6,metalness:.3,roughness:.3,emissive:0x307e70,emissiveIntensity:.7});
  const tile=new T.Mesh(new T.BoxGeometry(.43,.22,.50),tokenMat);token.add(tile);
  // A single merged packet stripe mesh rather than three separate calls.
  const stripeGeos=[];for(let i=0;i<3;i++){const g=new T.BoxGeometry(.28,.012,.035);g.translate(0,.116,-.13+i*.11);stripeGeos.push(g);}
  const stripeMat=new T.MeshBasicMaterial({color:0xe7fff8});const stripes=new T.Mesh(U.mergeGeometries(stripeGeos),stripeMat);stripeGeos.forEach(g=>g.dispose());token.add(stripes);
  const socket=new T.Mesh(new T.TorusGeometry(.31,.018,5,24),stripeMat);socket.rotation.x=-Math.PI/2;socket.position.y=-.14;token.add(socket);scene.add(token);
  const colors=[0x9ce6cd,0xe4bb83,0x9ce6cd,0xbdafea,0xdec194];
  let w=1,h=1,draws=0,peakCalls=0,peakTriangles=0,latest=null,cameraStamp='';
  const eye=new T.Vector3(8.3,10.6,11.4),targetV=new T.Vector3(),tmp=new T.Vector3(),projectV=new T.Vector3();
  function cameraFor(view){
    const stamp=`${w}:${h}:${view.x}:${view.y}:${view.z}:${view.zoom}`;if(stamp===cameraStamp)return;cameraStamp=stamp;
    const aspect=w/h,v=Math.max(3.48,4.9/aspect);
    camera.left=-v*aspect;camera.right=v*aspect;camera.top=v;camera.bottom=-v;camera.zoom=view.zoom;
    targetV.set(view.x,view.y,view.z);camera.position.copy(eye).add(targetV);camera.lookAt(targetV);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  function render(s){
    latest=s;cameraFor(s.view);
    const A=nodes[s.from],B=nodes[s.to];token.position.set(A[0]+(B[0]-A[0])*s.t,1.63+s.lift-s.reveal*.63,A[1]+(B[1]-A[1])*s.t);token.visible=s.reveal<.99;token.scale.setScalar(Math.max(.01,1-s.reveal));token.rotation.y=.28+Math.atan2(B[0]-A[0],B[1]-A[1])+s.lift*.4;
    tokenMat.color.set(s.to>=4?0xdec194:s.to>=3?0xbdafea:0xa8f2e6);tokenMat.emissive.set(s.to>=4?0x9d6b39:s.to>=3?0x5a4e93:0x307e70);
    lever.rotation.x=-.23+s.lever*1.38;
    core.rotation.y=Math.PI/4+s.charge*Math.PI*3.2;core.position.y=1.07+s.charge*.12;core.scale.set(1+s.charge*.12,1.23+s.charge*.16,1+s.charge*.12);
    clockHands.rotation.z=-s.clock*Math.PI*3.6;shortHandGroup.rotation.z=-.95+s.clock*.6*Math.PI;
    lid.position.set(nodes[4][0],1.09+s.reveal*.32,nodes[4][1]-.54*s.reveal);lid.rotation.x=-s.reveal*1.17;
    gem.visible=s.reveal>0;gem.position.set(nodes[4][0],1.16+s.reveal*.88,nodes[4][1]+s.reveal*.12);gem.scale.setScalar(Math.max(.01,s.reveal));gem.rotation.y=s.reveal*Math.PI*1.5;gemMat.color.set(s.truth?0xe3a66d:0x9ce6cd);gemMat.emissive.set(s.truth?0x925426:0x347b6c);
    if(s.active>=0){const N=nodes[s.active];ring.visible=true;ring.position.set(N[0],.355,N[1]);ring.material.color.set(colors[s.active]);}else ring.visible=false;
    outcomeRings.forEach((m,i)=>{m.visible=s.reveal>0;if(m.visible){m.scale.setScalar(.62+s.reveal*.38);m.material.color.set((i===0?s.rulesFlag:s.modelFlag)===s.truth?0x9ce6cd:0xffc078);}});
    scan.visible=s.scan>0&&s.scan<1;if(scan.visible){const N=nodes[s.scanStation];scan.position.set(N[0],.55+s.scan*.9,N[1]);scan.scale.setScalar(.85+s.scan*.32);scanMat.color.set(colors[s.scanStation]);scanMat.opacity=Math.sin(s.scan*Math.PI)*.85;}else if(s.reveal>0&&s.reveal<1){scan.visible=true;scan.position.set(nodes[4][0],1.2+s.reveal*.55,nodes[4][1]);scan.scale.setScalar(.72+s.reveal*.82);scanMat.color.set(s.truth?0xffc078:0x9ce6cd);scanMat.opacity=Math.sin(s.reveal*Math.PI)*.8;}
    renderer.render(scene,camera);draws++;peakCalls=Math.max(peakCalls,renderer.info.render.calls);peakTriangles=Math.max(peakTriangles,renderer.info.render.triangles);
  }
  function project(vec){projectV.copy(vec).project(camera);return {x:(projectV.x+1)*w/2,y:(1-projectV.y)*h/2};}
  function points(){
    const packet=project(token.position);const dock=nodes[latest.dock??1];const destination=project(tmp.set(dock[0],1.63,dock[1]));
    handle.getWorldPosition(tmp);const leverP=project(tmp);const coreP=project(core.position);const clockP=project(clockHands.position);
    return {packet,destination,lever:leverP,hold:coreP,clock:clockP,w,h};
  }
  function resize(){
    w=sceneEl.clientWidth||1;h=sceneEl.clientHeight||1;renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<=850?1.35:1.5));renderer.setSize(w,h,false);if(latest){render(latest);onResize();}
  }
  const ro=new ResizeObserver(resize);ro.observe(sceneEl);resize();
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();ro.disconnect();onLost();});
  return {render,points,stats:()=>({renderer:'WebGL',draws,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,peakCalls,peakTriangles,canvas:[canvas.width,canvas.height]})};
}
