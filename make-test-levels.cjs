const {search,colorize,sig}=require('./explore-catalogue.cjs'),{solve}=require('./solver.cjs'),E=require('./engine.js'),fs=require('fs');
const {p:pieces,found}=JSON.parse(fs.readFileSync('catalogue-best.json'));
const pool=[...found];let seen=new Set(pool.map(sig));
for(const [w,h,min,max] of [[3,3,3,4],[4,3,3,5],[4,4,4,6],[5,4,5,7],[5,5,6,9],[6,5,7,10]])for(let j=0;j<20;j++){
 const l=search(pieces,w,h,1500,min,max);if(l&&!seen.has(sig(l))){pool.push(l);seen.add(sig(l));}
}
console.log('pool',pool.length);
const old=require('vm').runInNewContext(fs.readFileSync('levels_v13.js','utf8')+'\nLEVELS');
const levels=[],report=[],used=new Set();
const tiers=['Initiation','Facile','Intermédiaire','Difficile','Expert'];
const names=['Premier contact','Impulsion','Les contours','Double liaison','Tracé caché','Onde continue','Signal partiel','Dérivation','Connexion secrète','Haute tension'];
// Ignore rotations/reflections of whole board with same visible traces and piece identity.
function fingerprint(l){
 const g=E.grid(l,l.solution).g;let a=[...g.values()].map(q=>[q.x,q.y,q.m,q.id]);const sig=[];
 function normal(a){let x=Math.min(...a.map(q=>q[0])),y=Math.min(...a.map(q=>q[1]));return a.map(q=>[q[0]-x,q[1]-y,q[2],q[3]]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);}
 for(let flip=0;flip<2;flip++){for(let r=0;r<4;r++){sig.push(JSON.stringify(normal(a)));a=a.map(([x,y,m,id])=>[-y,x,((m<<1)&15)|(m>>3),id]);}a=a.map(([x,y,m,id])=>[-x,y,(m&5)|((m&2)<<2)|((m&8)>>2),id]);}
 return sig.sort()[0];
}
for(const mode of ['color','mono'])for(let tier=0;tier<5;tier++){
 const wanted=[[9,12],[12,16],[16,20],[20,25],[25,30]][tier];
 for(let j=0;j<2;j++){
 const id=(mode==='color'?300:400)+tier*2+j+1,options=[];
 for(const raw of pool){
  if(!wanted.includes(raw.w*raw.h)||used.has(fingerprint(raw)))continue;
  const l=mode==='color'?colorize(raw):JSON.parse(JSON.stringify(raw));Object.assign(l,{id,campaign:mode,number:tier*2+j+1,difficulty:tiers[tier],name:names[tier*2+j],outline:tier<2,mode:['full','outline','full','partial','terminals'][tier]});
  if(!E.validate(l,l.solution).won)continue;
  const s=solve(l,2,20000);if(s.count!==1||s.aborted)continue;
  options.push({l,s,raw});
 }
 options.sort((a,b)=>{const aScore=Math.abs(a.s.nodes-[6,9,10,20,45][tier])+(mode==='color'&&a.l.terminals.length===2?10:0)+(tier===4&&j===1&&a.l.terminals.length!==6?100:0),bScore=Math.abs(b.s.nodes-[6,9,10,20,45][tier])+(mode==='color'&&b.l.terminals.length===2?10:0)+(tier===4&&j===1&&b.l.terminals.length!==6?100:0);return aScore-bScore;});
 if(!options.length)throw Error('Missing '+mode+tier+j);
 const {l,s,raw}=options[0];used.add(fingerprint(raw));levels.push(l);report.push({id,mode,tier,nodes:s.nodes,branches:s.branches,pieces:l.pieces.length,circuits:l.terminals.length/2});console.log(report.at(-1));
 }}
fs.writeFileSync('catalogue.js','const CATALOGUE = '+JSON.stringify(pieces)+';\n');
fs.writeFileSync('levels.js','const LEVELS = '+JSON.stringify([...levels,...old.map(l=>({...l,campaign:'wizard'}))])+';\n');fs.writeFileSync('verification-v14.json',JSON.stringify(report,null,2));
