globalThis.location={search:'?spatial=B&morph=nautilus&nautilusArt=on&quay=on'};
globalThis.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
const T=await import('../assets/world/vendor/three.module.min.js');
const {buildQuackFrameGeometry}=await import('../assets/world/quack-sluice.js');
const {signalCourtyard,signalLoom,relayGateway}=await import('../assets/world/ai-arrival.js');
const {buildCrewStaticDeck,createCrewBot}=await import('../assets/world/robot-yard.js');
const fs=await import('node:fs');
const q=buildQuackFrameGeometry(true),prior=buildQuackFrameGeometry(false);
function inspect(g){const a=g.attributes,p=a.position;let bad=0,deg=0;g.computeBoundingBox();for(let i=0;i<p.count;i+=3){const A=new T.Vector3().fromBufferAttribute(p,i),B=new T.Vector3().fromBufferAttribute(p,i+1),C=new T.Vector3().fromBufferAttribute(p,i+2);if(!Number.isFinite(A.length())||!Number.isFinite(B.length())||!Number.isFinite(C.length()))bad++;if(B.sub(A).cross(C.sub(A)).length()<1e-9)deg++;}return{triangles:p.count/3,bounds:[g.boundingBox.min.toArray(),g.boundingBox.max.toArray()],bad,deg};}
function exportG(g,mat=null,matrix=null){let h=g.index?g.toNonIndexed():g.clone();if(matrix)h.applyMatrix4(matrix);const p=h.attributes.position,c=h.attributes.color;let colors;if(c)colors=Array.from(c.array);else{let v=mat?.color??new T.Color('#85a7a3');colors=Array.from({length:p.count*3},(_,i)=>[v.r,v.g,v.b][i%3]);}return{p:Array.from(p.array),c:colors};}
const deck=buildCrewStaticDeck(true),out={query:exportG(q),relay:[],loom:[],gateway:[],crew:[exportG(deck.geometry)],bots:[]};
for(let i=0;i<3;i++){const b=createCrewBot(i);b.updateMatrixWorld(true);b.traverse(m=>{if(m.isMesh)out.bots.push(exportG(m.geometry,m.material,m.matrixWorld));});}
for(const [name,g]of [['relay',signalCourtyard(1.45)],['loom',signalLoom()],['gateway',relayGateway()]]){g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh)out[name].push(exportG(m.geometry,m.material,m.matrixWorld));});}
console.log(JSON.stringify({query:inspect(q),prior:inspect(prior),crew:inspect(deck.geometry),relay:out.relay.reduce((n,m)=>n+m.p.length/9,0),loom:out.loom.reduce((n,m)=>n+m.p.length/9,0),gateway:out.gateway.reduce((n,m)=>n+m.p.length/9,0)},null,2));
fs.writeFileSync('/tmp/wren-signal-quay-core-geometry.json',JSON.stringify(out));
