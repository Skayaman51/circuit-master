const fs=require('fs'),vm=require('vm'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const old=vm.runInNewContext(fs.readFileSync('levels_v12.js','utf8')+'\nLEVELS'),cand=JSON.parse(fs.readFileSync('candidates_v13.json','utf8'));
const final=old.filter(l=>!l.campaign),stats=[];
const names=[['Contact','Impulsion','Fil conducteur','Lueur','Démarrage','Petit relais','Courant doux','Première boucle'],['Jonction','Double flux','Connexion','Traverse','Pont','Raccord','Résonance','Synchronisation'],['Dérivation','Impasse','Signal perdu','Oscillation','Voies croisées','Équilibre','Matrice','Ondulation'],['Enchevêtrement','Réseau fantôme','Point aveugle','Tension cachée','Labyrinthe','Nœud électrique','Interférence','Circuit secret'],['Surtension','Champ complexe','Ligne de fuite','Réseau fractal','Zone critique','Paradoxe','Ultime relais','Maître du circuit']];
const signature=l=>JSON.stringify([l.w,l.h,l.terminals,l.pieces.map(p=>[p.cells,p.back,p.neutral])]);
const seen=new Set(old.map(signature));
for(const c of ['color','mono'])for(let tier=0;tier<5;tier++){
 const start=c==='color'?100:200,options=[];
 for(const l of old.filter(l=>l.campaign===c&&Math.floor((l.number-1)/2)===tier)){final.push({...l,number:tier*10+(l.number-1)%2+1});}
 for(const {level:l} of cand.filter(a=>a.campaign===c&&a.tier===tier)){
  if(seen.has(signature(l))||!E.validate(l,l.solution).won||l.pieces.length<3||l.pieces.length>12)continue;
  const pal=new Set(l.terminals.map(t=>t.c));if(l.pieces.some(p=>[...p.cells,...p.back].some(a=>a[3]&&!pal.has(a[3]))))continue;
  if(l.pieces.some(p=>Array.from({length:4},(_,r)=>JSON.stringify(E.shape(p,r,0))).includes(JSON.stringify(E.shape(p,0,1)))))continue;
  const s=solve(l,2,80000);if(s.count!==1||s.aborted)continue;
  options.push({l,s});if(options.length>=35)break;
 }
 options.sort((a,b)=>a.s.nodes-b.s.nodes);if(tier>=3)options.reverse();
 let j=0;
 for(const {l} of options){
  if(j===8)break;
  const x={...l,id:start+11+tier*8+j,number:tier*10+3+j,name:names[tier][j],verified:true};
  const s=solve(x,2,250000);if(s.count!==1||s.aborted||seen.has(signature(x)))continue;
  final.push(x);seen.add(signature(x));stats.push({id:x.id,campaign:c,tier,pieces:x.pieces.length,nodes:s.nodes,branches:s.branches});j++;
 }
 console.log(c,tier,j,'new /',options.length,'candidates');if(j!==8)throw Error('Missing candidates');
}
fs.writeFileSync('levels.js','const LEVELS = '+JSON.stringify(final)+';\n');fs.writeFileSync('verification.json',JSON.stringify(stats,null,2));
