import json,random,sys
from pathlib import Path
from itertools import product
# Reuse original generator's functions, without executing its final file write.
src=Path('generate.py').read_text().split('\nlevels=[make')[0]
exec(src)
def norm(cs):
 a=min(c[0] for c in cs);b=min(c[1] for c in cs)
 return sorted([[x-a,y-b,m,k] for x,y,m,k in cs],key=lambda c:(c[1],c[0]))
def mir(cs):return norm([[-x,y,(m&5)|((m&2)<<2)|((m&8)>>2),c] for x,y,m,c in cs])
def rot(cs):return norm([[-y,x,((m<<1)&15)|(m>>3),c] for x,y,m,c in cs])
def oldshape(p,r,f):
 cs=p['cells']
 if f==1:cs=norm([[-x,y,(m&5)|((m&2)<<2)|((m&8)>>2),c+1 if c%2 else c-1 if c else 0] for x,y,m,c in cs])
 if f==2:cs=[[x,y,0,0] for x,y,m,c in cs]
 for _ in range(r):cs=rot(cs)
 return cs
def alternative(cs,palette,r):
 # Permute connectivity: choose reciprocal internal edges, and exterior ports/ends.
 xy={(x,y) for x,y,_,_ in cs};order=list(sorted(xy,key=lambda v:(v[1],v[0])))
 opts={}
 for x,y in order:
  masks=[m for m in range(1,16) if m.bit_count() in (1,2)];r.shuffle(masks);opts[x,y]=masks
 done={}
 def search(j):
  if j==len(order):return True
  x,y=order[j]
  for m in opts[x,y]:
   if all(bool(m&(1<<d))==bool(done[q]&(1<<((d+2)%4))) for d,(dx,dy) in enumerate(DIR) if (q:=(x+dx,y+dy)) in done):
    done[x,y]=m
    if search(j+1):return True
    del done[x,y]
  return False
 search(0)
 colors={}
 for p in order:
  if p in colors:continue
  c=r.choice(palette);colors[p]=c;stack=[p]
  while stack:
   x,y=stack.pop()
   for d,(dx,dy) in enumerate(DIR):
    q=x+dx,y+dy
    if done[x,y]&(1<<d) and q in xy and q not in colors:colors[q]=c;stack.append(q)
 return [[x,y,done[x,y],colors[x,y]] for x,y in order]
def candidate(campaign,tier,seed,idx):
 r=random.Random(seed+3892)
 w,h=[(3,3),(4,4),(5,4),(5,5),(6,5)][tier]
 l=make([1,2,4,6,8][tier],w,h,seed)
 l['id']=idx;l['campaign']=campaign;l['number']=idx%100;l['difficulty']=['Initiation','Facile','Intermédiaire','Difficile','Expert'][tier]
 l['outline']=tier==0
 l['mode']=['full','full','partial','terminals','terminals'][tier]
 pal=sorted({t['c'] for t in l['terminals']})
 if campaign=='mono':
  for t in l['terminals']:t['c']=1
  pal=[1]
 for p,s in zip(l['pieces'],l['solution']):
  target=oldshape(p,s['r'],s['f'])
  # Undo rotation to represent the actual winning face; use only model palette.
  if campaign=='mono':target=[[x,y,m,1 if m else 0] for x,y,m,c in target]
  for _ in range((-s['r'])%4):target=rot(target)
  if s['f']==0:
   p['cells']=target;p['back']=alternative(mir(target),pal,r)
  elif s['f']==1:
   p['back']=target;p['cells']=alternative(mir(target),pal,r)
  else:
   p['cells']=alternative(target,pal,r);p['back']=alternative(mir(target),pal,r)
  # If the two conductive faces are identical under rotation, redraw.
  for _ in range(30):
   a=p['cells'];equiv=False
   for __ in range(4):
    if a==p['back']:equiv=True
    a=rot(a)
   if not equiv:break
   if s['f']==1:p['cells']=alternative(mir(p['back']),pal,r)
   else:p['back']=alternative(mir(p['cells']),pal,r)
 return l
def candidates():
 out=[]
 for c,start in [('color',100),('mono',200)]:
  for tier in range(5):
   for j in range(150):
    seed=731111+start*2000+tier*1000+j*7
    try:out.append({'tier':tier,'campaign':c,'seed':seed,'level':candidate(c,tier,seed,start+tier*2+1)})
    except Exception as e:print('skip',seed,e,file=sys.stderr)
 return out
if __name__=='__main__':Path('candidates.json').write_text(json.dumps(candidates(),separators=(',',':'),ensure_ascii=False))
