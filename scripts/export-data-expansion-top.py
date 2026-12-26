#!/usr/bin/env python3
"""Convert offline native surface studies to compact JSON for the shared closure generator."""
import pathlib, json,sys, numpy as np
p=pathlib.Path('/tmp/wren-data-expansion-study')
for a in sys.argv[1:] or ['A','B']:
 q=np.load(p/(a+'-native-top.npz'))
 # xz-grid original winding is down; actual ground top faces must point up.
 v=q['vertices'];f=q['faces'][:,[0,2,1]]
 # Compact unused raster points to avoid needless GPU vertex storage.
 used=np.unique(f); ii=np.zeros(len(v),dtype=np.int64);ii[used]=np.arange(len(used));f=ii[f];v=v[used]
 (p/(a+'-top.json')).write_text(json.dumps({'vertices':v.tolist(),'faces':f.tolist()},separators=(',',':')))
