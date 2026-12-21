/* Exhaustive uniqueness solver. Identical rotations of the same visible face are deduplicated.
   Different labelled-piece placements count as different solutions. */
const E=require('./engine.js');
const D=[[0,-1],[1,0],[0,1],[-1,0]],pop=m=>((m&1)>0)+((m&2)>0)+((m&4)>0)+((m&8)>0);
function solve(l,limit=2,maxNodes=250000){
 const w=l.w,h=l.h,N=w*h, goal=E.grid(l,l.solution).g, terms=new Map(l.terminals.map(t=>[t.y*w+t.x,t.c]));
 const targets=Array.from({length:N},(_,i)=>goal.get(E.key(i%w,Math.floor(i/w))));
 const byCell=Array.from({length:N},()=>[]),byPiece=l.pieces.map(()=>[]),all=[];
 const neighbors=Array.from({length:N},(_,i)=>D.map(([dx,dy])=>{let x=i%w+dx,y=Math.floor(i/w)+dy;return x>=0&&x<w&&y>=0&&y<h?y*w+x:-1;}));
 const clue=i=>l.mode==='full'||(l.mode==='partial'&&targets[i].m&&((targets[i].x+2*targets[i].y+l.id)%3===0));
 function compatible(a,b,d){
  const aa=!!(a.m&(1<<d)),bb=!!(b.m&(1<<((d+2)%4)));
  if(aa!==bb||(aa&&a.c!==b.c))return false;
  return !l.outline||((a.pid===b.pid)===(targets[a.i].id===targets[b.i].id));
 }
 for(let pi=0;pi<l.pieces.length;pi++){
  const p=l.pieces[pi],seen=new Set();
  for(let f=0;f<(p.neutral?3:2);f++)for(let r=0;r<4;r++){
   const sh=E.shape(p,r,f),sig=JSON.stringify(sh);if(seen.has(sig))continue;seen.add(sig);
   const sw=Math.max(...sh.map(c=>c[0]))+1,shh=Math.max(...sh.map(c=>c[1]))+1;
   for(let y=0;y<=h-shh;y++)for(let x=0;x<=w-sw;x++){
    let cells=sh.map(([dx,dy,m,c])=>({i:(y+dy)*w+x+dx,m,c,pid:pi})),own=new Map(cells.map(c=>[c.i,c])),ok=true;
    for(const a of cells){
     const t=terms.get(a.i);
     if(t?(a.c!==t||pop(a.m)!==1):(a.c?pop(a.m)!==2:a.m!==0)){ok=false;break;}
     if(clue(a.i)&&(a.m!==targets[a.i].m||a.c!==targets[a.i].c)){ok=false;break;}
     for(let d=0;d<4;d++){
      const n=neighbors[a.i][d],b=own.get(n);
      if(n===-1&&(a.m&(1<<d))||b&&!compatible(a,b,d)||l.outline&&n!==-1&&((targets[a.i].id===targets[n].id)!==!!b)){ok=false;break;}
     }
     if(!ok)break;
    }
    if(!ok)continue;
    const c={pi,cells,s:{id:p.id,x,y,r,f}};all.push(c);byPiece[pi].push(c);for(const a of cells)byCell[a.i].push(c);
   }
  }
 }
 const board=Array(N).fill(null),used=Array(l.pieces.length).fill(false),chosen=[],solutions=[];let nodes=0,deadEnds=0,aborted=false,branches=0;
 function fits(c){
  if(used[c.pi])return false;
  for(const a of c.cells){
   if(board[a.i])return false;
   for(let d=0;d<4;d++){const b=board[neighbors[a.i][d]];if(b&&!compatible(a,b,d))return false;}
  }return true;
 }
 function rec(){
  if(solutions.length>=limit||aborted)return;
  if(++nodes>maxNodes){aborted=true;return;}
  if(chosen.length===l.pieces.length){const states=chosen.map(c=>c.s);if(E.validate(l,states).won)solutions.push(states);else deadEnds++;return;}
  let best=null;
  for(let i=0;i<N;i++)if(!board[i]){const a=byCell[i].filter(fits);if(!a.length){deadEnds++;return;}if(!best||a.length<best.length)best=a;if(best.length===1)break;}
  if(best?.length>1)for(let i=0;i<used.length;i++)if(!used[i]){const a=byPiece[i].filter(fits);if(!a.length){deadEnds++;return;}if(a.length<best.length)best=a;if(best.length===1)break;}
  if(!best){deadEnds++;return;}
  if(best.length>1)branches++;
  for(const c of best){used[c.pi]=true;for(const a of c.cells)board[a.i]=a;chosen.push(c);rec();chosen.pop();for(const a of c.cells)board[a.i]=null;used[c.pi]=false;if(aborted||solutions.length>=limit)return;}
 }
 rec();return {count:solutions.length,aborted,nodes,deadEnds,branches,candidates:all.length,solutions};
}
module.exports={solve};
