// Two experimental, opt-in native terrain surveys. This changes coordinates,
// not world scale: real project props, avatar, tiny hollow and controls remain
// the same sizes. Shared linear transform keeps every original clearance
// ratio or improves it; all physical triangular surfaces are rebuilt in XZ.
const request=typeof location!=='undefined'?new URLSearchParams(location.search).get('oakExpanse'):typeof process!=='undefined'?process.env.OAK_EXPANSE:null;
export const OAK_EXPANSE=['grove','crescent'].includes(request)?request:null;
export const OAK_ANCIENT=OAK_EXPANSE==='grove'&&(typeof location!=='undefined'?new URLSearchParams(location.search).get('oakAncient')==='on':typeof process!=='undefined'&&process.env.OAK_ANCIENT==='on');
export const oakExpanseMatrix=OAK_EXPANSE==='grove'?[2.65,0,0,2.60]:OAK_EXPANSE==='crescent'?[2.15,.78,0,3.10]:[1,0,0,1];
export function oakExpansePoint(x,z){if(!OAK_EXPANSE)return[x,z];const [a,b,c,d]=oakExpanseMatrix;return [a*x+b*(z+.2),c*x+d*(z+.2)-.2];}
export function oakExpanseInverse(x,z){if(!OAK_EXPANSE)return[x,z];const [a,b,c,d]=oakExpanseMatrix,D=a*d-b*c;return [(d*x-b*(z+.2))/D,(-c*x+a*(z+.2))/D-.2];}
export function expandOakStory(story){if(!OAK_EXPANSE||story?.layout.key!=='rootwake')return story;const s=story.layout,T=p=>[...oakExpansePoint(...p),...p.slice(2)],v=p=>{const [x,z]=oakExpansePoint(p[0],p[2]);return[x,p[1],z]};const routes=s.routes.map(r=>({...r,width:Math.max(2.45,r.width*1.82),points:r.points.map(T)}));
 // The original, human-scale hollow entrance remains in place. Add a real
 // continuation through the now generous foreground rather than moving its door.
 const archive=routes.find(r=>r.kind==='oak-archive');archive.points.push([0,1.82,0]);archive.width=1.35;
 if(OAK_ANCIENT){routes.find(r=>r.kind==='ai-scenic').points.unshift([-10.3,-13,.25]);const R=(kind,w,p)=>({kind,width:w,points:p.map(([x,z])=>[x,z,0])});routes.push(
  R('owl-garden-promenade',2.25,[[-7.2875,2.53],[-9.4,1.1],[-15.8,1.1],[-16.3,4.5],[-15.3,7.7],[-11.5,8.5],[-9.1425,9.68]]),
  R('crow-underpass-court',2.30,[[7.5525,5.13],[10,5.9],[15.8,5.9],[16,2.5],[15.7,-.45],[11,-.45],[7.42,-2.28]]),
  R('last-block-boulevard',2.20,[[6.625,-10.6],[10,-11.2],[15.8,-11.7],[16.8,-15.9],[15.8,-19.2],[10.8,-19.2],[6,-18.4],[4.6375,-14.76]]),
  R('last-block-crossstreet',2.05,[[10,-11.2],[12.7,-15.7],[10.8,-19.2]])
 );}

 return {layout:{...s,name:OAK_EXPANSE==='grove'?'Ancient Grove':'Rootbound Crescent',outline:s.outline.map(T),perch:T(s.perch),sky:T(s.sky),stations:s.stations.map(q=>({...q,model:T(q.model),ring:T(q.ring)})),routes,lockedPlacementSites:s.lockedPlacementSites.map(T)},radical:{...story.radical,topV:story.radical.topV.map(v),rockV:story.radical.rockV.map(v)}};}
