#!/usr/bin/env python3
"""Two original real layout alternatives. Whole level composition first.
All four real exhibits, intact central relay, working yard, four flight
docks and one main rising route. No duplicate ornamental buildings.
"""
import json,math
from pathlib import Path
R=Path(__file__).resolve().parent.parent
def court(id,h,poly,garden=None,color='#a3a189',wall='#8b8674'):
 q={'id':id,'name':id,'h':h,'color':color,'wall':wall,'poly':poly}
 if garden:q['garden']=garden
 return q
def station(id,pos,ring,scale):return {'id':id,'pos':pos,'ring':ring,'scale':scale}
def route(id,*p):return {'id':id,'p':list(p)}
def layout(alt):
 if alt=='A':
  # Harbor Wedge: land SW, work around real relay, northeast ascent through
  # tight green shoulder gap, climb to east-facing beacon at top of ridge.
  O=[[-7.6,6.0],[-8.3,2.5],[-7.5,-1.5],[-7.4,-5.8],[-5.3,-8.0],[-2.0,-10.8],[2.6,-13.95],[6.90,-13.50],[8.45,-10.35],[8.5,-5.5],[7.6,-1.0],[7.6,4.0],[5.8,7.0],[1.5,7.8],[-3.8,7.5]]
  perch=[-2.5,5.5,.12];S=[station('quack-query',[-3.8,2.35,.15],[-2.1,2.35,.15],1),station('software-factory',[3.70,-2.0,.15],[2.1,-1.2,.15],1.05),station('learning-labs',[.1,-5.65,.62],[1.65,-4.8,.62],1.12),station('lighthouse',[5.0,-11.35,1.72],[4.8,-9.65,1.72],1.23)]
  robot=[-3.8,-.45,.15];qa=[-2.14,2.35,.15];ra=[-2.61,-.45,.15]
  docks={'oak':[-6.42,3.45,.12],'workshop':[5.82,4.94,.12]};scenic={'oak':[-5.7,-5.7,.92],'workshop':[7.2,-8.45,1.50]}
  main=[perch,[-.8,3.4,.15],[2.0,2.7,.15],[2.3,.1,.15],S[1]['ring'],[1.0,-2.65,.30],[1.8,-3.75,.47],S[2]['ring'],[3.40,-5.35,.82],[5.7,-5.60,1.10],[7.10,-6.90,1.35],[7.0,-8.40,1.50],[6.45,-9.65,1.64],S[3]['ring']]
  routes=[route('story-diagonal',*main),route('quack-approach',main[1],S[0]['ring'],qa),route('robot-approach',S[0]['ring'],[-2.42,.85,.15],ra),route('oak-direct',S[0]['ring'],[-3.0,3.95,.13],[-5.1,4.25,.12],docks['oak']),route('workshop-direct',main[2],[3.8,3.85,.12],docks['workshop']),route('oak-scenic',ra,[-3.1,-2.7,.39],[-4.35,-4.25,.75],scenic['oak']),route('orchard-lookout',main[8],[3.25,-6.8,1.0]),route('workshop-scenic',main[11],scenic['workshop'])]
  courts=[court('working-yard',.15,[[-5.25,3.55],[-5.75,.2],[-5.3,-2.05],[-2.9,-3.15],[.55,-3.1],[4.75,-3.45],[5.4,-1.4],[5.0,1.4],[3.45,3.5],[-1.5,4.05]],None,'#b6ae91'),court('arrival',.12,[[-3.75,4.5],[-1.58,4.5],[-.75,5.4],[-1.65,6.85],[-3.6,6.75],[-4.15,5.4]]),court('academy',.62,[[-2.1,-4.25],[-2.55,-6.75],[-1.1,-7.5],[1.4,-7.2],[3.25,-5.9],[2.8,-4.4],[1.0,-4.0]],None,'#b8b5a1'),court('orchard',1.0,[[2.65,-6.15],[3.9,-6.25],[4.35,-7.40],[2.7,-7.60],[2.35,-6.8]],[[2.85,-6.45],[3.70,-6.52],[3.95,-7.14],[2.85,-7.28],[2.65,-6.8]]),court('beacon',1.72,[[3.55,-9.35],[3.2,-11.75],[4.3,-12.95],[6.25,-12.85],[6.75,-11.0],[6.15,-9.55]],None,'#d0bfa0')]
  shelves=[court('west-natural',.30,[[-7.4,-2.2],[-6.9,-6.1],[-4.2,-7.7],[-3.7,-5.1],[-4.25,-2.05]],color='#7f916d'),court('threshold-west',.70,[[-2.75,-3.55],[-.05,-3.4],[.85,-4.4],[-1.3,-5.65],[-3.5,-5.3]],color='#7a906d'),court('threshold-east',.70,[[3.7,-3.35],[5.4,-3.7],[5.3,-5.25],[3.4,-5.15],[2.85,-4.15]],color='#7a906d'),court('academy-ridge',.55,[[-2.9,-6.4],[-2.0,-9.2],[.7,-10.5],[3.5,-8.6],[3.0,-6.5]],color='#839471'),court('beacon-ridge',1.22,[[3.5,-9.0],[3.0,-11.8],[4.4,-13.2],[7.1,-12.9],[7.6,-10.2],[6.3,-8.3]],color='#899873')]
  banks=[{'id':'academy','chain':[1,0,6],'width':.32,'toe':.15},{'id':'beacon','chain':[3,2,1,0],'width':.39,'toe':1.0}]
  yaw=-.63;aim=[1.05,-1.70];treePos=[[-6.7,-.1],[-5.8,-4.5]];lamp=[-3.65,5.5]
 else:
  # Ridge Fold: land SE through the crew/foundry wing, turn NW across
  # lower working terrace into Academy, then rise diagonally NE.
  O=[[-7.8,6.0],[-8.2,2.4],[-7.4,-2.6],[-7.6,-6.4],[-5.85,-9.0],[-6.1,-12.5],[-2.75,-14.45],[4.8,-12.8],[7.0,-10.2],[7.0,-6.2],[7.7,-2.8],[7.8,2.0],[7.1,5.8],[3.0,7.8],[-2.8,7.6]]
  perch=[3.60,5.8,.12];S=[station('quack-query',[-3.8,2.7,.15],[-2.10,2.7,.15],1),station('software-factory',[3.3,-2.85,.15],[1.7,-2.0,.15],1.05),station('learning-labs',[-4.05,-5.95,.79],[-2.25,-5.25,.79],1.12),station('lighthouse',[-4.25,-11.8,1.90],[-2.75,-10.6,1.90],1.23)]
  robot=[2.65,1.9,.15];qa=[-2.14,2.67,.15];ra=[3.84,1.9,.15]
  docks={'oak':[-6.1,3.5,.12],'workshop':[5.7,4.9,.12]};scenic={'oak':[-6.1,-7.35,.79],'workshop':[6.35,-5.5,.52]}
  main=[perch,[4.05,3.45,.15],ra,[4.10,.52,.15],[2.75,-.83,.15],S[1]['ring'],[.20,-3.25,.29],[-1.30,-3.62,.43],[-2.10,-4.38,.63],S[2]['ring'],[-.65,-6.65,1.04],[-.35,-8.15,1.33],[-1.32,-9.65,1.63],S[3]['ring']]
  routes=[route('story-diagonal',*main),route('quack-approach',main[1],[2.05,3.45,.15],[.10,3.18,.15],S[0]['ring'],qa),route('oak-direct',S[0]['ring'],[-3.0,4.1,.12],[-5.1,4.2,.12],docks['oak']),route('workshop-direct',perch,[5.0,5.4,.12],docks['workshop']),route('oak-scenic',main[8],[-4.3,-3.9,.69],[-5.65,-5.2,.74],scenic['oak']),route('orchard-lookout',main[11],[1.25,-8.0,1.33],[2.7,-7.1,1.30]),route('workshop-scenic',main[4],[4.85,-.85,.20],[6.05,-2.3,.40],scenic['workshop'])]
  courts=[court('working-yard',.15,[[-5.4,4.0],[-5.8,1.0],[-4.7,-2.4],[-2.6,-3.2],[.8,-4.0],[4.8,-4.0],[5.6,-1.2],[5.35,2.6],[3.35,4.3],[-1.4,4.4]],None,'#b6ae91'),court('arrival',.12,[[2.5,4.7],[4.95,4.6],[5.24,5.9],[4.4,7.1],[2.39,7.0],[1.75,5.9]]),court('academy',.79,[[-5.65,-4.8],[-5.6,-6.9],[-4.35,-7.85],[-2.4,-7.8],[-1.55,-5.7],[-1.9,-4.55],[-3.25,-4.30]],None,'#b8b5a1'),court('orchard',1.30,[[3.2,-5.8],[4.8,-5.85],[5.5,-7.05],[4.9,-8.1],[3.4,-8.0],[2.8,-6.8]],[[3.4,-6.1],[4.55,-6.10],[5.1,-7.0],[4.6,-7.7],[3.5,-7.6]]),court('beacon',1.90,[[-5.75,-11.0],[-6.05,-12.5],[-4.8,-13.45],[-3.1,-13.15],[-1.45,-11.75],[-1.55,-10.25],[-3.15,-9.85],[-4.5,-10.05]],None,'#d0bfa0')]
  shelves=[court('west-natural',.93,[[-7.4,-1.8],[-6.95,-5.25],[-5.1,-7.95],[-4.3,-4.9],[-4.8,-2.1]],color='#7f916d'),court('foundry-lee',.95,[[5.55,1.9],[7.25,1.15],[7.3,-2.3],[6.6,-3.4],[5.55,-2.0]],color='#7f916d'),court('threshold-east',1.06,[[-1.2,-3.55],[-.35,-5.2],[-1.34,-6.2],[-2.3,-5.7],[-1.95,-3.7]],color='#7a906d'),court('threshold-west',1.05,[[-5.7,-3.75],[-4.15,-3.8],[-3.65,-4.75],[-5.25,-5.2],[-6.0,-4.75]],color='#7a906d'),court('academy-ridge',.72,[[-5.4,-7.4],[-3.7,-9.2],[-1.15,-10.25],[1.4,-8.4],[-.75,-7.1]],color='#839471'),court('climb-lee',1.48,[[.90,-5.4],[3.4,-5.3],[5.1,-7.0],[4.8,-9.1],[3.0,-10.6],[.2,-10.2],[.35,-7.9]],color='#839471'),court('upper-sky-backdrop',1.78,[[.05,-10.6],[2.55,-10.2],[4.75,-11.35],[3.25,-12.6],[.6,-13.0],[-.7,-11.95]],color='#839471'),court('beacon-ridge',1.52,[[-6.25,-10.95],[-6.2,-12.7],[-4.75,-13.85],[-2.6,-13.35],[-.3,-10.9],[-1.05,-9.4],[-3.85,-9.5]],color='#899873')]
  banks=[{'id':'academy','chain':[6,0,1],'width':.33,'toe':.15},{'id':'beacon','chain':[2,1,0,5],'width':.39,'toe':1.25}]
  yaw=.75;aim=[-1.0,-1.65];treePos=[[-6.7,-.2],[7.0,-2.6]];lamp=[2.55,6.25]
 # Explicit dock landing courts, no identical perimeter loop; approach
 # branch from one main course, preserving actual four route relationships.
 for id,q in [('oak-direct',docks['oak']),('workshop-direct',docks['workshop']),('oak-flank',scenic['oak']),('workshop-flank',scenic['workshop'])]:
  x,z,h=q;poly=[[x-.85,z-.6],[x+.52,z-.78],[x+.85,z-.1],[x+.43,z+.78],[x-.7,z+.55]];courts.append(court(id,h,poly))
 return {'villageOutline':O,'villageRadius':8.8,'villagePerch':perch,'villageStations':S,'villageRobot':robot,'villageQuackApproach':qa,'villageRobotApproach':ra,'villageDocks':docks,'villageScenicDocks':scenic,'villageCourts':courts,'villageLandShelves':shelves,'villageRoutes':routes,'banks':banks,'view':{'yaw':yaw,'aimX':aim[0],'aimZ':aim[1], 'pitch':.27,'distancePhone':6.2,'distanceDesktop':7.4,'eyeY':1.35},'treePos':treePos,'lamp':lamp,'main':main}
L={k:layout(k) for k in ['A','B']}
(R/'assets/world/spatial-village-layout.js').write_text('// Original authored whole island spatial alternatives. Editable: scripts/plan-spatial-village.py\nexport const SPATIAL_LAYOUTS='+json.dumps(L,separators=(',',':'))+';\nexport const spatialId=typeof location!==\'undefined\'?(new URLSearchParams(location.search).get(\'spatial\')===\'B\'?\'B\':\'A\'):(typeof process!==\'undefined\'&&process.env.SPATIAL_LAYOUT===\'B\'?\'B\':\'A\');\nexport const spatialLayout=SPATIAL_LAYOUTS[spatialId];\n')
for k,l in L.items():print(k,'main length',round(sum(math.dist(a[:2],b[:2]) for a,b in zip(l['main'],l['main'][1:])),2),'height',l['main'][-1][2], 'max grade',round(max(abs(a[2]-b[2])/math.dist(a[:2],b[:2]) for a,b in zip(l['main'],l['main'][1:])),3))
