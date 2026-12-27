"""Offline orthographic display of actual native camera triangles, not gameplay."""
import json, math, sys
from PIL import Image,ImageDraw,ImageFont
P=json.load(open(sys.argv[1]))['diagram']
W,H=1600,900
im=Image.new('RGB',(W,H),'#16272c');d=ImageDraw.Draw(im)
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(size,b=False):return ImageFont.truetype(BOLD if b else FONT,size)
def rect(box,fill='#20373b',outline='#385257'):d.rounded_rectangle(box,12,fill,outline,2)
def text(x,y,s,size=17,fill='#dbe7de',bold=False):d.text((x,y),s,font=font(size,bold),fill=fill)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def cross(a,b):return(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def unit(a):
 z=math.sqrt(dot(a,a));return tuple(x/max(z,.00001) for x in a)
def srgb(v):
 v=min(max(v,0),1);return int(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055))
def diagram(m,box,view=(.68,.49,1.0)):
 vx=unit(view);rx=unit(cross((0,1,0),vx));uy=cross(vx,rx)
 pos=m['pos'];col=m['color'];verts=list(zip(pos[0::3],pos[1::3],pos[2::3]))
 q=[(dot(v,rx),dot(v,uy),dot(v,vx)) for v in verts]
 x0,y0,x1,y1=box;loX,hiX=min(v[0] for v in q),max(v[0] for v in q);loY,hiY=min(v[1] for v in q),max(v[1] for v in q);s=min((x1-x0)/max(hiX-loX,.01),(y1-y0)/max(hiY-loY,.01))
 cx=(x0+x1)/2-(loX+hiX)*s/2;cy=(y0+y1)/2+(loY+hiY)*s/2
 polys=[]
 for k in range(0,len(q),3):
  a,b,c=verts[k:k+3];n=unit(cross(sub(b,a),sub(c,a)))
  if dot(n,vx)<-.01: continue
  light=.54+.46*max(0,dot(n,unit((-.4,1.0,.65))));shade=tuple(srgb(sum(col[(k+j)*3+i] for j in range(3))/3*light) for i in range(3))
  pp=[(cx+x*s,cy-y*s) for x,y,z in q[k:k+3]]
  polys.append((sum(q[k+j][2] for j in range(3))/3,pp,shade))
 for depth,pp,c in sorted(polys,key=lambda x:x[0]):d.polygon(pp,fill=c)
text(39,22,'CREW WORKYARD',33,'#f3d4a0',True);text(39,65,'FIELD CAMERA ENGINEERING • THREE OPTICAL BRIEFS',19,'#a9d4c9',True)
text(1040,28,'OFFLINE NATIVE GEOMETRY',23,'#e6c99b',True);text(1040,61,'Not a gameplay screenshot • art score pending',15,'#b0cac7')
titles=[('WIDE TRAIL','Wide lens, IR bank and motion trigger'),('CANOPY','Long optic, open rain hood and angle bracket'),('MACRO','Close-focus optic and emitter ring')]
for i,(m,(title,desc)) in enumerate(zip(P,titles)):
 x=38+i*512;rect((x,108,x+500,424));text(x+19,120,title,19,'#f0d4a3',True);diagram(m['finished'],(x+44,155,x+461,380));text(x+20,393,desc,15)
text(39,445,'ASSEMBLY SEQUENCE',23,'#f3d4a0',True);text(340,449,'Actual parts (shown separately) • Wren: layout & fasten  /  Claude: assemble & wire  /  Google: inspect & test',16,'#bcd8d1')
names=['Datum cradle','Riveted chassis','Power cassette','Circuit + flex PCB','Sensor + ribbon','Bayonet + rear optic','Wide optical stack','Gasket + armor','IR bank + PIR','Hinge + field mount'];roles=[0,1,0,1,2,1,1,1,2,0];rc=['#a8e4d5','#f7b967','#bfa8f4'];rname=['WREN','CLAUDE','GOOGLE']
for i,m in enumerate(P[0]['parts']):
 x=38+(i%5)*307;y=484+(i//5)*185;rect((x,y,x+295,y+173))
 text(x+11,y+8,f'{i+1:02d}  {names[i]}',15,'#e2e8da',True);text(x+12,y+147,rname[roles[i]],13,rc[roles[i]],True);diagram(m,(x+31,y+34,x+264,y+143),(.65,.48,1.0))
text(40,866,'The build is procedural and illustrative. Three choices preserve the shared chassis but select distinctive optics and targets.',15,'#afc6c2')
im.save(sys.argv[2])
