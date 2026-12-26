// Chesapeake civic watershed: one world-aligned painted atlas, not another
// transparent layer. Material districts share one olive/silt/limestone palette.
export function paintCivicWatershed(plan,c){
 const S=1024,E=12.2,M=1008,q=c.getContext('2d'),X=x=>4+M*(x+E)/(2*E),Y=z=>4+M*(E-z)/(2*E),U=x=>M*x/(2*E);
 let seed=56691;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const poly=(ctx,p)=>{ctx.beginPath();p.forEach(([x,z],i)=>i?ctx.lineTo(X(x),Y(z)):ctx.moveTo(X(x),Y(z)));ctx.closePath();};
 const line=(ctx,p,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=U(w);ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();p.forEach(([x,z],i)=>i?ctx.lineTo(X(x),Y(z)):ctx.moveTo(X(x),Y(z)));ctx.stroke();};
 const disk=(ctx,x,z,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(X(x),Y(z),U(r),0,Math.PI*2);ctx.fill();};
 const soft=(x,z,r,inner)=>{const a=X(x),b=Y(z),w=U(r),G=q.createRadialGradient(a,b,0,a,b,w);G.addColorStop(0,inner);G.addColorStop(1,inner.slice(0,7)+'00');q.fillStyle=G;q.fillRect(a-w,b-w,w*2,w*2);};
 q.fillStyle='#667d5b';q.fillRect(0,0,S,S);
 // Tidal fringes, leeward town grass, dry high meadow blend rather than
 // hard painted polygon districts. Banks are derived from same real plan.
 for(const [x,z,r,col] of [[-3.4,5.7,3.8,'#a2a77ac8'],[3.6,5.7,3.1,'#80977ba5'],[-7,-2.4,3.4,'#a1a376a0'],[-.6,-2.7,3.7,'#7b8b6b8a'],[5.7,-4.6,4.2,'#b5ac819f'],[7.0,.0,3.1,'#9aa17992']])soft(x,z,r,col);
 for(let i=0;i<48;i++)soft((rand()-.5)*22,(rand()-.5)*22,.25+rand()*1.25,i%3?'#b1b68a42':'#355e5159');
 for(const s of plan.shelves){poly(q,s.poly);q.fillStyle='#4f70584a';q.fill();}
 // The central infrastructure district has warm-gray masonry plaza setts
 // instead of identical lawn under the towers. Existing footprints and lane
 // shapes remain collision authority.
 const court=plan.courts.find(c=>c.id==='processing-city');
 q.save();poly(q,court.poly);q.clip();q.fillStyle='#828c7c';q.fillRect(0,0,S,S);
 for(let z=-5.5;z<1.5;z+=.34){const j=Math.round(z/.34);for(let x=-5.3;x<2.2;x+=.43){const xx=x+((j&1)?.21:0),col=['#8a9080','#929582','#858c7c','#979987'][Math.floor(rand()*4)];poly(q,[[xx+.015,z+.016],[xx+.41,z+.01],[xx+.40,z+.32],[xx+.02,z+.326]]);q.fillStyle=col;q.fill();}}
 q.restore();
 // Natural texture is deliberately broad, not procedural sparkle. Grass
 // marks are world scale and sparse; this is a single startup canvas.
 for(let i=0;i<1900;i++){const x=rand()*S,z=rand()*S,w=.5+rand()*1.3;q.strokeStyle=i%3?'#d1d1a62c':'#38564151';q.lineWidth=w;q.beginPath();q.moveTo(x,z);q.lineTo(x+(rand()-.5)*6,z-2-rand()*4);q.stroke();}
 if(plan.stream){line(q,plan.stream,.73,'#5d7962');line(q,plan.stream,.45,'#506c5c');line(q,plan.stream,.28,'#7c8370');}
 // Baked contact shade anchors every station without shadow-map draw costs.
 for(const a of plan.stations){const [x,z]=a.pos;soft(x+.11,z-.10,a.r+.72,'#243e396d');disk(q,x,z,a.r+.10,'#b5b59a');disk(q,x,z,a.r+.035,'#a8a993');}
 for(const v of Object.values(plan.city)){const [x,z]=v.to;soft(x+.13,z-.10,Math.hypot(...v.half)+.65,'#263b3559');}
 disk(q,...plan.park.slice(0,2),1.16,'#b7b08d');soft(plan.park[0]+.11,plan.park[1]-.11,1.59,'#253c3733');
 for(const v of [...Object.values(plan.docks),...Object.values(plan.scenicDocks)]){disk(q,v[0],v[1],.82,'#919d86');disk(q,v[0],v[1],.69,'#b6b99c');}
 // Main route and short links have organically worn edge and pale gravel,
 // narrower visually than blockout, same generous physical clearance.
 const road=document.createElement('canvas');road.width=road.height=S;const r=road.getContext('2d');
 for(const p of plan.routes){const width=p.kind==='main'?1.34:p.kind==='dock'?1.03:1.08;line(q,p.p,width+.18,'#4c6854a8');line(q,p.p,width+.07,'#9ca486');line(r,p.p,width,'#d0c3a0');}
 r.globalCompositeOperation='source-atop';
 for(let i=0;i<1900;i++){const x=rand()*S,z=rand()*S;r.fillStyle=['#ede4cf55','#806e5640','#aaa48d65'][i%3];r.fillRect(x,z,1+rand()*2,1+rand()*1.6);}
 // Causeway's pavers follow the curve. Staggered individual joints,
 // bounded to the actual road by the same alpha mask, no z-fighting planes.
 const pp=plan.overlook.trail;line(r,pp,1.28,'#b8baa9');
 for(let j=1;j<pp.length;j++){const a=pp[j-1],b=pp[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,N=Math.ceil(L/.22);
  for(let i=0;i<N;i++){const t=(i+.5)/N,x=a[0]+dx*t,z=a[1]+dz*t;line(r,[[x-nx*.61,z-nz*.61],[x+nx*.61,z+nz*.61]],.019,'#818d8375');for(const o of [-.25,.21]){const a0=[x+nx*o,z+nz*o],b0=[a0[0]+dx/N*.5,a0[1]+dz/N*.5];line(r,[a0,b0],.016,'#818d835e');}}
 }
 r.globalCompositeOperation='source-over';q.drawImage(road,0,0);
 // Deliberate brass inlay only at civic transition, not a yellow highway
 // line around the entire island.
 const main=plan.routes.find(x=>x.id==='story').p;line(q,main.slice(3,8),.027,'#a18b66a5');
 // Keep project buildings visibly grounded; a stone rim around each pad
 // transitions between the new path and existing model architecture.
 for(const a of plan.stations){const [x,z]=a.pos;disk(q,x,z,a.r*.93,a.pos[2]>.85?'#b4ae91':'#aaa991');}
 for(const v of Object.values(plan.city))disk(q,...v.to,Math.max(v.r,Math.hypot(...v.half)*.84),'#929783');
 disk(q,...plan.park.slice(0,2),.94,'#b0aa8e');
 const [px,pz]=plan.parkRing;q.beginPath();q.arc(X(px),Y(pz),U(.38),0,Math.PI*2);q.lineWidth=U(.04);q.strokeStyle='#7a8f7c';q.stroke();disk(q,px,pz,.10,'#c3a46f');
 // Constant atlas white swatch used only for rock vertex colors.
 q.fillStyle='#ffffff';q.fillRect(1017,1017,7,7);
}
