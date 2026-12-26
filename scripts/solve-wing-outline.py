import numpy as np,json,math
from pathlib import Path
def W(a):return math.atan2(math.sin(a),math.cos(a))
def sm(x,a,b):t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
A=math.atan2(-22.1,4.3); B=math.atan2(-10.1,-20.5)
def old(a):
 o=1+.096*math.cos(2*(a+.25))+.075*math.cos(3*(a-1.18))-.15*math.exp(-(W(a+.96)/.34)**2)-.067*math.exp(-(W(a-2.60)/.40)**2)
 hd=(8.4*math.exp(-(W(a-1.55)/1.07)**4)+2.6*math.exp(-(W(a-.16)/.63)**2)+1.7*math.exp(-(W(a-2.66)/.48)**2))*sm(abs(W(a-B)),.50,1)*sm(abs(W(a-A)),.50,1)
 sh=2.75*math.exp(-(W(a-A)/.50)**4)+2.65*math.exp(-(W(a+2.30)/.39)**4)*sm(abs(W(a-B)),.22,.48)
 return 11.2*o+hd+sh+5*(1-sm(abs(W(a-1.47)),.15,.41))
def G(a,p,w):return math.exp(-(W(a-p)/w)**2)

q=json.load(open('/tmp/wren-wing-dual-route-study.json'));routeA=np.array(q['A']);routeB=np.array(q['B']);
# Radius is display/landscape footprint, not an assertion every asset is solid.
slots=[('contact','Contact',[2,-3.65],1.5),('resume','Résumé',[-2.8,-3.35],1.6),('esports','Excel Esports',[2.5,3],1.7),('it','Zoo Admissions / IT',[18.4,11.9],2.2),('guest','Zoo Guest Engagement',[8,12.4],2.0),('okapi','Okapi forest',[-8.25,13],3.3),('bongo','Bongo glade (separate)',[-12,24],2.7),('hippo','Pygmy hippo forest pool',[9.75,24.6],2.8),('shoebill','Shoebill papyrus swamp',[8,2.8],2.2),('giraffe','Masai giraffe savanna',[26,30.75],4.0),('rhino','White rhino family grassland',[37,21.7],4.0),('elephant','Desert elephant dry scrub',[15.6,46],4.5),('cherry','Shared invasive cherry',[11.4,14],1.25),('crane','Crowned crane meadow',[-6.5,2.6],2.4),('marabou','Marabou stork water-edge',[21.94,15.55],2.25),('aldabra','Aldabra coastal shade / rock',[35.3,37.6],2.5),('duiker','Hidden bay duiker understory',[-4,21.3],1.6),('lever','Lever / landing shoulder',[15.8,13],.42)]
P=np.r_[routeA[::3],routeB[::3]][:,[0,2]];rad=np.ones(len(P))*1.65;P=np.r_[P,[[13.75,13],[15.8,13],[12.05142,2.34485],[-5.92562,14.93212],[1.67185,-8.59254],[-9.0249,-4.4464]],np.array([s[2]for s in slots])];rad=np.r_[rad,[1.65,.9,1.1,1.1,1.1,1.1],np.array([s[3]+.55 for s in slots])];N=1440;angles=np.linspace(-np.pi,np.pi,N,endpoint=False);R0=np.array([old(a)for a in angles]);E=[]
for a in angles:
 c,s=math.cos(a),math.sin(a);u=P[:,0]*c+P[:,1]*s;v=P[:,0]*(-s)+P[:,1]*c;mask=abs(v)<rad;E.append(max(0,float(np.max(np.where(mask,u+np.sqrt(np.maximum(0,rad**2-v**2)),0)))))
E=np.array(E);rb=np.array([r-5.0*sm(a,.1,.5)*(1-sm(a,2.45,2.9))for a,r in zip(angles,R0)]);R=np.maximum(rb,E);feathers=np.array([(1.5*G(a,.50,.06)+3.5*G(a,.76,.07)+4*G(a,1.01,.076)+3.5*G(a,1.26,.08)+3*G(a,1.53,.10))*sm(a,.26,.44)*(1-sm(a,1.72,2.02))for a in angles]);v=R+.65*feathers;area=lambda r:np.sum(r*np.roll(r,1))*np.sin(2*np.pi/N)/2
allp=np.r_[routeA,routeB][:,[0,2]];metrics=[]
for sid,label,p,rr in slots:
 d=float(np.linalg.norm(allp-p,axis=1).min());edge=float(np.interp(math.atan2(p[1],p[0]),angles,v)-math.hypot(*p));near=min((math.hypot(p[0]-q[2][0],p[1]-q[2][1])-rr-q[3] for q in slots if q[0]!=sid),default=999);metrics.append({'id':sid,'name':label,'p':p,'r':rr,'routeShoulderMargin':d-rr-.78,'edgeMarginRadial':edge-rr,'nearestOtherSlotMargin':near})
Rdict={'outlineArea':float(area(v)),'baselineOutlineArea':float(area(R0)),'roughClearArea':float(area(v)*655.33/763.44),'neighborsFacingDelta':float(max(abs(v-R0)[angles<0])),'sites':metrics,'angles':angles.tolist(),'radius':v.tolist()};Path('/tmp/wren-living-wing-welfare-outline.json').write_text(json.dumps(Rdict,indent=2));print(json.dumps({k:v for k,v in Rdict.items() if k not in ['angles','radius']},indent=2))
