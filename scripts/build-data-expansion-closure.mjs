// Shared native closed-volume generator. Accepts either expansion top.
import fs from 'node:fs';
import * as THREE from '../assets/world/vendor/three.module.min.js';
const root='/tmp/wren-data-expansion-study';
export function closeTop(vertices,faces){
 const v=vertices.map(x=>x.slice()),f=faces.map(x=>x.slice()), edges=new Map();
 const add=(a,b)=>{const k=a<b?`${a}:${b}`:`${b}:${a}`,e=edges.get(k);if(e)e.n++;else edges.set(k,{a,b,n:1});};
 for(const [a,b,c]of f){add(a,b);add(b,c);add(c,a);}
 const bad=[...edges.values()].filter(e=>e.n>2);if(bad.length)throw Error('Nonmanifold top edge');
 const boundary=[...edges.values()].filter(e=>e.n===1),next=new Map(boundary.map(e=>[e.a,e.b])),loops=[];
 if(next.size!==boundary.length)throw Error('Nonmanifold directed boundary');
 while(next.size){const a=next.keys().next().value,q=[a];let k=a;for(let i=0;i<=boundary.length;i++){const b=next.get(k);if(b==null)throw Error('Open loop');next.delete(k);if(b===a)break;q.push(b);k=b;if(i===boundary.length)throw Error('loop runaway');}loops.push(q);}
 const signed=q=>q.reduce((r,a,i)=>{const b=q[(i+1)%q.length];return r+v[a][0]*v[b][2]-v[b][0]*v[a][2]},0)/2;
 loops.sort((a,b)=>Math.abs(signed(b))-Math.abs(signed(a)));const topCount=f.length;
 // Closed sidewall follows exact top outline, narrow rock relief at two
 // real height layers. Light silhouette variations without changing support.
 const bottom=new Map(),middle=new Map();
 for(const loop of loops)for(const i of loop){
  const [x,y,z]=v[i];const depth=3.7+.32*Math.sin(x*.23+z*.19)+.17*Math.cos(z*.48);middle.set(i,v.length);v.push([x,y-depth*.52,z]);bottom.set(i,v.length);v.push([x+.006*Math.sin(i*2.39),-5.5+.14*Math.sin(x*.31+z*.13),z+.006*Math.cos(i*1.91)]);
 }
 for(const {a,b} of boundary){
  const ma=middle.get(a),mb=middle.get(b),da=bottom.get(a),db=bottom.get(b);
  f.push([b,a,ma],[b,ma,mb],[mb,ma,da],[mb,da,db]);
 }
 const convert=q=>q.map(i=>new THREE.Vector2(v[bottom.get(i)][0],v[bottom.get(i)][2]));
 const contour=convert(loops[0]),holes=loops.slice(1).map(convert),bmap=loops.flat().map(i=>bottom.get(i));
 const cap=THREE.ShapeUtils.triangulateShape(contour,holes);
 for(let [a,b,c]of cap){a=bmap[a];b=bmap[b];c=bmap[c];const cross=(v[b][0]-v[a][0])*(v[c][2]-v[a][2])-(v[b][2]-v[a][2])*(v[c][0]-v[a][0]);if(cross<0)[b,c]=[c,b];f.push([a,b,c]);}
 // Edge and winding audit on exact assembled closed solid.
 const E=new Map();for(const poly of f)for(let i=0;i<3;i++){const a=poly[i],b=poly[(i+1)%3],k=a<b?`${a}:${b}`:`${b}:${a}`;let e=E.get(k)||[0,0];e[0]++;e[1]+=a<b?1:-1;E.set(k,e);}
 const invalid=[...E.values()].filter(e=>e[0]!==2||e[1]!==0);
 const topNormals=faces.map(([a,b,c])=>{let u=new THREE.Vector3(...v[b]).sub(new THREE.Vector3(...v[a])),w=new THREE.Vector3(...v[c]).sub(new THREE.Vector3(...v[a]));return u.cross(w).normalize().y;});
 if(invalid.length)console.log('loop survey',loops.map(q=>[q.length,signed(q)]),'cap',cap.length,'bad',invalid.slice(0,10));if(invalid.length||topNormals.some(x=>x<=0))throw Error('Closed mesh invalid '+invalid.length+' top min '+Math.min(...topNormals));
 if(v.length>=65536)throw Error('Too many vertices for Uint16 mobile native index');
 return {vertices:v,faces:f,topCount,loops:loops.map(q=>q.length),report:{vertices:v.length,triangles:f.length,topCount,sideAndBottom:f.length-topCount,boundaryLoops:loops.length,edges:E.size,invalid:invalid.length}};
}
if(import.meta.url===new URL('file://'+process.argv[1]).href)for(const id of process.argv.slice(2).length?process.argv.slice(2):['A','B']){
 const q=JSON.parse(fs.readFileSync(`${root}/${id}-top.json`));const g=closeTop(q.vertices,q.faces);console.log(id,JSON.stringify(g.report));
 const obj={positions:Buffer.from(new Float32Array(g.vertices.flat()).buffer).toString('base64'),faces:Buffer.from(new Uint16Array(g.faces.flat()).buffer).toString('base64'),topCount:g.topCount,expansion:true,report:g.report};
 fs.writeFileSync(`${root}/${id}-closed-mesh.json`,JSON.stringify(obj));
}
