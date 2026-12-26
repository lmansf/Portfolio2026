"""Rebake adult and independent calf into one common atlas; no extra runtime maps."""
from uv_bake import *
D=json.load(open(P/'cage.json'));base=np.full((SIZE,SIZE,3),255,np.uint8);norm=np.empty((SIZE,SIZE,3),np.uint8);norm[:]=[128,128,255];reports=[]
for i,name in enumerate(('adult','calf')):
 d=D[i];projected=np.load(P/(name+'-projected-cage.npz'))['new'];uv=chart_data(d);b,n,R=bake_body(d,projected,uv);base[i*256:(i+1)*256]=b[i*256:(i+1)*256];norm[i*256:(i+1)*256]=n[i*256:(i+1)*256];reports.append(R);(P/(name+'-bake-report.json')).write_text(json.dumps(R,indent=2));print(R,flush=True)
Image.fromarray(base).save(P/'family-albedo.png');Image.fromarray(norm).save(P/'family-normal.png');(P/'family-bake-report.json').write_text(json.dumps(reports,indent=2))
