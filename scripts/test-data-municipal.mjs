import {DATA_MORPHOLOGY_PLANS} from '../assets/world/data-morphology-plan.js';
import {reservoirBedAt,reservoirWetMask,municipalSpring,reservoirHeadwall,reservoirRails} from '../assets/world/data-reservoir.js';
import {municipalTreeRoot} from '../assets/world/data-municipal.js';
const plan=DATA_MORPHOLOGY_PLANS.G,wet=reservoirWetMask(plan.reservoir),flow=municipalSpring(plan),root=municipalTreeRoot(plan),wall=reservoirHeadwall(plan,reservoirBedAt);let invalid=0,minClearance=100;const rows=flow.rows;for(let i=0;i<rows.length;i++){const r=rows[i];minClearance=Math.min(minClearance,r.minGroundClearance);if(r.minGroundClearance<.01||i&&r.y>rows[i-1].y+.015)invalid++;}
let roots=0,rootFailures=0;for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.13,x=root.x+Math.cos(a)*.14,z=root.z+Math.sin(a)*.14,y=reservoirBedAt(x,z);roots++;if(y==null||!Number.isFinite(y))rootFailures++;}
const reachesPool=rows.at(-1)?.y < plan.reservoir.waterY+.016;
console.log({flowRows:rows.length,flowTriangles:flow.triangles,minClearance,invalid,reachesPool,root,rootFailures,roots,wetTree:wet(root.x,root.z,root.y),pylons:wall.sites,railSegments:reservoirRails(plan).length});if(invalid||rootFailures||!reachesPool||!wet(root.x,root.z,root.y)||rows.length<8)process.exitCode=1;
