// Real native scene/state test with minimal DOM stub, no browser or WebGL.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';
const root=process.env.CREW_REVIEW_ROOT||process.cwd(),imp=p=>import(pathToFileURL(resolve(root,p)).href);
const flag=!!process.env.CREW_CAMERA;globalThis.location={search:'?spatial=B&morph=nautilus&nautilusArt=on&quay=on&terrace=on&panorama=on&ridgewatch=on&rimcraft=on&beaconDetail=on&fieldwork=on&windward=on&emberstone=on&coastline=on&worldScale=expanse&villageSpace=fan'+(flag?'&crewCamera=on':'')};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const no=()=>{},ctx=new Proxy({measureText:s=>({width:s.length*5}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:no}),createRadialGradient:()=>({addColorStop:no})},{get:(t,k)=>t[k]??no});
function node(tag){return{tag,children:[],dataset:{},style:{},attrs:{},events:{},hidden:false,clientWidth:320,clientHeight:710,append(...x){this.children.push(...x)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},getContext(){return ctx}};}
globalThis.document={createElement:node};
const T=await imp('assets/world/vendor/three.module.min.js'),{createRobotYard,YARD_CENTER}=await imp('assets/world/robot-yard.js');
const parent=new T.Group(),wrap=node('div'),events=[],red={on:false};let requested=0;
const yard=createRobotYard(parent,wrap,{onEvent:(name,data)=>events.push({name,data}),isReduced:()=>red.on,requestDraw:()=>requested++});
const g=yard.group,player=yard.approach(),cam=new T.PerspectiveCamera(60,320/710,.05,500);cam.position.copy(player).add(new T.Vector3(4,3,4));cam.lookAt(g.getWorldPosition(new T.Vector3()));cam.updateMatrixWorld(true);
const hash=a=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const meshes=[];g.traverse(m=>{if(!m.isMesh)return;const x=m.geometry,tri=(x.index?.count??x.attributes.position.count)/3;for(const a of Object.values(x.attributes))for(const v of a.array)assert(Number.isFinite(v));meshes.push({name:m.name,parent:m.parent.name,tris:tri,p:hash(x.attributes.position.array),color:x.attributes.color?hash(x.attributes.color.array):null})});
const controller=wrap.children[0],row=controller.children[1],buttons=row.children;assert(buttons.length===3);assert(!yard.start(buttons[0].dataset.yardBrief),'start accepted before active');
yard.sync(true,player,cam,true);assert(yard.state.active&&yard.state.near&&!controller.hidden);
const runs=[],diagram=[];
for(const b of buttons){
 const brief=b.dataset.yardBrief;events.length=0;b.events.click();assert.equal(yard.state.brief,brief);
 let frames=0,testingFrames=0,rolePaths={},seenParts=new Set(),minY=Infinity,maxExtent=0,aperture=Infinity,botContact=[],targetError=null,loadedHigh=0,visibleHigh=0;
 while(!yard.state.done&&frames<400){yard.tick(.075,true,false);frames++;const k=g.getObjectByName('RobotYard'+brief);const state=yard.state;
   g.updateMatrixWorld(true);
   if(state.phase==='testing'){testingFrames++;if(flag){assert(state.testTarget&&state.finished);const p=k.getObjectByName('RobotYard'+brief+'Finished'),target=k.getObjectByName('RobotYardFieldTest'+brief);assert(p.visible&&target.visible);
     if(testingFrames===19){const a=p.rotation.y,beta=Math.atan2(target.position.x,target.position.z);targetError=Math.max(Math.abs(a-beta),Math.abs(target.position.y+.367-.371));assert(targetError<.005);}
     const B=new T.Box3().setFromObject(p,true),G=new T.Box3().setFromObject(g.getObjectByName('RobotYardCrew2'),true);for(let q=0;q<3;q++)if(B.intersectsBox(new T.Box3().setFromObject(g.getObjectByName('RobotYardCrew'+q),true)))botContact.push(['test',testingFrames,q]);
   }}
   if(flag){
     let count=0,visible=0;g.traverse(m=>{if(!m.isMesh)return;const n=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;count+=n;let q=m,vis=true;while(q){if(!q.visible)vis=false;q=q.parent;}if(vis)visible+=n;});loadedHigh=Math.max(loadedHigh,count);visibleHigh=Math.max(visibleHigh,visible);
     if(state.phase==='building'){const moving=k.children[state.index];if(moving?.visible&&moving.isMesh){
       const partBox=new T.Box3().setFromObject(moving,true),role=events.filter(x=>x.name==='robot-yard-stage').at(-1)?.data.role,bot=g.getObjectByName('RobotYardCrew'+['Wren','Claude','Google'].indexOf(role)),botBox=new T.Box3().setFromObject(bot,true);
       const min=partBox.min.y-(g.getWorldPosition(new T.Vector3()).y+.13);minY=Math.min(minY,min);
       for(let q=0;q<3;q++){const box=new T.Box3().setFromObject(g.getObjectByName('RobotYardCrew'+q),true);if(partBox.intersectsBox(box))botContact.push([state.index,frames,q]);}
     }}
   }
   for(const m of k.children){if(m.isMesh&&m.visible){seenParts.add(m.name);m.updateMatrixWorld(true);}}
   const stage=events.filter(x=>x.name==='robot-yard-stage').at(-1);
   if(stage&&state.phase==='building'){const role=stage.data.role;const pos=g.getObjectByName('RobotYardCrew'+['Wren','Claude','Google'].indexOf(role)).position.toArray();(rolePaths[role]??=[]).push(pos);}
 }
 assert(yard.state.done&&yard.state.finished&&yard.state.visibleParts===0);
 const stages=events.filter(x=>x.name==='robot-yard-stage');assert(stages.length===(flag?10:6));
 assert(new Set(stages.map(x=>x.data.role)).size===3);assert(new Set(stages.map(x=>x.data.part)).size===stages.length);
 if(flag){assert(minY>=-.005,brief+' carried below deck '+minY);assert(!botContact.length,brief+' active crew contact '+JSON.stringify(botContact));assert(testingFrames>12);assert(events.some(x=>x.name==='robot-yard-test')&&events.some(x=>x.name==='robot-yard-test-complete'));assert.equal(yard.state.testResult,'illustrative-pass');assert(yard.state.testTarget);for(const role of Object.keys(rolePaths))assert(rolePaths[role].length>8);}
 const k=g.getObjectByName('RobotYard'+brief),finished=k.getObjectByName('RobotYard'+brief+'Finished');finished.geometry.computeBoundingBox();const bounds=finished.geometry.boundingBox;
 const tris=(finished.geometry.index?.count??finished.geometry.attributes.position.count)/3;
 if(flag){assert(bounds.min.y>0&&bounds.max.y<.78,brief+' height '+JSON.stringify([bounds.min.toArray(),bounds.max.toArray()]));assert(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<.36);assert(bounds.min.z>-.32&&bounds.max.z<.42);
   // Actual merged camera's horizontal radius remains within the established
   // deck during calibration swivel; the target panel lies outside it.
   const p=finished.geometry.attributes.position;let radial=0;for(let j=0;j<p.count;j++)radial=Math.max(radial,Math.hypot(p.getX(j),p.getZ(j)));assert(radial<.47,brief+' radial '+radial);maxExtent=radial;
 }
 if(process.env.CREW_DIAGRAM){const extract=(m,offset)=>({name:m.name,pos:Array.from(m.geometry.attributes.position.array),color:Array.from(m.geometry.attributes.color.array),offset});diagram.push({brief,finished:extract(finished,[0,0,0]),parts:k.children.slice(0,10).map(m=>extract(m,m.position.toArray()))});}
 runs.push({brief,frames,testingFrames,stages:stages.map(x=>x.data),seenParts:seenParts.size,tris,bounds:[bounds.min.toArray(),bounds.max.toArray()],maxExtent,minY,loadedHigh,visibleHigh,targetError,rolePaths:Object.fromEntries(Object.entries(rolePaths).map(([k,v])=>[k,v.length]))});
}
// Existing contextual interaction and ARIA buttons remain operational;
// switching mid-build must reset any old geometry and cancellation must work.
const first=buttons[0],second=buttons[1];first.events.click();yard.tick(.075,true);second.events.click();assert.equal(yard.state.brief,second.dataset.yardBrief);assert.equal(yard.state.index,0);
red.on=true;first.events.click();assert(yard.state.done&&yard.state.finished&&requested===1);if(flag)assert.equal(yard.state.testResult,'illustrative-pass');
yard.sync(false,player,cam,true);assert(!yard.state.active&&controller.hidden);assert(!yard.start(first.dataset.yardBrief));
console.log(JSON.stringify({flag,anchor:g.position.toArray(),colliders:g.userData.colliders,buttons:buttons.map(b=>b.textContent),runs,meshes,static:meshes.filter(x=>/StaticDeck|CrewShell/.test(x.name)),totalTris:meshes.reduce((s,m)=>s+m.tris,0),...(process.env.CREW_DIAGRAM?{diagram}:{})}));
