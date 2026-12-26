// Two independent playable 3D geometry blockouts. Opaque, one terrain draw,
// actual support from these closed triangles. No texture or renderer side effects.
import * as T from './vendor/three.module.min.js';
import {spreadMeshPoint,spacingMode,spacingRockFaces} from './signal-village-spacing.js';
import {SIGNAL_MORPHOLOGY_DATA} from './signal-morphology-data.js';
import {morphologyId,morphologyEnabled} from './signal-morphology-layout.js';
import {nautilusArt,signalQuayArt,signalTerraceArt,signalCoastlineArt} from './nautilus-art-mode.js';
export {morphologyEnabled};
// Optional original coastal art is fetched only for this exact experiment,
// so existing default bundle loading does not include the large native chart.
let coastData=null;
if(signalCoastlineArt())try{coastData=(await import(new URL('./signal-coastline-art-data.js',import.meta.url).href)).COASTLINE_ART_DATA;}catch(e){console.warn('Coastline art unavailable; preserving Emberstone terrain',e);}
export function morphologyGreybox(base){
 const panorama=morphologyId==='nautilus'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('panorama')==='on';
 const ridgewatch=panorama&&new URLSearchParams(location.search).get('ridgewatch')==='on';
 const rimcraft=ridgewatch&&new URLSearchParams(location.search).get('rimcraft')==='on';
 const fieldwork=ridgewatch&&new URLSearchParams(location.search).get('fieldwork')==='on';
 const windward=fieldwork&&new URLSearchParams(location.search).get('windward')==='on';
 const emberstone=windward&&new URLSearchParams(location.search).get('emberstone')==='on';
 const D=SIGNAL_MORPHOLOGY_DATA[ridgewatch?'nautilus-ridgewatch':panorama?'nautilus-panorama':morphologyId],dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const P=dec(D.positions,Float32Array),I=dec(D.faces,Uint16Array),R=dec(D.role,Uint8Array),coastline=emberstone&&!!coastData,cliffUV=coastline?dec(coastData.uv,Float32Array):null;
 if(coastline)P.set(dec(coastData.positions,Float32Array),coastData.vertexStart*3);
 const art=nautilusArt(),quay=signalQuayArt(),terrace=signalTerraceArt(),atlasH=terrace?1536:1024,uv=new Float32Array(I.length*2),p=new Float32Array(I.length*3),colors=new Float32Array(p.length),light=new T.Vector3(-.54,.75,.49).normalize();
 const palette=['#708e85','#c5bd9e','#a7b3a1','#9e9684','#536965','#62685e','#485d5c','#3b4e50'],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),paint=new T.Color();
 for(let i=0;i<I.length;i+=3){
  a.fromArray(P,I[i]*3);b.fromArray(P,I[i+1]*3);c.fromArray(P,I[i+2]*3);
  n.crossVectors(u.subVectors(b,a),v.subVectors(c,a)).normalize();
  const physicalCliff=coastline&&i/3>=coastData.sideStart,role=R[i/3],shade=.66+.34*Math.max(0,n.dot(light));paint.set(palette[role]||palette[0]).multiplyScalar(shade);
  const top=role<=3||(rimcraft&&role===8&&!(spacingMode&&spacingRockFaces.has(i/3))),sidePalette=['#61736a','#53685e','#485b58'],sideIndex=role===6?1:role===7?2:0;
  if(art){if(top)paint.set('#ffffff');else if(physicalCliff)paint.set('#ffffff').multiplyScalar(.80+.20*Math.max(0,n.dot(light)));else paint.set(role===8?'#58635A':sidePalette[sideIndex]).multiplyScalar(.70+.30*Math.max(0,n.dot(light)));}
  const pts=[a,b,c],localRidgewatch=ridgewatch&&terrace&&top&&pts.every(q=>q.x>=-.8&&q.x<=8.8&&q.z>=-19.5&&q.z<=-10.4),localTerrace=terrace&&top&&pts.every(q=>q.x>=-7.8&&q.x<=7.6&&q.z>=-12.6&&q.z<=-4.12),localQuay=quay&&top&&pts.every(q=>q.x>=-7.8&&q.x<=7.5&&q.z>=-4.55&&q.z<=8.4),U=pts.map(q=>q.x*.73+q.z*.43),V=pts.map(q=>q.y*.52),fu=Math.floor((U[0]+U[1]+U[2])/3),fv=Math.floor((V[0]+V[1]+V[2])/3);
  for(let j=0;j<3;j++){
   p.set(P.subarray(I[i+j]*3,I[i+j]*3+3),(i+j)*3);
   if(spacingMode){const X=spreadMeshPoint(p[(i+j)*3],p[(i+j)*3+2],I[i+j]);p[(i+j)*3]=X[0];p[(i+j)*3+2]=X[1];}
   if(physicalCliff){
    // Match native underbody tone at the shared deep edge rather than leaving
    // a bright zigzag texture border: gradual stone base contact on actual
    // intermediate/bottom vertices, no painted change to traversal surface.
    const id=I[i+j],N=coastData.vertexStart/2,t=id<N?0:id<2*N?1:(id-2*N)%2===0?.22:.58;
    const fade=1-.30*T.MathUtils.smoothstep(t,.47,1);
    paint.clone().multiplyScalar(fade).toArray(colors,(i+j)*3);
   }else paint.toArray(colors,(i+j)*3);
   if(art){const q=pts[j];if(physicalCliff){const offset=(i-coastData.sideStart*3+j)*2;uv[(i+j)*2]=cliffUV[offset];uv[(i+j)*2+1]=cliffUV[offset+1];}else if(top){if(localRidgewatch){uv[(i+j)*2]=(1032+1008*T.MathUtils.clamp((q.x+.8)/9.6,0,1))/2048;uv[(i+j)*2+1]=1-(1032+496*T.MathUtils.clamp((q.z+19.5)/9.1,0,1))/atlasH;}else if(localTerrace){uv[(i+j)*2]=(8+1008*T.MathUtils.clamp((q.x+7.8)/15.4,0,1))/2048;uv[(i+j)*2+1]=1-(1032+496*T.MathUtils.clamp((q.z+12.6)/8.75,0,1))/atlasH;}else if(localQuay){uv[(i+j)*2]=(1032+1008*T.MathUtils.clamp((q.x+7.8)/15.3,0,1))/2048;uv[(i+j)*2+1]=1-(8+1008*T.MathUtils.clamp((q.z+4.7)/13.1,0,1))/atlasH;}else{uv[(i+j)*2]=(8+744*T.MathUtils.clamp((q.x+9)/18.6,0,1))/(quay?2048:1024);uv[(i+j)*2+1]=1-(8+1008*T.MathUtils.clamp((q.z+15)/24.4,0,1))/atlasH;}}
    else{uv[(i+j)*2]=(776+56+112*T.MathUtils.clamp(U[j]-fu,-.49,1.49))/(quay?2048:1024);uv[(i+j)*2+1]=1-(8+56+112*T.MathUtils.clamp(V[j]-fv,-.49,1.49))/atlasH;}}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));if(art)geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)throw Error('Morphology physical ground missing');
 top.geometry.dispose();top.geometry=geo;top.name='SignalAscentTerrain';const tex=art?new T.TextureLoader().load(terrace?(ridgewatch?(coastline?'/assets/world/signal-ridgewatch-coastline-rim-atlas.webp':emberstone?(rimcraft?'/assets/world/signal-ridgewatch-emberstone-rim-atlas.webp':'/assets/world/signal-ridgewatch-emberstone-atlas.webp'):windward?(rimcraft?'/assets/world/signal-ridgewatch-windward-rim-atlas.webp':'/assets/world/signal-ridgewatch-windward-atlas.webp'):fieldwork?(rimcraft?'/assets/world/signal-ridgewatch-fieldwork-rim-atlas.webp':'/assets/world/signal-ridgewatch-fieldwork-atlas.webp'):(rimcraft?'/assets/world/signal-ridgewatch-rim-atlas.webp':'/assets/world/signal-ridgewatch-atlas.webp')):panorama?'/assets/world/signal-panorama-atlas.webp':'/assets/world/signal-terrace-atlas.webp'):quay?'/assets/world/signal-quay-atlas.webp':'/assets/world/nautilus-surface-atlas.webp'):null;if(tex){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;}top.material=new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff',map:tex});top.userData.coastOwnBake=true;top.castShadow=false;top.receiveShadow=false;
 for(const ch of [...base.children])if(ch!==top)base.remove(ch);
 base.userData.underLod=null;return top;
}
