// Signal Shipwright: the real miniature assembly hall, authored as a coherent
// building and machine. Its uneven monitor silhouette echoes coastal boat sheds:
// stone dry footing, sea-green copper shell, amber glazing, timber service core.
// All ground geometry fits the existing collision plate; front aperture stays open.
export function buildSignalShipwright({THREE,Batch,plinthShape,keeperCraftBlock,AI_SOLID_COLS}){
 const b=new Batch('AiFactoryFoundry');
 const C={stone:'#a99a80',stoneShadow:'#7c7465',coping:'#c2b59a',metal:'teal',mid:'#426f70',brass:'brass',ink:'ink',wood:'#7f6e5b',panel:'glass',pale:'ivory',clay:'terracotta'};
 const block=(w,h,d,c,x,y,z,bev=.022,kind='solid')=>b.geom(keeperCraftBlock(w,h,d,bev),c,x,y,z,[0,0,0],[1,1,1],kind);
 const extrude=(pts,depth,c,z,kind='solid',bevel=0)=>{
  const shape=new THREE.Shape();pts.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1,curveSegments:1});return b.geom(g,c,0,0,z,[0,0,0],[1,1,1],kind);
 };
 // Marked dry dock with inset warm work floor, bevels and plank loading edge.
 b.geom(plinthShape(2.24,1.48,.10,.19),C.stoneShadow,0,.05,0);
 b.geom(plinthShape(2.20,1.44,.12,.18),C.stone,0,.15,0);
 b.geom(plinthShape(2.10,1.34,.055,.16),C.coping,0,.235,0);
 b.geom(plinthShape(1.96,1.15,.030,.12),C.wood,0,.277,-.025);
 for(const x of [-.88,.88])b.b(.026,.015,1.12,C.brass,x,.30,-.025,'detail');
 for(const z of [-.57,.54])b.b(1.77,.015,.026,C.brass,0,.30,z,'detail');
 for(let k=0;k<3;k++)b.b(.85-k*.045,.038,.14,C.coping,-.05,.05+k*.063,.78-k*.10);
 // Formed stone side walls anchor the shell. Compact, not four unconnected
 // steel legs. Window cut-outs read via recessed amber and oak inset panels.
 for(const x of [-.95,.95]){
  block(.30,.65,1.13,C.stone,x,.61,-.08,.035);
  block(.34,.07,1.17,C.coping,x,.97,-.08);
  for(const z of [-.55,.43])block(.26,.64,.26,C.stoneShadow,x,1.29,z,.025);
  b.b(.23,.75,.10,C.wood,x,1.33,-.10);
  b.b(.12,.36,.31,C.panel,x,1.36,-.10,'detail');
  b.b(.13,.027,.31,C.brass,x,1.39,-.10,'detail');
 }
 // A continuous back service spine with three actual inset storage bays.
 // Its forward plane is not at visitor-side, so tools and stock stay visible.
 block(1.70,1.46,.17,C.wood,0,1.00,-.56,.025);
 for(const x of [-.55,.0,.55]){
   block(.45,.57,.08,C.ink,x,.92,-.46,.012);
   b.b(.45,.055,.16,C.wood,x,.65,-.405);
   b.b(.45,.055,.16,C.wood,x,1.22,-.405);
   for(const y of [.71,.84,1.0])b.b(.31,.075,.12,x===0?C.mid:C.stone,x,y,-.390,'detail');
 }
 // Exterior rear craft: framed timber service doors and copper ventilation
 // grille are visible from passing flank, not blank backs of a display prop.
 // Everything is fitted to the actual spine, inside the original rear limit.
 block(1.55,.09,.045,C.coping,0,.37,-.657,.010);
 for(const x of [-.48,.48]){
   block(.70,.90,.040,C.stoneShadow,x,.91,-.665,.016);
   block(.61,.79,.026,C.wood,x,.91,-.694,.009);
   for(const xx of [x-.18,x,x+.18])b.b(.022,.70,.020,C.ink,xx,.91,-.711,'detail');
   for(const y of [.57,1.26])b.b(.63,.055,.024,C.brass,x,y,-.712,'detail');
   b.b(.045,.17,.039,C.brass,x+Math.sign(x)*-.20,.91,-.721,'detail');
 }
 for(const x of [-.70,0,.70])b.b(.065,1.35,.045,C.coping,x,.985,-.667);
 // Fitted side pilaster base and ashlar joint rhythm, three real horizontal
 // courses terminating at the corner rather than repeated texture stamps.
 for(const side of [-1,1]){
  for(const y of [.51,.73,.93])b.b(.025,.025,1.08,C.stoneShadow,side*1.105,y,-.08,'detail');
  for(const [z,y]of [[-.29,.62],[.14,.84]])b.b(.026,.19,.021,C.stoneShadow,side*1.104,y,z,'detail');
 }
 // Asymmetric actual barrel-monitor roof, extruded solid from its authored
 // curved polygon. Roof shell is one volume with real thickness and eaves.
 // Back is roofed; front remains an uninterrupted view into the machine.
 const crown=[[-1.10,1.83],[-1.06,2.04],[-.89,2.23],[-.64,2.40],[-.29,2.49],[.08,2.47],[.43,2.34],[.76,2.14],[1.10,1.93]];
 const inner=crown.map(([x,y])=>[x*.975,y-.095]).reverse();
 extrude([...crown,...inner],.99,C.mid,-.70,'solid',.012);
 // Each roof panel uses physical backing; continuous seams only, not a layer
 // of boxes floating above the roof. Copper ribs gracefully wrap the crown.
 for(const z of [-.69,-.21,.28]){
  for(let i=1;i<crown.length;i++){
   const [x0,y0]=crown[i-1],[x1,y1]=crown[i];
   b.beam([x0,y0+.015,z],[x1,y1+.015,z],.026,C.brass,'detail');
  }
 }
 for(let i=1;i<crown.length-1;i++){
   const [x,y]=crown[i];b.beam([x,y+.010,-.70],[x,y+.010,.28],.023,C.ink,'detail');
 }
 // Rear clerestory uses deliberate exterior pitched panes and a copper
 // center vent, fitted flush to the back cap and cast as one structural trim.
 const rearTrim=[[-.79,1.72],[-.73,1.94],[-.48,2.16],[-.22,2.22],[.05,2.20],[.34,2.07],[.61,1.91],[.71,1.72]];
 extrude(rearTrim,.045,C.wood,-.707,'solid');
 for(const [x,y]of [[-.57,1.90],[-.33,2.00],[-.08,2.025],[.17,1.98],[.41,1.88]]){
  block(.17,.18,.028,C.panel,x,y,-.720,.010,'detail');
  b.b(.14,.055,.020,'warm',x,y,-.736,'light');
 }
 // The forward visible rim has an authentic arch aperture. Stone spring
 // blocks and metallic rib are connected to the wall; bay remains open.
 const outer=[[-1.08,.87],[-1.08,1.83],...crown.slice(1,-1),[1.08,1.90],[1.08,.87]];
 const doorway=[[-.80,.87],[-.80,1.66],[-.71,1.88],[-.50,2.06],[-.24,2.18],[.09,2.18],[.38,2.08],[.63,1.94],[.80,1.72],[.80,.87]].reverse();
 extrude([...outer,...doorway],.105,C.wood,.27,'solid',.012);
 // Soft copper inner lip outlines the opening in front without a fence.
 for(let i=1;i<doorway.length;i++){
   const [x0,y0]=doorway[i-1],[x1,y1]=doorway[i];
   b.beam([x0,y0,.390],[x1,y1,.390],.040,C.brass);
 }
 // The high rear clerestory is carved into the actual spine; individual
 // panes sit behind a slender mullion, not as floating glow particles.
 extrude([[-.91,1.76],[-.83,2.02],[-.57,2.24],[-.25,2.31],[.04,2.29],[.39,2.16],[.73,1.94],[.84,1.76]],.11,C.ink,-.58);
 for(let i=0;i<5;i++){const x=-.61+i*.25,y=2.01+(.12-Math.abs(x+.12)*.12);block(.19,.19,.03,'glass',x,y,-.455,.009,'detail');b.b(.14,.07,.031,'warm',x,y,-.431,'light');}
 // Actual miniature production machine. Low curved housing and visible
 // brass-driven overhead carriage guide the ceramic assembly on rollers.
 block(1.65,.20,.60,C.ink,0,.42,.09,.045);
 block(1.62,.11,.56,C.mid,0,.57,.09,.025);
 for(const x of [-.71,-.48,-.24,0,.24,.48,.71])b.cy(.048,.048,.45,C.brass,x,.657,.10,8,'detail',[Math.PI/2,0,0]);
 for(const x of [-.67,.67]){
   block(.22,.92,.25,C.mid,x,1.09,-.20,.03);
   block(.27,.10,.31,C.brass,x,1.60,-.20,.021);
 }
 block(1.59,.15,.31,C.mid,0,1.72,-.2,.025);
 b.b(1.52,.042,.14,C.brass,0,1.81,-.20);
 b.b(1.56,.032,.065,C.ink,0,1.625,-.11);
 // Tool carriage, bevelled rounded motor, hoist shaft and distinctive clamp.
 block(.43,.22,.40,C.mid,.05,1.58,-.03,.036);
 b.cy(.125,.14,.23,C.brass,.05,1.39,.035,12);
 b.cy(.055,.055,.22,C.ink,.05,1.18,.035,10);
 for(const x of [-.09,.19]){
   b.beam([x,1.19,.035],[x+Math.sign(x-.05)*.045,1.025,.035],.07,C.brass);
   b.beam([x+Math.sign(x-.05)*.045,1.025,.035],[x,.94,.035],.058,C.mid);
 }
 // Bright object is the visual focus: unfinished sheet > grounded ceramic
 // body > tested ceramic unit, all in physical contact with the machine.
 block(.32,.045,.34,C.pale,-.56,.72,.10,.012);
 block(.24,.052,.26,C.coping,-.56,.765,.10,.013);
 block(.37,.15,.32,C.pale,.05,.78,.10,.04);
 b.sp(.14,'teal',.05,.855,.10,[1.10,.45,.95],'solid',10);
 b.b(.17,.025,.025,'aqua',.05,.86,.25,'light');
 block(.34,.14,.32,C.mid,.60,.775,.10,.04);
 b.sp(.13,C.pale,.60,.86,.10,[1,.42,.87],'detail',10);
 // Amber status strip mounted to bed frame, rail from material tray to intake.
 b.b(1.14,.038,.036,'warm',0,.55,.392,'light');
 for(const x of [-.72,.72]){
   block(.19,.22,.17,C.ink,x,.43,.43,.02);
   b.cy(.048,.048,.037,'warm',x,.48,.535,8,'light',[Math.PI/2,0,0]);
 }
 // Sloped operator panel at the far service corner. Distinct tactile controls.
 block(.27,.47,.27,C.wood,.76,.50,-.11,.02);
 b.b(.37,.11,.34,C.ink,.76,.79,-.10,'solid',[-.15,0,0]);
 b.b(.24,.022,.16,'glass',.76,.852,-.10,'detail',[-.15,0,0]);
 for(const x of [.69,.77,.85])b.cy(.019,.022,.026,C.brass,x,.86,.03,6,'detail');
 return b.finish(AI_SOLID_COLS.factory);
}
