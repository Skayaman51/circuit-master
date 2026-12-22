const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const get=(f,v)=>JSON.parse(JSON.stringify(vm.runInNewContext(fs.readFileSync(f,'utf8')+';'+v)));
const L=get('levels.js','LEVELS'),C=get('catalogue.js','CATALOGUE'),old=get('levels_v13.js','LEVELS');
const fresh=L.filter(l=>l.campaign!=='wizard'),pops=m=>((m&1)>0)+((m&2)>0)+((m&4)>0)+((m&8)>0);
assert.equal(C.length,12);assert.equal(C.filter(p=>[p.cells,p.back].some(a=>a.some(c=>pops(c[2])===1))).length,8);
for(const p of C){const counts=[p.cells,p.back].map(a=>a.filter(c=>pops(c[2])===1).length);assert(counts[0]+counts[1]<=1);assert(p.back.length===p.cells.length);}
assert.equal(fresh.length,100);assert.equal(fresh.filter(l=>l.campaign==='color').length,50);assert.equal(new Set(fresh.flatMap(l=>l.pieces.map(p=>p.id))).size,12);
for(const l of fresh){assert(E.validate(l,l.solution).won);const result=solve(l,2,250000);assert.equal(result.count,1);assert(!result.aborted);
 for(const p of l.pieces){const c=C.find(c=>c.id===p.id);for(const face of ['cells','back'])assert.deepEqual(p[face].map(a=>a.slice(0,3)),c[face].map(a=>a.slice(0,3)));assert.equal(p.neutral,c.neutral);}
 assert(E.initial(l).every(s=>s.x===null));console.log('Verified',l.id,l.terminals.length/2,'circuits',result.nodes,'nodes');
}
for(const prior of old){const now=L.find(l=>l.id===prior.id);assert.deepEqual(now,{...prior,campaign:'wizard'});}
console.log('All 108 previous levels retained exactly except campaign label');
const elems=new Map(),storage=new Map();const $=id=>{if(!elems.has(id))elems.set(id,{textContent:'',className:'',innerHTML:'',style:{setProperty(){}},addEventListener(type,fn){this[type]=fn},showModal(){this.open=true},close(){this.open=false}});return elems.get(id)};
storage.set('circuit-master.v3',JSON.stringify({active:101,levels:{101:{completed:true,bestStars:3}}}));
const ctx=vm.createContext({console,Date,JSON,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}, document:{hidden:false,getElementById:$,addEventListener(){}},window:{addEventListener(){}},navigator:{},location:{protocol:'file:'},setInterval(){},setTimeout(){}});
for(const f of ['catalogue.js','levels.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);assert.equal(run('level.id'),301);assert.equal(run('data.levels[101].bestStars'),3);run('levels("wizard")');assert.match($('modalContent').innerHTML,/108 anciens/);run('showCatalogue()');assert.equal(($('modalContent').innerHTML.match(/class="catalogue-card"/g)||[]).length,12);
run('load(301);hint()');assert.equal(run('hintsUsed'),1);assert.equal(run('states.filter(s=>s.x!=null).length'),0);run('hint()');assert.equal(run('hintsUsed'),2);assert.equal(run('states.filter(s=>s.x!=null).length'),0);run('hint()');assert.equal(run('hintsUsed'),3);assert.equal(run('states.filter(s=>s.x!=null).length'),1);
for(const l of fresh){run('load('+l.id+');states=Engine.initial(level);finished=false;hintsUsed=0;solutionSeen=assisted=false;render();for(const a of level.solution){const s=get(a.id);s.r=a.r;s.f=a.f;const p=Engine.shape(piece(a.id),a.r,a.f)[0];place(a.id,a.x+p[0],a.y+p[1]);}');assert(run('finished'));assert.equal(run('data.levels['+l.id+'].bestStars'),3);}
console.log('UI state tests pass: old saves retained, catalogue, locked wizard, hints, all 100 manually placed');
const action=a=>$('modalContent').click({target:{closest:()=>({dataset:{action:a}})}});
for(const l of fresh){
 run('load('+l.id+')');action('reset');
 $('hint').onclick();assert.match($('modalContent').innerHTML,/Indice 1\/3/);action('givehint');
 assert.equal(run('hintStep'),1);assert.equal(run('hintsUsed'),1);assert.equal(run('rating()'),2);
 assert.match($('board').innerHTML,/hint-square/);assert.match($('tray').innerHTML,/hinted/);assert.match($('status').textContent,/case dorée/);
 run('save();load(level.id)');assert.equal(run('hintStep'),1);assert.match($('board').innerHTML,/hint-square/);
 $('hint').onclick();assert.match($('modalContent').innerHTML,/Indice 2\/3/);action('givehint');
 assert.equal(run('hintStep'),2);assert.equal(run('rating()'),1);assert(run('get(hintId).r===currentHint().r&&get(hintId).f===currentHint().f'));
 $('hint').onclick();assert.match($('modalContent').innerHTML,/Indice 3\/3/);action('givehint');
 assert.equal(run('hintStep'),0);assert.equal(run('hintsUsed'),3);assert.equal(run('states.filter(s=>s.x!=null).length'),1);assert.doesNotMatch($('board').innerHTML,/hint-square/);
 action('reset');$('hint').onclick();assert.match($('modalContent').innerHTML,/Placer directement/);action('directhint');assert.equal(run('rating()'),2);assert.equal(run('states.filter(s=>s.x!=null).length'),1);
}
console.log('OK: 100 levels, all 3 modal steps, gold square, reload, direct placement, rating');
let backStarts=0;
for(const l of fresh){
 const initial=E.initial(l);
 for(const p of l.pieces){
  const has=a=>a.some(c=>pops(c[2])===1);
  const s=initial.find(a=>a.id===p.id);
  if(has(p.cells)||has(p.back))assert(has(s.f===1?p.back:p.cells),'terminal visible '+l.id+'/'+p.id);
  if(s.f===1)backStarts++;
 }
 run('load('+l.id+')');action('reset');
 assert.equal(run('states.filter(s=>s.x!=null).length'),0);
 assert.equal(run('JSON.stringify(states)'),JSON.stringify(initial));
 assert.equal(run('circuitColor(1)'),l.campaign==='mono'?'#f9c95e':'#65e8c1');
 assert.match($('model').innerHTML,l.campaign==='mono'?/#f9c95e/:/#65e8c1/);
}
assert(backStarts>0);
run('load(401)');action('reset');run('select(states[0].id);change("f");save()');const edited=run('JSON.stringify(states)');run('load(401)');assert.equal(run('JSON.stringify(states)'),edited);
run('data.levels[401]={states:Engine.initial(level).map(s=>({...s,f:0})),moves:0,hintsUsed:0};load(401)');assert.equal(run('JSON.stringify(states)'),JSON.stringify(E.initial(fresh.find(l=>l.id===401))));
console.log('OK terminal start, replay, untouched-save migration, edited save preserved, gold mono, green color');
run("for(const l of LEVELS.filter(l=>campaign(l)!=='wizard')){data.levels[l.id]={...data.levels[l.id],completed:true}} ");assert(run("wizardUnlocked()"));
run('levels("wizard")');assert.match($('modalContent').innerHTML,/data-level=/);run('load(101)');assert.equal(run('level.id'),101);console.log('Wizard unlock verified after all main levels completed');
