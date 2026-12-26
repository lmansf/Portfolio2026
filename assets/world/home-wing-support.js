// Layer-aware public support for the actual Living Wing road, bridge, terrain
// and station. No nearest-XZ teleport between upper and lower branches.
export function createWingSupport({terrain,roads,station,shoulders}){
 function layers(x,z){const raw=[...roads.support.layers(x,z),...(station?.support.layers(x,z)||[])];const shoulder=shoulders?.support?.height(x,z);if(Number.isFinite(shoulder))raw.push(shoulder);const native=terrain.height(x,z);if(Number.isFinite(native))raw.push(native);raw.sort((a,b)=>a-b);const a=[];for(const v of raw){if(a.length&&v-a.at(-1)<.06)a[a.length-1]=v;else a.push(v);}return a;}
 function roofLayers(x,z){return roads.roof(x,z).sort((a,b)=>a-b);}
 function volumeBlocked(x,z,y,bodyH=.42){const ss=shoulders?.support?.surface(x,z),native=terrain.surface(x,z);if(Number.isFinite(ss)&&Number.isFinite(native)&&ss>native+.12&&y<ss-.06&&y+bodyH>native+.018)return true;const a=roofLayers(x,z);if(a.length>=2){const lo=a[0],hi=a.at(-1);return y<hi-.025&&y+bodyH>lo+.025;}const deck=roads.support.layers(x,z).at(-1);return Number.isFinite(deck)&&Number.isFinite(native)&&deck>native+.12&&y<deck-.04&&y+bodyH>native+.018;}
 function walk(x,z,previousY,maxStep=.12,bodyH=.42){const a=layers(x,z).filter(y=>Math.abs(y-previousY)<=maxStep+1e-8&&!volumeBlocked(x,z,y,bodyH));return a.length?a.reduce((u,v)=>Math.abs(v-previousY)<Math.abs(u-previousY)?v:u):null;}
 function land(x,z,oldY,newY,bodyH=.42){if(newY>oldY)return null;const a=layers(x,z).filter(y=>y<=oldY+1e-7&&y>=newY-1e-7&&!volumeBlocked(x,z,y,bodyH));return a.length?Math.max(...a):null;}
 function landSweep(ax,ay,az,bx,by,bz,bodyH=.42){if(by>ay)return null;const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az,by-ay)/.035));let prevY=ay;for(let i=1;i<=n;i++){const u=i/n,x=ax+(bx-ax)*u,z=az+(bz-az)*u,y=ay+(by-ay)*u,hit=land(x,z,prevY,y,bodyH);if(hit!==null)return{x,y:hit,z};prevY=y;}return null;}
 function ceiling(x,z,oldY,newY,bodyH=.42){if(newY<=oldY)return null;const a=roofLayers(x,z);if(a.length<2)return null;const bottom=a[0];return oldY+bodyH<=bottom+.01&&newY+bodyH>=bottom?bottom-bodyH-.012:null;}
 return{layers,walk,land,landSweep,ceiling,volumeBlocked};
}
