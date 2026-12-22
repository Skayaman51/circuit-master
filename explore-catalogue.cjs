const fs=require('fs'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const cats=JSON.parse(fs.readFileSync('catalogue-candidates.json'));
let rng=12345;function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const D=[[0,-1],[1,0],[0,1],[-1,0]],pop=m=>((m&1)>0)+((m&2)>0)+((m&4)>0)+((m&8)>0);
function search(pieces,w,h,attempt=6000,minP=0,maxP=12,want=0){
 const N=w*h,by=Array.from({length:N},()=>[]),board=Array(N).fill(null),used=new Set,chosen=[];
 const neighbors=Array.from({length:N},(_,i)=>D.map(([dx,dy])=>{let x=i%w+dx,y=Math.floor(i/w)+dy;return x>=0&&x<w&&y>=0&&y<h?y*w+x:-1;}));
 for(const p of pieces){const seen=new Set;
 for(let f=0;f<(p.neutral?3:2);f++)for(let r=0;r<4;r++){
 const sh=E.shape(p,r,f),sig=JSON.stringify(sh);if(seen.has(sig))continue;seen.add(sig);
 const sw=Math.max(...sh.map(c=>c[0]))+1,hh=Math.max(...sh.map(c=>c[1]))+1;
 for(let y=0;y<=h-hh;y++)for(let x=0;x<=w-sw;x++){
 const cells=sh.map(([dx,dy,m,c])=>({i:(y+dy)*w+x+dx,m,c,id:p.id}));if(cells.some(a=>neighbors[a.i].some((n,d)=>n===-1&&(a.m&(1<<d)))))continue;
 const placement={id:p.id,x,y,r,f,cells,ends:cells.filter(a=>pop(a.m)===1).length};
 for(const a of cells)by[a.i].push(placement);
 }}}
 by.forEach(shuffle);let n=0,answer;
 function fits(p){if(used.has(p.id))return false;
 for(const a of p.cells){if(board[a.i])return false;for(let d=0;d<4;d++){const b=board[neighbors[a.i][d]];if(b&&!!(a.m&(1<<d))!==!!(b.m&(1<<((d+2)%4))))return false;}}return true;}
 function rec(ends){
 if(++n>attempt)return false;
 const i=board.indexOf(null);
 if(i===-1){if(!ends||ends%2||want&&ends!==want||chosen.length<minP||chosen.length>maxP)return false;
 const solution=chosen.map(({id,x,y,r,f})=>({id,x,y,r,f})).sort((a,b)=>a.id-b.id);
 const terminals=board.filter(a=>pop(a.m)===1).map(a=>({x:a.i%w,y:Math.floor(a.i/w),c:1}));
 const l={w,h,pieces:pieces.filter(p=>used.has(p.id)),solution,terminals,fixed:[],mode:'terminals',outline:false,id:301};
 if(E.validate(l,solution).won){answer=l;return true;}return false;}
 if(chosen.length>=maxP||ends>(want||8))return false;
 let options=by[i].filter(fits);
 for(let j=i+1;j<N;j++)if(!board[j]){const opts=by[j].filter(fits);if(opts.length<options.length)options=opts;if(!options.length)return false;if(options.length===1)break;}
 for(const p of options){used.add(p.id);chosen.push(p);for(const a of p.cells)board[a.i]=a;
 if(rec(ends+p.ends))return true;
 for(const a of p.cells)board[a.i]=null;chosen.pop();used.delete(p.id);if(n>attempt)return false;}
 return false;
 }rec(0);return answer;
}
function colorize(l){
 l=JSON.parse(JSON.stringify(l));const g=E.grid(l,l.solution).g;const seen=new Set,colors=new Map,pc=new Map;let col=0;
 for(const [k,a] of g){if(!a.m||seen.has(k))continue;col++;const queue=[a];seen.add(k);
 while(queue.length){const a=queue.pop();colors.set(E.key(a.x,a.y),col);pc.set(a.id,col);
 for(let d=0;d<4;d++)if(a.m&(1<<d)){const [dx,dy]=D[d],k=E.key(a.x+dx,a.y+dy);if(!seen.has(k)){seen.add(k);queue.push(g.get(k));}}}}
 for(const t of l.terminals)t.c=colors.get(E.key(t.x,t.y));
 for(const p of l.pieces){const c=pc.get(p.id)||1;for(const a of [...p.cells,...p.back])if(a[2])a[3]=c;}return l;
}
function sig(l){return JSON.stringify([l.w,l.h,l.solution]);}
if(require.main===module){
 let best;
 for(let i=0;i<cats.length;i++){
  const p=cats[i],found=[],seen=new Set;
  for(const [w,h,min,max] of [[3,2,2,3],[3,3,3,4],[4,3,3,5],[4,4,4,7],[5,4,5,8],[5,5,6,9],[6,5,7,10]])for(let j=0;j<5;j++){
   const l=search(p,w,h,1600,min,max);if(l&&!seen.has(sig(l))){found.push(l);seen.add(sig(l));}
  }
  const cover=new Set(found.flatMap(l=>l.pieces.map(p=>p.id))),counts=new Set(found.map(l=>l.terminals.length)),sizes=new Set(found.map(l=>l.w*l.h));
  const score=cover.size*10+counts.size*6+sizes.size*5+found.length;
  console.log(i,score,found.length,'pieces',cover.size,'circuits',Array.from(counts).map(x=>x/2),'sizes',Array.from(sizes));
  if(!best||score>best.score){best={i,score,p,found};fs.writeFileSync('catalogue-best.json',JSON.stringify(best));}
  if(score>=180&&cover.size===12&&counts.size>=3&&sizes.size>=6)break;
 }
}
module.exports={search,colorize,sig};
