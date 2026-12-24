// Locally generated static light map for the new island footprints. The map
// is intentionally art-graded, not claimed as an optical lighting solution.
// Each landmark's explicit footprint casts a soft contact/side shadow; the
// trail gets illuminated patches at authored intersections. One texture per
// island, no lights or frame-time paint work.
import { THREE } from './kit.js';
const COLORS={data:[.49,.52,.43],ai:[.44,.47,.44],workshop:[.49,.49,.39],about:[.52,.54,.45]};
export function buildArchipelagoLight(def,paths,colliders){
  const R=def.r*Math.max(...Array.from({length:90},(_,i)=>def._slice.shape(i*Math.PI/45)))*1.055;
  const N=192,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d'),image=q.createImageData(N,N),base=COLORS[def.id]||[.42,.43,.42];
  const lamps=paths.flatMap(p=>p.filter((q,i)=>i%3===0)).filter(([x,z])=>Math.hypot(x,z)<.83*R).filter((v,i,a)=>a.findIndex(w=>Math.hypot(v[0]-w[0],v[1]-w[1])<1.1)===i);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=(i/(N-1)*2-1)*R,z=(1-j/(N-1)*2)*R,ratio=Math.hypot(x,z)/(def.r*def._slice.shape(Math.atan2(z,x)));
    let shade=.91+.05*Math.cos(x*.9+z*.7)+.04*Math.sin(z*1.4-x*.18);shade*=1-.20*Math.max(0,ratio-.76)/.24;
    let oc=0;for(const [cx,cz,r] of colliders){const sigma=r*.70+.23;
      const dx=x-cx-.13-r*.24,dz=z-cz-.10-r*.20,dd=(dx*dx+dz*dz)/(sigma*sigma);if(dd<8)oc=Math.max(oc,.45*Math.exp(-dd*.55));}
    let warmth=0;for(const [xx,zz] of lamps){const dd=(x-xx)**2+(z-zz)**2;if(dd<1.4)warmth=Math.max(warmth,.05*Math.exp(-dd*3));}
    const fleck=.012*Math.sin(x*21.1+z*17.7)*Math.cos(z*13.3-x*19.5),k=(j*N+i)*4;
    for(let m=0;m<3;m++)image.data[k+m]=Math.max(0,Math.min(255,Math.round((base[m]*shade*(1-oc)+warmth*[1,.65,.28][m]+fleck)*255)));
    image.data[k+3]=255;
  }
  q.putImageData(image,0,0);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.LinearSRGBColorSpace;texture.channel=1;
  return{texture,radius:R};
}

// A repeatable, small painted ground map for precincts without their own
// material. Physical texture is planar in island metres, never stretched to
// the island's radius. Shader/geometry budget is no higher than the old grass.
const TURF={
  data:['#91aa77','#708b5e','#bdc996'],
  ai:['#839b89','#657c69','#abb899'],
  workshop:['#929664','#68774f','#adb57e'],
  about:['#a0a47b','#758264','#bac09b']
};
export function paintArchipelagoTerrain(base,id){
  const [mid,dark,light]=TURF[id]||TURF.data,N=256,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d');
  q.fillStyle=mid;q.fillRect(0,0,N,N);let seed=87913+id.length*67;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<90;i++){const X=rng()*N,Y=rng()*N,R=5+rng()*20,gx=q.createRadialGradient(X,Y,0,X,Y,R);gx.addColorStop(0,(i%2?dark:light)+'70');gx.addColorStop(1,(i%2?dark:light)+'00');q.fillStyle=gx;q.fillRect(X-R,Y-R,R*2,R*2);}
  for(let i=0;i<2200;i++){const x=rng()*N,y=rng()*N;q.strokeStyle=(i%3?dark:light)+'62';q.lineWidth=.5+rng()*.65;q.beginPath();q.moveTo(x,y);q.lineTo(x+(rng()-.5)*7,y-1-rng()*3);q.stroke();}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=2;
  base.traverse(o=>{if(!o.isMesh||!o.userData.ground||!o.geometry.attributes.position)return;
    const g=o.geometry,uv=g.attributes.uv,p=g.attributes.position;if(uv)for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/4.8,p.getZ(i)/4.8);if(uv)uv.needsUpdate=true;
    const m=o.material.clone();m.map=tex;m.color.setRGB(1,1,1);m.roughness=.98;m.needsUpdate=true;o.material=m;
  });
}
