from generate_v12 import candidate
from pathlib import Path
import json
out=[]
for mode,start in [('color',100),('mono',200)]:
 for tier in range(5):
  for j in range(160):
   seed=8927000+start*10000+tier*10000+j*17
   try: out.append(dict(tier=tier,campaign=mode,seed=seed,level=candidate(mode,tier,seed,start+11+tier*8)))
   except Exception: pass
Path('candidates_v13.json').write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False))
