"""Original catalogue: each path has 1 terminal or two external ports; no borrowed layouts."""
import random,json
from pathlib import Path
D=[(0,-1),(1,0),(0,1),(-1,0)]
# Deliberately varied silhouettes (2–5 cells), including five-cell shapes.
SHAPES=[
('Pulse',[(0,0),(1,0)]),
('Arc',[(0,0),(0,1),(1,1)]),
('Relais',[(0,0),(1,0),(2,0)]),
('Virage',[(0,0),(1,0),(2,0),(2,1)]),
('Écho',[(0,0),(1,0),(1,1),(2,1)]),
('Delta',[(0,0),(1,0),(0,1),(1,1)]),
('Antenne',[(0,0),(0,1),(0,2),(1,2),(2,2)]),
('Onde',[(0,0),(1,0),(2,0),(3,0)]),
('Pont',[(0,0),(0,1),(1,1),(2,1),(2,0)]),
('Flux',[(0,0),(1,0),(2,0),(2,1),(3,1)]),
('Bifurque',[(0,0),(1,0),(2,0),(1,1)]),
('Nexus',[(0,0),(0,1),(1,1),(1,2),(2,2)])]
def norm(a):
 x=min(c[0] for c in a);y=min(c[1] for c in a)
 return sorted([[i-x,j-y,m,c] for i,j,m,c in a],key=lambda t:(t[1],t[0]))
def rot(a):return norm([[-y,x,((m<<1)&15)|(m>>3),c] for x,y,m,c in a])
def variants(a):
 for i in range(4): yield a;a=rot(a)
def faces(shape,term,r):
 # enumerate simple paths through all or most of the piece, including blanks
 S=set(shape); paths=[]
 def visit(p):
  if len(p)>=max(2,len(S)-1):paths.append(p[:])
  for dx,dy in D:
   q=(p[-1][0]+dx,p[-1][1]+dy)
   if q in S and q not in p:visit(p+[q])
 for p in shape:visit([p])
 options=[]
 for p in paths:
  ext=lambda q:[i for i,(dx,dy) in enumerate(D) if (q[0]+dx,q[1]+dy) not in S]
  for a in ([-1] if term else ext(p[0])):
   for b in ext(p[-1]):
    masks={q:0 for q in S}
    for q,t in zip(p,p[1:]):
     d=D.index((t[0]-q[0],t[1]-q[1]));masks[q]|=1<<d;masks[t]|=1<<((d+2)%4)
    if a>=0:masks[p[0]]|=1<<a
    masks[p[-1]]|=1<<b
    options.append(norm([[*q,m,1 if m else 0] for q,m in masks.items()]))
 return r.choice(options)
def catalogue(seed):
 r=random.Random(seed);pieces=[]
 for i,(name,sh) in enumerate(SHAPES):
  terminal=i<8;fa=terminal and i%3!=1;fb=terminal and not fa
  a=faces(sh,fa,r);b=faces([(-x,y) for x,y in sh],fb,r)
  for _ in range(50):
   if b not in list(variants(a)):break
   b=faces([(-x,y) for x,y in sh],fb,r)
  if b in list(variants(a)):raise ValueError('equivalent')
  pieces.append(dict(id=i,name=name,cells=a,back=b,neutral=i in (0,2,7)))
 return pieces
if __name__=='__main__':
 Path('catalogue-candidates.json').write_text(json.dumps([catalogue(i+730221) for i in range(30)]))
