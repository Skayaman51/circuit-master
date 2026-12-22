/* Circuit Master — pure game logic, no DOM or storage dependency. */
const Engine = (() => {
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 const key=(x,y)=>x+','+y;
 function shape(piece,r=0,f=0){
  let a=piece.cells.map(c=>c.slice());
  if(f===1&&piece.back) a=piece.back.map(c=>c.slice());
  else if(f===1) a=a.map(([x,y,m,c])=>[-x,y,(m&5)|((m&2)<<2)|((m&8)>>2),c?(c%2?c+1:c-1):0]);
  if(f===2)a=a.map(([x,y])=>[x,y,0,0]);
  for(let i=0;i<r;i++)a=a.map(([x,y,m,c])=>[-y,x,((m<<1)&15)|(m>>3),c]);
  let mx=Math.min(...a.map(c=>c[0])),my=Math.min(...a.map(c=>c[1]));
  return a.map(([x,y,m,c])=>[x-mx,y-my,m,c]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
 }
 function grid(level,states,skip=-1){
  const g=new Map();let error=false;
  for(const s of states){
   if(s.id===skip||s.x==null)continue;
   const p=level.pieces.find(p=>p.id===s.id);
   if(!p||s.f===2&&!p.neutral){error=true;continue;}
   for(const [x,y,m,c] of shape(p,s.r,s.f)){
    const X=x+s.x,Y=y+s.y,k=key(X,Y);
    if(X<0||Y<0||X>=level.w||Y>=level.h||g.has(k))error=true;
    else g.set(k,{x:X,y:Y,m,c,id:s.id});
   }
  }
  return {g,error};
 }
 function canPlace(level,states,s){
  if(!Number.isInteger(s.x)||!Number.isInteger(s.y))return false;
  return !grid(level,[...states.filter(a=>a.id!==s.id),s]).error;
 }
 function validate(level,states){
  const {g,error}=grid(level,states),term=new Map(level.terminals.map(t=>[key(t.x,t.y),t.c]));
  const bad=new Set(), lit=new Set(),seen=new Set();let connected=0;
  for(const [k,v] of g){
   const t=term.get(k),degree=dirs.reduce((n,_,i)=>n+((v.m>>i)&1),0);
   if(t?(v.c!==t||degree!==1):(v.c?degree!==2:degree!==0))bad.add(k);
   for(let i=0;i<4;i++){
    const [dx,dy]=dirs[i],x=v.x+dx,y=v.y+dy,n=g.get(key(x,y)),a=!!(v.m&(1<<i));
    if(n){const b=!!(n.m&(1<<((i+2)%4)));if(a!==b||(a&&v.c!==n.c)){bad.add(k);bad.add(key(x,y));}}
    else if(a&&(x<0||x>=level.w||y<0||y>=level.h))bad.add(k);
   }
  }
  for(const [k,v] of g){
   if(!v.c||seen.has(k))continue;
   const stack=[k],component=[],ends=[];let closed=true;
   seen.add(k);
   while(stack.length){
    const a=stack.pop(),u=g.get(a);component.push(a);
    if(bad.has(a))closed=false;
    if(term.get(a)===u.c)ends.push(a);
    for(let i=0;i<4;i++)if(u.m&(1<<i)){
     const [dx,dy]=dirs[i],b=key(u.x+dx,u.y+dy),n=g.get(b);
     if(!n||n.c!==u.c||!(n.m&(1<<((i+2)%4))))closed=false;
     else if(!seen.has(b)){seen.add(b);stack.push(b);}
    }
   }
   if(closed&&ends.length===2){connected++;component.forEach(a=>lit.add(a));}
   else if(closed)component.forEach(a=>bad.add(a));
  }
  // Only the clues shown in the separate challenge are mandatory.
  const goal=grid(level,level.solution).g;
  const clueKeys=new Set();
  for(const [k,a] of goal)if(level.mode==='full'||(level.mode==='partial'&&a.m&&((a.x+2*a.y+level.id)%3===0)))clueKeys.add(k);
  for(const k of clueKeys){const a=g.get(k),b=goal.get(k);if(a&&(a.m!==b.m||a.c!==b.c))bad.add(k);}
  if(level.outline)for(const [k,a] of g){
   const b=goal.get(k);if(!b)continue;
   for(const [dx,dy] of dirs){const nk=key(a.x+dx,a.y+dy),n=g.get(nk),t=goal.get(nk);
    if(n&&((a.id===n.id)!==(b.id===t?.id)))bad.add(k);
   }
  }
  const full=g.size===level.w*level.h;
  return {g,bad,lit,connected,full,won:!error&&full&&!bad.size&&connected===level.terminals.length/2&&states.length===level.pieces.length&&states.every(s=>s.x!=null)};
 }
 const hasTerminal=face=>face.some(([, ,m])=>m===1||m===2||m===4||m===8);
 // Start catalogue modules with their sole terminal visible, independently of the solution.
 const initial=level=>level.pieces.map(p=>level.fixed.includes(p.id)?{...level.solution.find(s=>s.id===p.id)}:{id:p.id,x:null,y:null,r:0,f:(level.campaign==='color'||level.campaign==='mono')&&p.back&&!hasTerminal(p.cells)&&hasTerminal(p.back)?1:0});
 return {shape,grid,canPlace,validate,initial,key};
})();
if(typeof module!=='undefined')module.exports=Engine;
