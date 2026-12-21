const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),E=require('./engine.js');
const L=vm.runInNewContext(fs.readFileSync(__dirname+'/levels.js','utf8')+'\nLEVELS');
for(const l of L){
 const v=E.validate(l,l.solution);assert(v.won,'solution '+l.id);assert.equal(v.connected,l.terminals.length/2);
 assert(!E.validate(l,E.initial(l)).won);
 const s=l.solution.find(s=>!l.fixed.includes(s.id));const states=l.solution.map(a=>a.id===s.id?{...a,x:null,y:null}:a);
 assert(!E.validate(l,states).won);assert(E.canPlace(l,states,s));assert(!E.canPlace(l,states,{...s,x:-1}));
 const other=l.solution.find(a=>a.id!==s.id);
 assert(!E.canPlace(l,states,{...s,x:other.x,y:other.y})||E.shape(l.pieces[s.id],s.r,s.f)[0][0]!==0||E.shape(l.pieces[other.id],other.r,other.f)[0][0]!==0);
 for(const p of l.pieces){assert.deepEqual(E.shape(p,0,0),E.shape(p,4,0));if(p.neutral)assert(E.shape(p,0,2).every(c=>c[2]===0&&c[3]===0));}
 console.log('OK niveau',l.id,'– solution, circuits, placement, rotation, neutre');
}
