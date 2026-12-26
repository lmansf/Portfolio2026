// A packed material-role UV plan for the real court polygons and the real
// clipped road union. No projected island-size road mask: every triangle
// uses the chart of its own authored construction surface.
const S=1024,P=4,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function pack(rects){
 let free=[{x:0,y:0,w:S,h:S}],out=[];
 for(const r of [...rects].sort((a,b)=>b.w*b.h-a.w*a.h)){
  let best=null;for(const f of free){if(r.w>f.w||r.h>f.h)continue;const score=Math.min(f.w-r.w,f.h-r.h)*S+Math.max(f.w-r.w,f.h-r.h);if(!best||score<best.score)best={...f,score};}
  if(!best) return null;
  const p={...r,x:best.x,y:best.y};out.push(p);const next=[];
  for(const f of free){
   if(p.x>=f.x+f.w||p.x+p.w<=f.x||p.y>=f.y+f.h||p.y+p.h<=f.y){next.push(f);continue;}
   if(p.x>f.x)next.push({...f,w:p.x-f.x});
   if(p.x+p.w<f.x+f.w)next.push({x:p.x+p.w,y:f.y,w:f.x+f.w-p.x-p.w,h:f.h});
   if(p.y>f.y)next.push({...f,h:p.y-f.y});
   if(p.y+p.h<f.y+f.h)next.push({x:f.x,y:p.y+p.h,w:f.w,h:f.y+f.h-p.y-p.h});
  }
  free=next.filter((a,i)=>!next.some((b,j)=>i!==j&&a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h&&(i>j||a.w*a.h<b.w*b.h)));
 }
 return out;
}
export function makeVillageCharts(courts,routes){
 const segments=[],rects=[];
 const add=(id,kind,w,h,d,extra={})=>rects.push({id,kind,w:Math.ceil(w*d)+P*2,h:Math.ceil(h*d)+P*2,d,uw:w,uh:h,...extra});
 for(const r of routes){let len=0;for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1e-6)continue;segments.push({id:r.id,a,b,dx,dz,L,len});len+=L;}add('road:'+r.id,'road',len+.90,2.70,40,{length:len});}
 for(const c of courts){const x0=Math.min(...c.poly.map(p=>p[0]))-.08,z0=Math.min(...c.poly.map(p=>p[1]))-.08,x1=Math.max(...c.poly.map(p=>p[0]))+.08,z1=Math.max(...c.poly.map(p=>p[1]))+.08;add('court:'+c.id,'court',x1-x0,z1-z0,34,{x0,z0,court:c});}
 add('turf','turf',38,38,6.1);add('wall','wall',.2,.2,40);
 const packed=pack(rects);if(!packed)throw Error('Village UV charts exceed the fixed 1024 atlas');
 const charts=Object.fromEntries(packed.map(r=>[r.id,r]));
 const uv=(r,u,v)=>[(r.x+P+.5+clamp(u,0,r.uw)*r.d)/(S),(1-(r.y+P+.5+clamp(v,0,r.uh)*r.d)/S)];
 const turf=p=>uv(charts.turf,p[0]+19,19-p[2]);
 const court=(id,p)=>{const r=charts['court:'+id];return uv(r,p[0]-r.x0,r.uh-(p[2]-r.z0));};
 const wall=()=>uv(charts.wall,.1,.1);
 function roadSegment(x,z){let best=null;for(const s of segments){const t=clamp(((x-s.a[0])*s.dx+(z-s.a[1])*s.dz)/(s.L*s.L),0,1),d=Math.hypot(x-s.a[0]-t*s.dx,z-s.a[1]-t*s.dz);if(!best||d<best.d)best={s,d};}return best.s;}
 function road(s,p){const dx=p[0]-s.a[0],dz=p[2]-s.a[1],along=(dx*s.dx+dz*s.dz)/s.L,across=(dx*(-s.dz)+dz*s.dx)/s.L;return uv(charts['road:'+s.id],s.len+along+.45,across+1.35);}
 return {size:S,padding:P,charts,segments,roadSegment,road,turf,court,wall};
}
