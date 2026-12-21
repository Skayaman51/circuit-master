const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const L=vm.runInNewContext(fs.readFileSync(__dirname+'/levels.js','utf8')+'\nLEVELS');
assert.equal(L.filter(l=>l.campaign==='color').length,50);assert.equal(L.filter(l=>l.campaign==='mono').length,50);
for(const l of L.filter(l=>l.campaign)){
 assert(E.validate(l,l.solution).won);
 const allowed=new Set(l.terminals.map(t=>t.c));if(l.campaign==='mono')assert.equal(allowed.size,1);
 for(const p of l.pieces){
  assert(p.back);
  for(let f=0;f<2;f++)for(let r=0;r<4;r++)assert(E.shape(p,r,f).every(c=>!c[3]||allowed.has(c[3])));
  assert(!Array.from({length:4},(_,r)=>JSON.stringify(E.shape(p,r,0))).includes(JSON.stringify(E.shape(p,0,1))));
 }
 const result=solve(l,2,250000);assert.equal(result.aborted,false);assert.equal(result.count,1,'unique '+l.id);
 console.log('Unique',l.id,'nodes',result.nodes,'branches',result.branches);
}
// Generic monochrome network accepts a different pairing when it is permitted by a challenge.
const p={id:0,cells:[[0,0,2,1],[1,0,8,1]],back:[[0,0,2,1],[1,0,8,1]],neutral:false};
const q={...p,id:1};
const l={w:2,h:2,mode:'terminals',outline:false,pieces:[p,q],fixed:[],terminals:[{x:0,y:0,c:1},{x:1,y:0,c:1},{x:0,y:1,c:1},{x:1,y:1,c:1}],solution:[{id:0,x:0,y:0,r:0,f:0},{id:1,x:0,y:1,r:0,f:0}]};
assert(E.validate(l,l.solution).won);
assert(E.validate(l,[{id:0,x:0,y:0,r:1,f:0},{id:1,x:1,y:0,r:1,f:0}]).won);
assert.equal(solve(l).count,2);
console.log('OK mono accepts different pairings; solver rejects ambiguous test');
