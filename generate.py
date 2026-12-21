"""Generate original, deterministic Circuit Master levels from complete solutions."""
import random,json
from pathlib import Path
DIR=[(0,-1),(1,0),(0,1),(-1,0)]
def make(idx,w,h,seed):
 r=random.Random(seed)
 # Hamiltonian path: serpentine with randomized orientation and endpoint backbites.
 path=[(x,y) for y in range(h) for x in (range(w) if y%2==0 else range(w-1,-1,-1))]
 for _ in range(w*h*25):
  if r.random()<.5:path.reverse()
  x,y=path[0]; n=[(x+dx,y+dy) for dx,dy in DIR if (x+dx,y+dy) in path[2:]]
  if n:
   j=path.index(r.choice(n));path=path[:j][::-1]+path[j:]
 # Partition contiguous path into modules, preferring straight blank modules.
 count=w*h; chunks=[]; p=0
 while p<count:
  left=count-p
  size=r.choice([2,3,3,4]) if left>4 else left
  if left-size==1:size+=1
  chunks.append(path[p:p+size]);p+=size
 # Some straight chunks can be neutral; no singleton circuits.
 blank=set()
 for j,ch in enumerate(chunks):
  if 0<j<len(chunks)-1 and len(ch)<=3 and (len({x for x,y in ch})==1 or len({y for x,y in ch})==1) and not any(abs(j-k)<=1 for k in blank):
   if r.random()<.65:blank.add(j)
 if len(blank)>2:blank=set(sorted(blank)[:2])
 # Assign two or three distinct circuit segments, distributing boundaries.
 active=[p for j,ch in enumerate(chunks) if j not in blank for p in ch]
 blankcells={p for j in blank for p in chunks[j]}
 groups=[]; cur=[]
 for p in path:
  if p in blankcells:
   if cur:groups.append(cur);cur=[]
  else:cur.append(p)
 if cur:groups.append(cur)
 # split long routes into different channels, even without blank modules.
 goal=2 if idx<=3 else 3
 while len(groups)<goal:
  j=max(range(len(groups)),key=lambda i:len(groups[i]))
  g=groups[j]
  if len(g)<4:break
  k=len(g)//2+r.choice([-1,0,1]);k=max(2,min(k,len(g)-2))
  groups[j:j+1]=[g[:k],g[k:]]
 cells={p:(0,0) for p in path}; terminals=[]
 for c,g in enumerate(groups,1):
  for i,p in enumerate(g):
   mask=0
   for q in g[max(0,i-1):i]+g[i+1:i+2]:
    mask|=1<<DIR.index((q[0]-p[0],q[1]-p[1]))
   cells[p]=(mask,c)
  terminals.extend([{'x':g[0][0],'y':g[0][1],'c':c},{'x':g[-1][0],'y':g[-1][1],'c':c}])
 # Native faces A/B mirror and swap channels 1<->2, 3<->4. Neutral has no traces.
 def flip(c):
  x,y,m,k=c;return [-x,y,((m&5)|((m&2)<<2)|((m&8)>>2)), (k+1 if k%2 else k-1) if k else 0]
 def norm(cs):
  a=min(c[0] for c in cs);b=min(c[1] for c in cs)
  return sorted([[x-a,y-b,m,k] for x,y,m,k in cs],key=lambda c:(c[1],c[0]))
 def rot(c):x,y,m,k=c;return [-y,x,((m<<1)&15)|(m>>3),k]
 pieces=[]; sol=[]
 for j,ch in enumerate(chunks):
  cs=[[x,y,*cells[x,y]] for x,y in ch]
  x=min(c[0] for c in cs);y=min(c[1] for c in cs)
  straight=len({a for a,b in ch})==1 or len({b for a,b in ch})==1
  face=2 if j in blank else r.choice([0,1])
  if face==2:
   # Design real alternative conductive faces for neutral solution pieces.
   cs=[]
   for i,(a,b) in enumerate(ch):
    m=0
    for q in ch[max(0,i-1):i]+ch[i+1:i+2]:m|=1<<DIR.index((q[0]-a,q[1]-b))
    cs.append([a,b,m,1])
  turn=r.randrange(4)
  base=norm(cs)
  for _ in range((-turn)%4):base=norm([rot(c) for c in base])
  if face==1:base=norm([flip(c) for c in base])
  pieces.append({'id':j,'cells':base,'neutral':straight})
  sol.append({'id':j,'x':x,'y':y,'r':turn,'f':face})
 # Fixed pieces for gentle onboarding; outlines on introductory levels.
 fixed=[]
 return {'id':idx,'name':['Premier courant','Polarité','Dérivation','Double liaison','Nœuds actifs','Réseau croisé','Flux complexe','Surcharge'][idx-1],
 'difficulty':['Initiation','Initiation','Facile','Facile','Intermédiaire','Intermédiaire','Avancé','Avancé'][idx-1],
 'w':w,'h':h,'pieces':pieces,'terminals':terminals,'solution':sol,'fixed':fixed,'outline':idx in (1,3,4),'mode':('full' if idx<=2 else 'outline' if idx<=4 else 'partial' if idx<=6 else 'terminals')}
levels=[make(i,w,h,20261219+i*823) for i,(w,h) in enumerate([(4,4),(4,4),(5,4),(5,4),(5,5),(5,5),(6,5),(6,5)],1)]
Path(__file__).with_name('levels.js').write_text('const LEVELS = '+json.dumps(levels,separators=(',',':'),ensure_ascii=False)+';\n',encoding='utf-8')
