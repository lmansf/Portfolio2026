// Chesapeake Headwater Causeway: actual terrain-supported rill and stone bank.
// No floating floor, no required route changes from the local plan, 1 water draw.
import * as T from './vendor/three.module.min.js';
import {dataHeadwaterArt} from './data-art-mode.js';
export function headwaterBank(plan,heightAt){
 const out=[],points=plan.overlook.trail;
 // Only the ravine-facing edge, not crossing either junction. Each actual
 // stone is supported at its own XZ and carries an honest circle proxy.
 for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.floor(L/.255),nx=-dz/L,nz=dx/L;
   for(let i=0;i<n;i++){
     const t=(i+.5)/n;if(j===1&&t<.13||j===points.length-1&&t>.87)continue;
     const cx=a[0]+dx*t,cz=a[1]+dz*t,x=cx+nx*.87,z=cz+nz*.87,h=heightAt(x,z),road=heightAt(cx,cz);
     if(h==null||road==null||road-h>.72||h-road>.24)continue;
     const len=L/n,base=h-.075,top=Math.max(road+.205,h+.24);
     out.push({x,z,base,top,len,yaw:-Math.atan2(dz,dx),r:Math.hypot(len*.51,.09),centerY:road});
   }
 }
 return out;
}
export function headwaterSurface(plan,heightAt,parent){
 const p=[],c=[],ix=[],line=[],src=dataHeadwaterArt?[...plan.stream,[3.6,.1],[3.62,.2],[3.65,.3],[3.7,.4],[3.72,.5],[3.75,.65]]:plan.stream,actual=[];
 // Sample the physical bed, including its final sheer outlet. The water
 // ribbon hugs the solved mesh rather than hovering at target elevations.
 for(let j=1;j<src.length;j++){
   const a=src[j-1],b=src[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/.075);
   for(let i=0;i<n;i++)line.push([a[0]+dx*i/n,a[1]+dz*i/n]);
 }
 line.push(src.at(-1).slice(0,2));
 const baseColors=(dataHeadwaterArt?['#44776e','#70a69a','#497e78']:['#397f81','#77bdc2','#4a9699']).map(c=>new T.Color(c));
 for(let i=0;i<line.length;i++){
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
   const [x,z]=line[i],w=.108+.018*Math.sin(i*.29),h=heightAt(x,z),vv=[];
   if(h==null)break;
   // Level water across its cross section. Where a cut bank rises too
   // sharply, shrink the wet edge rather than extrude jagged slopes.
   for(let k=-1;k<=1;k++){
    let width=w;
    if(k)for(let n=0;n<6;n++){const bed=heightAt(x+nx*width*k,z+nz*width*k);if(bed!=null&&bed<h+.065&&bed>h-.12)break;width*=.76;}
    const xx=x+nx*width*k,zz=z+nz*width*k;vv.push([xx,h+.028,zz]);
   }
   const row=p.length/3;vv.forEach((v,k)=>{p.push(...v);const col=baseColors[k].clone().multiplyScalar(.9+.12*Math.sin(i*.41+k));if(dataHeadwaterArt&&i%13===8)col.lerp(new T.Color('#c6d5bb'),k===1?.35:.12);c.push(col.r,col.g,col.b);});
   actual.push(vv[1]);
   if(row>=3){for(let k=0;k<2;k++){const j=row+k;ix.push(j-3,j,j+1,j-3,j+1,j-2);}}
 }
 // The last physical bed position becomes an actual short curtain at the
 // eroded outlet, ending in the cloud level. No collider or invented floor.
 if(actual.length>1){
  const a=actual.at(-2),b=actual.at(-1),L=Math.hypot(b[0]-a[0],b[2]-a[2]),dx=(b[0]-a[0])/L,dz=(b[2]-a[2])/L;
  const i=p.length/3;
  p.push(b[0]-dz*.085,b[1],b[2]+dx*.085,b[0]+dz*.085,b[1],b[2]-dx*.085,b[0]+dx*.13-dz*.045,b[1]-.48,b[2]+dz*.13+dx*.045,b[0]+dx*.13+dz*.045,b[1]-.48,b[2]+dz*.13-dx*.045);
  for(const k of [0,1,2,0]){const col=baseColors[k];c.push(col.r,col.g,col.b)}ix.push(i,i+2,i+1,i+1,i+2,i+3);
 }
 if(!ix.length)return {actual,triangles:0};
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeBoundingSphere();
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='ChesapeakeHeadwater';m.userData.noCollide=true;parent?.add(m);
 return {actual,triangles:ix.length/3,mesh:m};
}
