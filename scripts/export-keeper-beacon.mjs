import {buildKeeperBeacon} from '../assets/world/signal-keeper-beacon.js';
import fs from 'node:fs';
const g=buildKeeperBeacon(),out=[];
for(const m of g.children){const A=m.geometry.attributes;out.push({name:m.name,p:Array.from(A.position.array),c:Array.from(A.color.array),n:Array.from(A.normal.array)});}
fs.writeFileSync('/tmp/wren-keeper-beacon-mesh.json',JSON.stringify(out));
console.log(out.map(q=>[q.name,q.p.length/9]));
