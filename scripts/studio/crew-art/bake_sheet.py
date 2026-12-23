from PIL import Image
import numpy as np
from pathlib import Path
import json
src=Image.open(Path(__file__).with_name('future-crew-master.png')).convert('RGBA')
# One imagegen atlas, sampled at each exact source bbox. Manual engine/torch pixel
# anchors taken from sheet; no creative repaint, only crop/resize/alpha sanitation.
settings={
'wren':dict(crop=(0,175,770,595),center=(380,438),scale=.295,jets=[(267,461),(550,457)],tip=(690,411)),
'google':dict(crop=(790,130,1460,608),center=(1080,490),scale=.36,jets=[(950,512),(1207,511)],tip=(1410,392)),
'claude':dict(crop=(1460,215,2172,550),center=(1780,482),scale=.34,jets=[(1613,501),(1942,499)],tip=(2141,405))
}
out=Path(__file__).resolve().parents[3]/'assets/world/loader'
for name,s in settings.items():
 crop=src.crop(s['crop']); arr=np.array(crop)
 arr[arr[:,:,3]<=12]=[0,0,0,0]
 crop=Image.fromarray(arr,'RGBA')
 # Pillow affine samples source relative to exact origin; 2x canonical canvas.
 x0,y0,_,_=s['crop'];ox,oy=s['center'];k=s['scale']
 output=crop.transform((280,212),Image.Transform.AFFINE,(1/k,0,ox-x0-112/k,0,1/k,oy-y0-164/k),resample=Image.Resampling.BICUBIC)
 # Avoid any magenta/green transparent fringes which are below the visible
 # threshold, without altering opaque original concept colors.
 arr=np.array(output);arr[arr[:,:,3]<=10]=[0,0,0,0];output=Image.fromarray(arr,'RGBA')
 dest=out/f'bot_{name}_future.webp';output.save(dest,quality=91,method=6,alpha_quality=100,exact=True)
 def anchor(p):return [round((p[0]-ox)*k/2,2),round((p[1]-oy)*k/2,2)]
 s['runtimeJets']=[anchor(p) for p in s['jets']];s['runtimeTip']=anchor(s['tip'])
 print(name,output.getbbox(),dest.stat().st_size,s['runtimeJets'],s['runtimeTip'])
(Path(__file__).with_name('anchors.json')).write_text(json.dumps(settings,indent=2))
