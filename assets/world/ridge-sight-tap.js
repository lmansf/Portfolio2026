// High optional ridge only: a physically foreground native floor must not
// funnel a touch through itself into an occluded portfolio marker. Preserve
// all normal project/menu interactions elsewhere and directly visible rings.
export function ridgeFloorOccludesMarker({enabled=false,mode='',island='',hitName='',localY=0,localZ=0,floorDistance=Infinity,markerDepth=Infinity}){
 return enabled&&mode==='walk'&&island==='ai'&&hitName==='SignalAscentTerrain'&&localZ< -10.4&&localY>1.6&&Number.isFinite(floorDistance)&&Number.isFinite(markerDepth)&&floorDistance+.18<markerDepth;
}
