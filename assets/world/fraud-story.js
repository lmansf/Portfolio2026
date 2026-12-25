// A quiet fictional case told in the physical tower, without a modal or a
// learning checklist. Same native camera, movement and actual case file.
// Geometry is resident only as a tiny island detail; no images or new audio.
import { THREE } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

const DURATION=28;
const SECTIONS=[
 {at:0,caption:'An order arrives.'},
 {at:6,caption:'The checkout rules let it through.'},
 {at:13,caption:'An independent audit flags the same order.'},
 {at:20,caption:'The outcome is still unknown. Time passes.'},
 {at:25,caption:'Later, the fictional label confirms fraud.'}
];
const C={slate:'#647381',dark:'#475461',brass:'#d2aa6d',copper:'#aa916f',glass:'#88bcb9',ivory:'#d4d4c4',mint:'#a4e6d0',amber:'#e6b16f',warm:'#f8d49b'};
const K=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n)),smooth=t=>{t=K(t);return t*t*(3-2*t);};
export function createFraudStory({isle,wrap,reduce,onCase,onStart,onBeat}){
  const root=new THREE.Group();root.name='DataSliceDetailFraudNarrative';root.position.set(1.23,0,-.99);root.rotation.y=.20;root.scale.setScalar(1.34);root.userData.noCollide=true;isle.add(root);
  // A fitted, vertically stepped instrument beside the original graph. Brass
  // ribs and a dark cutaway back plate make a tangible miniature transport,
  // not a projected screen or another building in the walking lane.
  const parts=[];
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.12});paintLit(material,.28);
  function add(geo,color,pos=[0,0,0],rot=[0,0,0],scale=[1,1,1]){
    let g=geo.index?geo.toNonIndexed():geo;if(g!==geo)geo.dispose();g.scale(...scale);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(...pos);
    for(const name of Object.keys(g.attributes))if(name!=='position'&&name!=='normal')g.deleteAttribute(name);
    const col=new THREE.Color(C[color]||color),count=g.attributes.position.count,colors=new Float32Array(count*3);
    for(let i=0;i<count;i++){const y=g.attributes.normal?.getY(i)||0,shade=.90+.12*Math.max(0,y)-.12*Math.max(0,-y);colors[i*3]=col.r*shade;colors[i*3+1]=col.g*shade;colors[i*3+2]=col.b*shade;}
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));parts.push(g);
  }
  const box=(w,h,d,c,x,y,z,rz=0)=>add(new THREE.BoxGeometry(w,h,d),c,[x,y,z],[0,0,rz]);
  const tube=(r,h,c,x,y,z,n=8,rx=0)=>add(new THREE.CylinderGeometry(r,r,h,n),c,[x,y,z],[rx,0,0]);
  const hoop=(r,s,c,x,y,z,n=16)=>add(new THREE.TorusGeometry(r,s,4,n),c,[x,y,z]);
  function beam(a,b,w,c){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),g=new THREE.BoxGeometry(w,d.length(),w);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));add(g,c,A.lerp(B,.5).toArray());}
  box(.91,.12,.37,'slate',0,.08,.025);box(.85,.036,.34,'brass',0,.155,.03);
  // The sloped shoulder supports three progressively lighter chambers.
  box(.16,1.60,.12,'slate',0,.96,-.09);
  box(.61,.33,.11,'slate',-.08,.38,-.07);
  box(.44,.32,.11,'slate',.14,.76,-.07);
  box(.40,.31,.12,'dark',-.10,1.17,-.08);
  box(.41,.38,.10,'slate',0,1.69,-.08);
  // Visible fitted brackets attach to the HQ shoulder instead of making
  // the apparatus look like a floating isolated placard.
  beam([-.34,.39,-.04],[-.42,.39,-.35],.10,'slate');
  beam([-.31,1.25,-.07],[-.40,1.25,-.34],.083,'brass');
  for(const side of [-1,1]){
    const x=side*.42;
    beam([x,.18,-.03],[side*.39,.87,-.06],.054,'brass');
    beam([side*.39,.87,-.06],[side*.33,1.45,-.07],.052,'copper');
    beam([side*.33,1.45,-.07],[side*.29,1.84,-.07],.047,'brass');
    box(.11,.11,.18,'brass',x,.20,.07);
    for(const y of [.40,.96,1.48])box(.09,.052,.16,'brass',side*(y>1.2?.31:.37),y,.016);
  }
  // Continuous S-rail, offset pair of structural side rails and narrow glass
  // channel. Arc-length movement follows precisely this geometry.
  const nodes=[[-.28,.27,.16],[-.28,.51,.16],[-.24,.64,.16],[.23,.64,.16],[.29,.75,.16],[.29,.96,.16],[.23,1.07,.16],[-.20,1.15,.16],[-.25,1.29,.16],[-.25,1.45,.16],[0,1.67,.16],[0,1.80,.16]];
  const curve=new THREE.CatmullRomCurve3(nodes.map(p=>new THREE.Vector3(...p)),false,'centripetal');curve.arcLengthDivisions=80;curve.updateArcLengths();
  for(const z of [.11,.21]){
    const rail=nodes.map(p=>new THREE.Vector3(p[0],p[1],z));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail,false,'centripetal'),34,.022,5,false),'brass');
  }
  add(new THREE.TubeGeometry(curve,34,.018,5,false),'glass');
  // Intake slot, contrasting open rule gate, circular independent audit
  // aperture, and a narrower archive with an opening pair of metal leaves.
  box(.32,.16,.18,'dark',-.28,.28,.15);box(.29,.043,.22,'brass',-.28,.40,.15);
  for(const dx of [-.17,.17])box(.048,.23,.20,'ivory',.16+dx,.63,.15);
  box(.38,.061,.20,'brass',.16,.77,.15);box(.32,.04,.20,'copper',.16,.52,.15);
  hoop(.155,.032,'copper',-.10,1.14,.18);hoop(.11,.016,'brass',-.10,1.14,.21);
  for(const x of [-.22,.22]){box(.058,.34,.18,'brass',x,1.71,.14);tube(.045,.08,'copper',x,1.89,.14,8);}
  box(.49,.07,.20,'ivory',0,1.91,.13);box(.44,.045,.24,'brass',0,1.48,.13);
  // Three stage indicator light housings stay unlabelled and quiet.
  for(const [x,y] of [[-.11,.36],[.33,.76],[.13,1.31]]){tube(.060,.043,'dark',x,y,.14,8,Math.PI/2);hoop(.054,.012,'brass',x,y,.18,10);}
  const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose());const frame=new THREE.Mesh(geo,material);frame.name='FraudCaseRail';frame.castShadow=false;frame.userData.noCollide=true;frame.raycast=()=>{};root.add(frame);
  // A single quiet inlaid conductor, not a screen-space effect or light.
  // The moving beads travel on this exact path and tell the eye where to look.
  const conductorCurve=new THREE.CatmullRomCurve3(nodes.map(p=>new THREE.Vector3(p[0],p[1],.235)),false,'centripetal');
  const conductor=new THREE.Mesh(new THREE.TubeGeometry(conductorCurve,38,.010,5,false),new THREE.MeshBasicMaterial({color:'#8db8ad',toneMapped:false}));conductor.name='FraudCaseConductor';conductor.raycast=()=>{};root.add(conductor);
  // Large physical signal apertures, not particles: each measuring gate has
  // a distinct shape and luminous response.
  const apertureMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  const aperture=new THREE.InstancedMesh(new THREE.TorusGeometry(1,.046,4,24),apertureMat,3);aperture.name="FraudSignalApertures";aperture.raycast=()=>{};root.add(aperture);
  const lightMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  const lamps=new THREE.InstancedMesh(new THREE.SphereGeometry(.044,8,6),lightMat,3);lamps.name='FraudCaseIndicators';lamps.raycast=()=>{};root.add(lamps);
  const mat=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),scale=new THREE.Vector3(1,1,1);
  [[-.11,.36],[.33,.76],[.13,1.31]].forEach(([x,y],i)=>{mat.compose(v.set(x,y,.20),q,scale);lamps.setMatrixAt(i,mat);});lamps.instanceMatrix.needsUpdate=true;
  const packetGroup=new THREE.Group();packetGroup.name='FraudCaseParcel';root.add(packetGroup);
  const parcelMat=new THREE.MeshStandardMaterial({color:C.mint,emissive:C.mint,emissiveIntensity:.22,roughness:.46,metalness:.22});
  const parcel=new THREE.Mesh(new THREE.BoxGeometry(.205,.145,.145),parcelMat);parcel.raycast=()=>{};packetGroup.add(parcel);
  const seam=new THREE.Mesh(new THREE.BoxGeometry(.145,.018,.014),new THREE.MeshBasicMaterial({color:'#f5ebc9',toneMapped:false}));seam.position.z=.080;seam.rotation.z=-.45;seam.raycast=()=>{};packetGroup.add(seam);
  // A few moving beads make the route readable at a phone's normal distance,
  // with no real-time lighting, bloom changes or particle allocation.
  const beads=new THREE.InstancedMesh(new THREE.SphereGeometry(.030,7,5),lightMat,3);beads.raycast=()=>{};beads.name='FraudCaseTravelLight';root.add(beads);
  const shutter=new THREE.InstancedMesh(new THREE.BoxGeometry(.15,.30,.037),new THREE.MeshStandardMaterial({color:C.copper,roughness:.68,metalness:.37}),2);shutter.raycast=()=>{};root.add(shutter);
  const revealMat=new THREE.MeshStandardMaterial({color:C.warm,emissive:C.amber,emissiveIntensity:.46,roughness:.42,metalness:.25});
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.192),revealMat);gem.visible=false;gem.raycast=()=>{};gem.name='FraudCaseTruth';root.add(gem);
  const caption=document.createElement('div');caption.className='tw-fraud-story';caption.hidden=true;
  caption.innerHTML='<div class="tw-fraud-line"><span>ORDER 017 · FICTIONAL CASE</span><p aria-live="polite"></p></div><div class="tw-fraud-actions"><button type="button" data-story-replay hidden>Replay</button><button type="button" data-story-case>Case file ↗</button></div>';
  wrap.append(caption);const line=caption.querySelector('p'),replay=caption.querySelector('[data-story-replay]'),caseBtn=caption.querySelector('[data-story-case]');
  caseBtn.onclick=()=>onCase?.();
  let time=0,started=false,finished=false,beat=-1,lastLamp=-1,show=false;
  const cc=new THREE.Color(),temp=new THREE.Vector3(),scl=new THREE.Vector3(),tangent=new THREE.Vector3();
  // Exact staged speed: travel between chambers, spend the story's pauses
  // at the measuring gates. No pause/next instruction is required.
  const track=[[0,0],[2,.12],[5.5,.30],[8,.30],[12.5,.55],[16,.55],[20.5,.78],[23.4,.93],[25,1],[28,1]];
  function routeU(t){for(let i=1;i<track.length;i++){if(t<=track[i][0]){const a=track[i-1],b=track[i],k=smooth((t-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*k;}}return 1;}
  function paint(t,staticView=false){
    const u=routeU(t),revealed=smooth((t-24.6)/1.4),c=t>=13?C.amber:C.mint;
    curve.getPointAt(u,packetGroup.position);packetGroup.position.z=.285;curve.getTangentAt(u,tangent);packetGroup.rotation.z=Math.atan2(tangent.y,tangent.x)*.65;
    parcelMat.color.set(c);parcelMat.emissive.set(c);parcelMat.emissiveIntensity=.18+(t>=12.5&&t<15?.22*Math.sin((t-12.5)/2.5*Math.PI):0);
    packetGroup.visible=revealed<.96;packetGroup.scale.setScalar((1-revealed*.36)*1.22);
    conductor.material.color.set(t>=13?'#dfb375':t>=6?'#a9e5d2':'#72958e');
    // Checkout is an open mint arch, independent audit is an amber circular
    // aperture, and the opened vault at top is gold. Each illuminates only
    // when its story beat is reached, with one brief, restrained pulse.
    const apertures=[{x:.16,y:.66,sx:.20,sy:.145,t0:6,c:C.mint},{x:-.10,y:1.14,sx:.185,sy:.185,t0:13,c:C.amber},{x:0,y:1.76,sx:.225,sy:.225,t0:25,c:C.warm}];
    for(let i=0;i<apertures.length;i++){const a=apertures[i],lit=t>=a.t0,pulse=staticView?0:Math.max(0,1-(t-a.t0)/1.2)*Math.sin(Math.max(0,t-a.t0)*Math.PI*2);
      scl.set(lit?a.sx*(1+pulse*.12):.001,lit?a.sy*(1+pulse*.12):.001,lit?.175:.001);mat.compose(temp.set(a.x,a.y,.295),q.identity(),scl);aperture.setMatrixAt(i,mat);aperture.setColorAt(i,cc.set(a.c));}
    aperture.instanceMatrix.needsUpdate=true;aperture.instanceColor.needsUpdate=true;
    const travelling=!staticView&&started&&t<DURATION&&revealed<.9&&Math.abs(routeU(t+.12)-u)>.001;
    beads.visible=travelling;
    if(travelling){for(let i=0;i<3;i++){curve.getPointAt(K(u-.021*(i+1)),temp);temp.z=.265;scl.setScalar(1-i*.18);mat.compose(temp,q.identity(),scl);beads.setMatrixAt(i,mat);beads.setColorAt(i,cc.set(c).multiplyScalar(1-i*.20));}beads.instanceMatrix.needsUpdate=true;beads.instanceColor.needsUpdate=true;}
    // The last archive deliberately opens as the parcel becomes truth.
    for(let i=0;i<2;i++){const sign=i===0?-1:1;q.setFromAxisAngle(v.set(0,1,0),sign*revealed*1.30);
      mat.compose(temp.set(sign*.074*(1+revealed*.8),1.70,.23+revealed*.05),q,scl.setScalar(1));shutter.setMatrixAt(i,mat);}shutter.instanceMatrix.needsUpdate=true;
    gem.visible=revealed>.02;gem.scale.setScalar(Math.max(.01,revealed));gem.position.set(0,1.70+revealed*.16,.27);gem.rotation.y=revealed*1.65+(finished?0:t*.30);
    const stage=t>=25?3:t>=13?2:t>=6?1:0;
    if(stage!==lastLamp){lastLamp=stage;[stage>=1?C.mint:'#59716f',stage>=2?C.amber:'#526371',stage>=3?C.warm:'#5a5147'].forEach((col,i)=>lamps.setColorAt(i,cc.set(col)));lamps.instanceColor.needsUpdate=true;}
  }
  function setCaption(){
    const n=reduce.matches?SECTIONS.length-1:SECTIONS.findLastIndex(s=>time>=s.at);
    if(n!==beat){beat=n;line.textContent=reduce.matches?'Rules passed → audit flagged → later fictional truth: fraud.':SECTIONS[n].caption;if(started)onBeat?.(n);}
    const hideReplay=!finished||reduce.matches;if(replay.hidden!==hideReplay)replay.hidden=hideReplay;
  }
  function start(){if(started)return;started=true;beat=-1;onStart?.();if(reduce.matches){time=DURATION;finished=true;}paint(time,reduce.matches);setCaption();}
  function restart(){time=0;started=true;finished=false;beat=-1;lastLamp=-1;paint(0);setCaption();}
  replay.onclick=()=>{if(!reduce.matches)restart();};
  paint(0,true);setCaption();
  return {
    root,arrive:start,
    // A visitor who steps a little away but remains on Signal Harbour can
    // still watch. Only leaving walk/island or opening the case pauses time.
    tick(dt,{near,startNear,active,captionAllowed,reading}){
      if(startNear&&active&&!started)start();
      if(started&&reduce.matches&&!finished){time=DURATION;finished=true;paint(time,true);beat=-1;setCaption();}
      if(started&&active&&!reading&&!reduce.matches&&!finished){time=Math.min(DURATION,time+dt);finished=time>=DURATION;paint(time);setCaption();}
      if(started&&finished)setCaption();
      const visible=started&&active&&near&&captionAllowed&&!reading;
      if(visible!==show){show=visible;caption.hidden=!show;wrap.classList.toggle('fraud-story-near',show);}
    },
    get state(){return {time,started,finished,beat,visible:show,packet:packetGroup.position.toArray(),revealed:gem.visible};}
  };
}
