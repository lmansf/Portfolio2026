#!/usr/bin/env python3
"""Editable authoring plan: two coherent, physically distinct Data Island studies."""
import json,math
from pathlib import Path
R=Path(__file__).resolve().parent.parent
F={
 'CityHQ':[[.50,-1.35],.546,[.53,.57],1],
 'CityTowerA':[[-3.05,.50],.303,[.38,.38],.82],
 'CityTowerB':[[2.95,-.35],.458,[.52,.54],.84],
 'CityBlock1':[[-2.55,-1.75],.356,[.36,.36],1],
 'CityBlock2':[[-.60,-2.75],.284,[.34,.34],1],
 'CityBlock3':[[-1.45,-1.25],.372,[.52,.43],1],
 'CityBlock4':[[1.90,-2.50],.282,[.38,.38],.9],
 'CityBlock5':[[-1.60,-2.60],.314,[.39,.40],.92],
 'CityBlock6':[[2.75,-1.45],.306,[.39,.39],.95],
 'CityKiosk':[[2.05,1.90],.186,[.36,.36],1],
 'CityBillboard':[[-1.55,2.05],.54,[.58,.27],1]
}
docks={'oak':[-4.679562862474429,-6.88398503735908],'about':[8.419572218464577,4.148179483243524]}
scenic={'oak':[-8.077299870210588,5.490748788176859],'about':[-4.954526971452658,6.9727262164057455]}
def station(id,pos,ring,r=1):return {'id':id,'pos':pos,'ring':ring,'r':r}
def route(id,*p):return {'id':id,'p':list(p),'kind':'main' if id=='story' else 'dock' if 'dock' in id else 'support'}
def court(id,h,poly,kind='court'):return {'id':id,'h':h,'poly':poly,'kind':kind}
def p(x,z,h):return [x,z,h]
def layout(alt):
 # Keep physical HQ, its bridge to block3 and all four world flight anchors.
 # Both concepts begin with data sources and finish with the forecasting campus.
 perch=p(.2,7.25,0); gate=p(.18,5.18,0); fraud=p(.35,.04,.60 if alt=='A' else .38)
 cm=.60 if alt=='A' else .38
 d={k:[*v,] for k,v in F.items()}
 xy={'CityHQ':[.5,-1.35],'CityBlock3':[-1.45,-1.25],'CityTowerA':[-3.65,-1.75],'CityTowerB':[-3.25,-3.05],
 'CityBlock1':[-2.62,-1.27],'CityBlock2':[-.5,-3.35],'CityBlock4':[.65,-3.04],'CityBlock5':[-3.95,-2.7],
 'CityBlock6':[-1.85,-3.3],'CityKiosk':[-2.65,-.15],'CityBillboard':[-2.65,-4.70]}
 city={k:{'from':v[0],'to':xy[k],'r':v[1],'sy':v[3],'half':v[2]} for k,v in F.items()}
 st=[station('owl-park-pipeline',p(-3.7,5.65,0),p(-1.85,6.25,0),.97),
     station('roll-call',p(4.2,5.45,0),p(2.25,5.65,0),1),
     station('rfm',p(-6.75,2.1,cm),p(-4.80,2.00,cm),1.03),
     station('nowcast',p(-7.96,-.93,cm),p(-6.0,-.75,cm),1),
     station('patch-board',p(-6.55,-5.1,cm),p(-4.65,-5.10,cm),1.07)]
 park=p(7.55,-.70,1.38 if alt=='A' else 1.50); parkRing=p(5.65,-.70,park[2])
 source,field,rfm,now,patch=[s['ring'] for s in st]
 od=[*docks['oak'],cm];ad=[*docks['about'],.50 if alt=='A' else .38];os=[*scenic['oak'],cm];ass=[*scenic['about'],0]
 # Real coherent field/source pedestrian court, separate from elevated prediction.
 main=[perch,gate,p(.20,3.75,.10),p(.32,2.12,cm*.55),p(.35,.75,cm),fraud]
 if alt=='A':
  # Long east-facing approach along a terraced, green cut to northeast.
  # Forecast camera faces along the island, perpendicular to city-to-east axis.
  upper=1.38
  attendance=station('attendance',p(6.5,-4.30,upper),p(6.5,-2.30,upper),1.05)
  usl=station('usl',p(3.45,-7.20,upper),p(4.9,-6.0,upper),.96)
  main += [p(1.95,.30,cm),p(3.45,1.10,.75),p(4.80,1.70,.98),p(5.90,.65,1.21),parkRing,attendance['ring']]
  crest=[attendance['ring'],p(4.45,-3.20,upper),p(4.40,-4.85,upper),usl['ring']]
  upoly=[[4.6,1.6],[7.6,1.5],[9.0,-.5],[8.35,-5.2],[5.9,-7.8],[2.55,-8.45],[1.95,-6.4],[3.5,-4],[4.0,-1.1]]
  lowe=p(6.1,3.65,.58)
  docksRoute=[route('about-direct-dock',main[8],p(6.45,3.0,.68),p(7.35,3.55,.55),ad)]
 else:
  upper=1.50
  # Fold climbs north alongside city but remains separated by a green ridge.
  # A reveal after turning reorients visitors back toward the high park campus.
  attendance=station('attendance',p(4.55,-5.70,upper),p(6.45,-5.70,upper),1.05)
  usl=station('usl',p(7.7,1.0,upper),p(6.0,1.0,upper),.96)
  main += [p(1.85,-.02,cm),p(2.52,-1.8,.48),p(3.10,-3.52,.70),p(2.65,-5.30,.94),p(2.70,-7.20,1.18),p(4.00,-8.05,1.36),p(5.90,-7.90,upper),attendance['ring']]
  crest=[attendance['ring'],p(6.10,-3.75,upper),p(5.70,-2.15,upper),parkRing,usl['ring']]
  upoly=[[2.4,-8.4],[5.6,-8.7],[7.8,-6.0],[8.8,-2.0],[9.0,1.85],[6.50,2.75],[4.30,1.9],[4.3,-2.0],[4.3,-4.9]]
  docksRoute=[route('about-direct-dock',field,p(2.35,3.55,.08),p(4.60,3.42,.15),p(6.10,3.90,.20),p(7.45,3.58,.30),ad)]
 st += [attendance,usl]
 routes=[route('story',*main),route('forecast-campus',*crest),
 route('source-field',p(.2,6.43,0),p(1.65,6.55,0),field),
 route('source-intake',p(.2,6.43,0),p(-1.10,6.4,0),source),
 route('inner-city',fraud,p(-1.12,.93,cm),p(-3.55,1.55,cm),rfm),
 route('city-observatory',rfm,p(-5.10,.55,cm),now),
 route('security-quarter',now,p(-5.65,-2.2,cm),p(-5.30,-3.72,cm),patch),
 route('oak-direct-dock',patch,p(-4.80,-6.02,cm),od),
 route('oak-scenic-dock',rfm,p(-5.10,3.4,cm),p(-6.55,4.4,cm),os),
 route('about-scenic-dock',source,p(-1.9,7.50,0),p(-3.55,7.55,0),ass),*docksRoute]
 if alt=='A':pass
 # True shelf boundaries and narrow planted shoulders, not broad flood-painted flat plazas.
 courts=[court('field-observation',0,[[1.0,4.5],[3.3,4.25],[5.65,4.72],[5.35,6.35],[3.4,7.35],[1.25,7.0]]),
 court('intake',0,[[-5.2,4.8],[-2.2,4.75],[-1.30,5.55],[-1.2,7.55],[-5.50,7.7],[-5.75,6.0]]),
 court('arrival',0,[[-1.7,4.8],[1.75,4.8],[1.5,7.8],[-1.2,8.2]]),
 court('processing-city',cm,[[-4.6,1.2],[-1.7,1.2],[1.7,.7],[1.95,-3.55],[.75,-4.75],[-3.40,-5.3],[-4.85,-4.0]]),
 court('analyst-quarter',cm,[[-8.9,-1.9],[-8.4,-4.5],[-6.9,-6.45],[-4.25,-6.45],[-4.55,-3.0],[-4.9,2.1],[-5.8,3.5],[-7.4,3.55],[-8.75,1.25]]),
 court('forecast-campus',upper,upoly)]
 if alt=='A': shelves=[court('central-leeward',.78,[[-4.6,2.3],[-3.95,3.8],[-2.1,4.4],[-.65,3.9],[-.85,2.2],[-2.5,1.8]],'green'),court('estuary-cut',.92,[[1.6,-2.1],[2.55,-1.45],[3.25,-.45],[4.2,-.8],[4.75,-2.5],[4,-4.1],[2.35,-4.8],[1.65,-3.75]],'green')]
 else:shelves=[court('central-leeward',.80,[[-4.6,2.3],[-3.8,3.7],[-2.2,4.4],[-.65,3.8],[-.85,2.2],[-2.5,1.8]],'green'),court('east-ridge-screen',1.0,[[3.4,-1.45],[4.3,-1.6],[5.1,-2.45],[4.75,-4.5],[3.9,-5.35],[3.85,-3.35]],'green'),court('field-lookout',.55,[[5.6,3.1],[6.2,2.4],[7.3,2.65],[7.9,3.45],[6.9,4.35]],'green')]
 return {'id':alt,'name':'Watershed Ascent' if alt=='A' else 'Signal Fold','perch':perch,'gate':gate,'fraud':fraud,'cityLevel':cm,'city':city,'stations':st,'park':park,'parkRing':parkRing,'docks':{'oak':od,'about':ad},'scenicDocks':{'oak':os,'about':ass},'main':main,'courts':courts,'shelves':shelves,'routes':routes}
out={k:layout(k) for k in ['A','B']}
(R/'assets/world/data-estuary-plan.js').write_text('// Editable original layout: scripts/plan-data-estuary.py\nexport const DATA_ESTUARY_PLANS = '+json.dumps(out,separators=(',',':'))+';\nexport const dataEstuaryId=typeof location!==\'undefined\'?new URLSearchParams(location.search).get(\'dataEstuary\'):(typeof process!==\'undefined\'?process.env.DATA_ESTUARY:null);\nexport const dataEstuary=DATA_ESTUARY_PLANS[dataEstuaryId]||null;\n')
(R/'scripts/data-estuary-plan.json').write_text(json.dumps(out,indent=2))
for k,v in out.items(): print(k,v['name'],'story length',sum(math.dist(a[:2],b[:2]) for a,b in zip(v['main'],v['main'][1:])), 'height',v['main'][-1][2])
