"""Measured adult barrel high-frequency normal texture diagnostic. Pass prior PNG path."""
from uv_bake import *
import sys
D=json.load(open(P/'cage.json'))[0];a=chart_data(D);O,W,C,E,deg,hit=raster(a[1],a[0]);F=np.asarray(D['I']).reshape(-1,3);xyz=np.load(P/'adult-projected-cage.npz')['new'];y,x=np.where(O>=0);Q=np.sum(xyz[F[O[y,x]]]*W[y,x,:,None],axis=1);mask=np.zeros((512,512),bool);mask[y,x]=(Q[:,2]>-.45)&(Q[:,2]<.08)&(Q[:,1]>.47)&(Q[:,1]<.90)&np.isin(C[y,x],[0,2]);mask=ndimage.binary_erosion(mask,iterations=2);old=np.asarray(Image.open(sys.argv[1])).astype(float)/127.5-1;new=np.asarray(Image.open(P/'family-normal.png')).astype(float)/127.5-1;out={}
for name,a in [('old',old),('new',new)]:
 smooth=ndimage.gaussian_filter(a,(2.0,2.0,0));hi=(a-smooth)[mask];out[name]={'highFrequencyNormalRMS':float(np.sqrt(np.mean(hi[:,:2]**2))), 'interiorBarrelPixelCount':int(mask.sum())}
out['reduction']=1-out['new']['highFrequencyNormalRMS']/out['old']['highFrequencyNormalRMS'];print(out);(P/'adult-grain-report.json').write_text(json.dumps(out,indent=2))
