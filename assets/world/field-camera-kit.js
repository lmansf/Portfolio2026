// Original, deterministic miniature wildlife-camera engineering study.
// Briefs share a common chassis, power, electronics and sensor stack but
// require different optics and calibration targets. Not a live camera or AI.
export const FIELD_CAMERA=typeof location!=='undefined'?new URLSearchParams(location.search).get('crewCamera')==='on':typeof process!=='undefined'&&process.env.CREW_CAMERA==='on';
export const FIELD_BRIEFS=[['trail','Trail','wide trail camera'],['canopy','Canopy','canopy survey camera'],['macro','Macro','close-focus field camera']];
const colors={housing:'#78938e',edge:'#b7c4b7',rubber:'#34474a',brass:'#c99b55',copper:'#be8559',board:'#32756a',ink:'#223239',screen:'#77adbb',ivory:'#d9dfcc',steel:'#889da1'};
export function fieldCameraParts(kind,push,H){
 const {T,add,box,cyl,sphere,beam,chamfer}=H,C=colors,R=[Math.PI/2,0,0];
 const lens=(a,r,depth,c,x,y,z,n=16)=>cyl(a,r,r,depth,c,x,y,z,n,R);
 const ring=(a,r,w,c,x,y,z,n=18)=>add(a,new T.TorusGeometry(r,w,5,n),c,x,y,z);
 const screw=(a,x,y,z)=>{lens(a,.018,.011,C.steel,x,y,z,8);box(a,.024,.004,.006,C.ink,x,y,z+.009,[0,0,.68]);};
 push('Datum cradle',0,0,.030,-.055,a=>{
  chamfer(a,.66,.43,.055,'slate',0,.020,0);chamfer(a,.58,.35,.025,'brass',0,.062,0);box(a,.40,.028,.28,C.rubber,0,.081,.01);
  for(const x of [-.25,.25]){box(a,.055,.052,.34,C.steel,x,.081,0);for(const z of [-.125,.125])cyl(a,.020,.020,.01,C.brass,x,.112,z,7);}
  for(const x of [-.21,.21]){box(a,.032,.047,.067,'teal',x,.121,.11);box(a,.032,.047,.067,'teal',x,.121,-.11);}
 },'aligns');
 push('Riveted chassis',1,0,.12,-.045,a=>{
  box(a,.48,.065,.31,C.steel,0,.022,0);for(const x of [-.235,.235]){for(const z of [-.126,.126])box(a,.048,.43,.050,C.steel,x,.249,z);box(a,.048,.043,.30,C.steel,x,.093,0);box(a,.075,.045,.32,C.edge,x,.446,0);for(const z of [-.125,.125])box(a,.068,.52,.049,C.rubber,x,.25,z);}
  box(a,.41,.040,.050,C.edge,0,.465,-.128);box(a,.41,.043,.045,C.edge,0,.465,.128);
  for(const x of [-.19,.19])for(const y of [.068,.404])screw(a,x,y,.158);
 },'seats');
 push('Power cassette',0,0,.175,-.065,a=>{
  box(a,.38,.125,.14,C.rubber,0,.013,-.055);for(const x of [-.109,0,.109]){cyl(a,.039,.039,.110,'#aab7a4',x,.02,.021,12);cyl(a,.025,.025,.008,C.brass,x,.081,.021,10);box(a,.047,.031,.077,C.ink,x,-.043,.021);}
  box(a,.27,.012,.034,C.copper,0,.084,.024);for(const x of [-.15,.15])box(a,.029,.023,.08,C.brass,x,.084,-.019);
  box(a,.11,.075,.035,C.edge,.15,.014,.085);box(a,.057,.024,.009,C.ink,.15,.024,.108);
 },'keys');
 push('Circuit and flex PCB',1,0,.365,-.165,a=>{
  box(a,.394,.291,.021,C.board,0,.021,0);for(const x of [-.164,.164])for(const y of [-.101,.143])lens(a,.020,.019,C.brass,x,y,.013,9);
  box(a,.117,.094,.037,C.ink,0,.04,.027);box(a,.078,.055,.011,C.steel,0,.045,.05);
  for(const side of [-1,1])for(let i=0;i<5;i++)box(a,.048,.008,.008,C.copper,side*.074,.003+i*.019,.048);
  for(const [x,y,w] of [[-.127,.09,.055],[.13,.10,.063],[-.13,-.04,.044],[.12,-.055,.046]]){box(a,w,.040,.031,C.ink,x,y,.026);for(const p of [-1,1])box(a,.008,.037,.009,C.brass,x+p*w*.52,y,.044);}
  for(let i=0;i<5;i++){const x=-.158+i*.079;box(a,.009,.111,.005,C.copper,x,-.033,.015);box(a,.036,.008,.005,C.copper,x,-.087,.016);}
  box(a,.14,.027,.041,C.edge,.015,.165,.022);for(let i=0;i<6;i++)box(a,.008,.022,.006,C.copper,-.045+i*.018,.164,.045);
 },'wires');
 push('Sensor and flex ribbon',2,0,.371,-.025,a=>{
  box(a,.231,.221,.027,C.steel,0,0,0);box(a,.153,.143,.025,C.brass,0,0,.027);box(a,.124,.109,.016,C.ink,0,0,.047);
  box(a,.098,.085,.010,'#76b7ba',0,0,.058);for(const x of [-.079,.079])for(const y of [-.085,.085])screw(a,x,y,.025);
  for(let i=0;i<5;i++){const x=-.040+i*.020;beam(a,[x,-.115,-.021],[x,-.155,-.122],.008,C.copper);box(a,.014,.023,.013,C.brass,x,-.119,-.019);}
 },'gauges');
 push('Bayonet and rear optical group',1,0,.371,.044,a=>{
  ring(a,.124,.024,C.steel,0,0,0);ring(a,.101,.012,C.brass,0,0,.032);lens(a,.093,.025,C.ink,0,0,.036);
  sphere(a,.090,'#8cbfc6',0,0,.055,[1,1,.20],12);for(let j=0;j<3;j++){const t=j*2.094;box(a,.038,.014,.041,C.brass,Math.cos(t)*.118,Math.sin(t)*.118,.019,[0,0,t]);}
 },'locks');
 push(kind==='trail'?'Wide optical stack':kind==='canopy'?'Long-focus optical stack':'Macro optical stack',1,0,.371,.111,a=>{
  const r=kind==='trail'?.131:kind==='canopy'?.103:.123,L=kind==='canopy'?.17:kind==='trail'?.068:.075;
  lens(a,r,L,C.ink,0,0,L/2);ring(a,r,.017,C.steel,0,0,.016);ring(a,r*.98,.014,C.brass,0,0,L*.57);ring(a,r*.93,.018,C.steel,0,0,L);
  for(let j=0;j<(kind==='canopy'?12:10);j++){const t=j*2*Math.PI/(kind==='canopy'?12:10);box(a,.014,.035,L*.54,C.rubber,Math.cos(t)*r,Math.sin(t)*r,L*.53,[0,0,t]);}
  lens(a,r*.8,.022,'#234b59',0,0,L+.014);sphere(a,r*.73,C.screen,0,0,L+.031,[1,1,kind==='trail'?.35:.19],14);
  ring(a,r*.69,.008,'#b2dde2',0,0,L+.054);
 },'fits');
 push('Gasket and armor panels',1,0,.306,-.035,a=>{
  // Deliberate cutaway service windows on the sides retain a glimpse of
  // copper PCB/power. Four front members surround, never cover, the optics.
  for(const x of [-.256,.256]){
   for(const z of [-.176,.077])box(a,.034,.49,.046,C.housing,x,.072,z);box(a,.045,.060,.321,C.edge,x,.303,-.047);
   box(a,.045,.064,.320,C.rubber,x,-.152,-.045);
   for(const y of [-.04,.10])box(a,.041,.026,.20,C.rubber,x,y,-.052);
  }
  box(a,.49,.060,.31,C.housing,0,.298,-.046);box(a,.40,.023,.28,C.brass,0,.34,-.045);
  box(a,.49,.099,.043,C.housing,0,-.094,.154);box(a,.49,.057,.043,C.housing,0,.237,.154);
  for(const x of [-.206,.206]){box(a,.106,.320,.045,C.housing,x,.066,.154);box(a,.075,.244,.012,C.edge,x,.066,.183);}
  for(const x of [-.209,.209])for(const y of [-.098,.235])screw(a,x,y,.187);
  box(a,.29,.065,.016,C.ink,0,-.093,.183);for(const x of [-.091,.091])box(a,.035,.024,.010,C.brass,x,-.093,.197);
 },'seals');
 push(kind==='trail'?'IR bank and PIR trigger':kind==='canopy'?'Rain hood and angle bracket':'Close-focus emitter ring',2,0,.371,.14,a=>{
  if(kind==='trail'){
   // The trigger and six emitter capsules are carried on one U-shaped
   // physical mounting harness rather than seven mysteriously loose beads.
   for(const x of [-.196,.196])box(a,.050,.285,.028,C.rubber,x,-.041,.032);box(a,.442,.036,.028,C.rubber,0,-.140,.032);
   for(const x of [-.196,.196])for(const y of [-.052,.0,.052]){lens(a,.020,.014,C.ink,x,y,.048,8);lens(a,.012,.009,'#d1baa1',x,y,.059,8);}
   lens(a,.044,.018,C.rubber,0,-.178,.068,12);sphere(a,.032,C.ivory,0,-.178,.082,[1,.7,.32],10);
  }else if(kind==='canopy'){
   // Open hood: tapered annular lip, not a solid cover over the glass.
   ring(a,.126,.016,C.rubber,0,0,.20);ring(a,.130,.009,C.steel,0,0,.229);
   for(let j=0;j<6;j++){const t=j*Math.PI/5;box(a,.030,.028,.060,C.housing,Math.cos(t)*.123,Math.sin(t)*.123,.209,[0,0,t]);}
   for(const x of [-.294,.294]){beam(a,[Math.sign(x)*.119,.0,.209],[x,-.088,-.085],.030,C.brass);box(a,.050,.235,.055,C.brass,x,-.144,-.115);lens(a,.035,.029,C.steel,x,-.088,-.085,9);}
  }else{
   ring(a,.155,.034,C.rubber,0,0,.087);ring(a,.160,.010,C.steel,0,0,.111);
   for(let j=0;j<10;j++){const t=j*Math.PI*2/10;lens(a,.019,.017,C.ivory,Math.cos(t)*.157,Math.sin(t)*.157,.107,8);}
  }
 },'checks');
 push('Hinge, latch and field mount',0,0,.16,-.194,a=>{
  // Back plate leaves a real inspection slit at top, with articulated hinge
  // hardware and robust latch. External details tell how it goes together.
  box(a,.445,.32,.036,C.housing,0,.151,-.025);box(a,.324,.051,.010,C.edge,0,.347,-.048);box(a,.31,.061,.012,C.ink,0,.347,-.058);
  for(const x of [-.185,.185])for(const y of [.045,.259]){lens(a,.020,.012,C.brass,x,y,-.052,8);box(a,.027,.004,.009,C.rubber,x,y,-.060,[0,0,.50]);}
  for(const y of [.059,.222]){cyl(a,.030,.030,.075,C.steel,-.243,y,-.042,9);cyl(a,.014,.014,.089,C.brass,-.243,y,-.042,9);}
  box(a,.050,.099,.030,C.brass,.23,.151,-.041);box(a,.036,.041,.040,C.rubber,.23,.151,-.059);
  for(const x of [-.135,.135]){box(a,.076,.096,.068,C.rubber,x,-.017,-.02);lens(a,.021,.016,C.steel,x,-.017,-.064,8);}
  box(a,.29,.032,.027,C.steel,0,-.052,-.055);
 },'fastens');
}
// Actual miniature calibration target at deck edge. These are deterministic
// illustrative visual checks, not a claimed measurement or electronic sensor.
export function fieldTestTarget(kind,H){
 const {T,geos,box,cyl,beam,shape,merge}=H,a=geos();
 box(a,.22,.04,.14,'slate',0,.018,0);box(a,.028,.34,.028,'brass',0,.185,0);
 box(a,.21,.16,.024,'cream',0,.367,0);box(a,.18,.134,.013,'ink',0,.367,.018);
 if(kind==='trail'){
   for(const x of [-.049,.049]){box(a,.047,.018,.009,'gold',x,.343,.028,[0,0,x*6]);for(const v of [-.017,.017])box(a,.012,.019,.009,'gold',x+v,.376,.028,[0,0,-v*8]);}
 }else if(kind==='canopy'){
   beam(a,[-.068,.327,.028],[.067,.327,.028],.010,'wood',true);
   shape(a,[[-.047,0],[-.020,.027],[.018,.024],[.040,.06],[.055,.04],[.069,.04],[.047,.025],[.02,-.017],[-.02,-.016]],.008,'glass',[0,.348,.028],0);
 }else{
   for(let j=0;j<4;j++){const x=(j%2-.5)*.068,y=.341+Math.floor(j/2)*.053;box(a,.039-j*.005,.039-j*.005,.009,j%2?'cream':'glass',x,y,.028,[0,0,.4*j]);}
 }
 const g=new T.Group();g.name='RobotYardFieldTest'+kind;g.add(merge(a,'FieldTarget'+kind));g.position.set(.43,.004,.32);g.rotation.y=-.74;g.visible=false;
 // A single small illuminated edge status marker; steady when complete.
 const light=new T.Mesh(new T.BoxGeometry(.135,.014,.012),new T.MeshBasicMaterial({color:'#d3a15e',toneMapped:false}));light.position.set(0,.461,.025);light.name='RobotYardTestStatus';light.userData.noCollide=true;light.raycast=()=>{};g.add(light);
 return{g,light,description:kind==='trail'?'Wide target field':kind==='canopy'?'Long-focus bird target':'Close-focus pattern'};
}
