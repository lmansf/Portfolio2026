from uv_bake import *
data=json.load(open(P/'cage.json'))[0];projected=np.load(P/'adult-projected-cage.npz')['new'];uv=chart_data(data);base,norm,R=bake_body(data,projected,uv);Image.fromarray(base).save(P/'adult-albedo.png');Image.fromarray(norm).save(P/'adult-normal.png');(P/'adult-bake-report.json').write_text(json.dumps(R,indent=2));print(R)
