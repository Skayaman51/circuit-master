const fs=require('fs'),vm=require('vm'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const old=vm.runInNewContext(fs.readFileSync('legacy-levels.js','utf8')+'\nLEVELS'),cand=JSON.parse(fs.readFileSync('candidates.json','utf8'));
const final=[...old],stats=[];
const names=['Étincelle','Premiers contacts','Embranchement','Relais','Convergence','Circuit caché','Tension','Dédale','Réseau secret','Haute tension'];
for(const c of ['color','mono'])for(let tier=0;tier<5;tier++){
 const options=[];const start=c==='color'?100:200;
 for(const entry of cand.filter(a=>a.campaign===c&&a.tier===tier)){
  const l=entry.level;if(!E.validate(l,l.solution).won)continue;
  if(l.pieces.length<3||l.pieces.length>12)continue;
  // reject an obviously useless face with an out-of-palette color, and indistinguishable faces.
  const pal=new Set(l.terminals.map(t=>t.c));if(l.pieces.some(p=>[...p.cells,...p.back].some(a=>a[3]&&!pal.has(a[3]))))continue;
  if(l.pieces.some(p=>Array.from({length:4},(_,r)=>JSON.stringify(E.shape(p,r,0))).includes(JSON.stringify(E.shape(p,0,1)))))continue;
  const s=solve(l,2,80000);if(s.count!==1||s.aborted)continue;
  options.push({l,s,seed:entry.seed});if(tier<2&&options.length>=16)break;
 }
 // Higher stages choose more branching; beginner stages avoid needlessly complex layouts.
 options.sort((a,b)=>a.s.nodes-b.s.nodes);
 const picked=tier<=1?options.slice(Math.min(1,Math.max(0,options.length-2)),Math.min(1,Math.max(0,options.length-2))+2):tier===3?options.slice(Math.max(0,Math.floor(options.length*.72)-1),Math.max(0,Math.floor(options.length*.72)-1)+2):options.slice(-2);
 if(picked.length<2){console.log('LOW',c,tier,options.length);process.exitCode=1;continue;}
 for(let j=0;j<2;j++){
  const {l,s,seed}=picked[j];l.id=start+tier*2+j+1;l.number=tier*2+j+1;l.name=names[l.number-1];
  // Partial clues depend on ID: verify again after assigning final ID.
  let check=solve(l,2,250000);if(check.count!==1||check.aborted){
   const replacement=options.find(o=>{if(picked.includes(o))return false;const l2={...o.l,id:l.id,number:l.number,name:l.name};const a=solve(l2,2,250000);return a.count===1&&!a.aborted;});
   if(!replacement){console.log('failed renumber',c,tier,j);process.exitCode=1;continue;}
   Object.assign(l,{...replacement.l,id:l.id,number:l.number,name:l.name});check=solve(l,2,250000);
  }
  l.verified=true;final.push(l);stats.push({id:l.id,campaign:c,tier,pieces:l.pieces.length,nodes:check.nodes,deadEnds:check.deadEnds,branches:check.branches});
  console.log(c,tier,l.id,l.pieces.length,check.nodes,check.branches);
 }
}
if(!process.exitCode){fs.writeFileSync('levels.js','const LEVELS = '+JSON.stringify(final)+';\n');fs.writeFileSync('verification.json',JSON.stringify(stats,null,2));}
