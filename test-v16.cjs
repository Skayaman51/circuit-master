const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),E=require('./engine.js'),{solve}=require('./solver.cjs');
const get=(f,v)=>JSON.parse(JSON.stringify(vm.runInNewContext(fs.readFileSync(f,'utf8')+';'+v)));
const L=get('levels.js','LEVELS'),C=get('catalogue.js','CATALOGUE'),old=get('levels_v13.js','LEVELS');
assert.equal(require('crypto').createHash('sha256').update(JSON.stringify(L.slice(0,208))).digest('hex'),'e009b7c2e812aba7ee32c5bcca5a740cb3345101f92d752bf9548280c1c0ea7a');
const fresh=L.filter(l=>l.campaign!=='wizard'),pops=m=>((m&1)>0)+((m&2)>0)+((m&4)>0)+((m&8)>0);
assert.equal(C.length,12);assert.equal(C.filter(p=>[p.cells,p.back].some(a=>a.some(c=>pops(c[2])===1))).length,8);
for(const p of C){const counts=[p.cells,p.back].map(a=>a.filter(c=>pops(c[2])===1).length);assert(counts[0]+counts[1]<=1);assert(p.back.length===p.cells.length);}
assert.equal(fresh.length,112);assert.equal(fresh.filter(l=>l.campaign==='color').length,56);assert.equal(new Set(fresh.flatMap(l=>l.pieces.map(p=>p.id))).size,12);
for(const l of fresh){assert(E.validate(l,l.solution).won);const result=solve(l,2,250000);assert.equal(result.count,1);assert(!result.aborted);
 for(const p of l.pieces){const c=C.find(c=>c.id===p.id);for(const face of ['cells','back'])assert.deepEqual(p[face].map(a=>a.slice(0,3)),c[face].map(a=>a.slice(0,3)));assert.equal(p.neutral,c.neutral);}
 assert(E.initial(l).every(s=>s.x===null));console.log('Verified',l.id,l.terminals.length/2,'circuits',result.nodes,'nodes');
}
for(const prior of old){const now=L.find(l=>l.id===prior.id);assert.deepEqual(now,{...prior,campaign:'wizard'});}
console.log('All 108 previous levels retained exactly except campaign label');
const elems=new Map(),storage=new Map();const $=id=>{if(!elems.has(id))elems.set(id,{textContent:'',className:'',innerHTML:'',style:{setProperty(){}},addEventListener(type,fn){if(type==='close')this.onclose=fn;else this[type]=fn},showModal(){this.open=true},close(){this.open=false}});return elems.get(id)};
storage.set('circuit-master.v3',JSON.stringify({active:101,levels:{101:{completed:true,bestStars:3}}}));
const ctx=vm.createContext({console,Date,JSON,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}, document:{hidden:false,getElementById:$,addEventListener(){}},window:{addEventListener(){}},navigator:{},location:{protocol:'file:'},setInterval(){},setTimeout(){return 1},clearTimeout(){}});
for(const f of ['catalogue.js','levels.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);assert.equal(run('level.id'),301);assert.equal(run('data.levels[101].bestStars'),3);run('levels("wizard")');assert.match($('modalContent').innerHTML,/108 anciens/);run('showCatalogue()');assert.equal(($('modalContent').innerHTML.match(/class="catalogue-card"/g)||[]).length,12);
const action=a=>$('modalContent').click({target:{closest:()=>({dataset:{action:a}})}});
assert.equal(run('data.coins'),45); // 30 starter + 15 existing stars
run('load(301);data.coins=100;hint()');assert.equal(run('hintsUsed'),1);assert.equal(run('data.coins'),97);assert.equal(run('rating()'),2);
assert.match($('board').innerHTML,/hint-square/);
assert.match($('status').textContent,/case dorée/);
assert(run('Engine.shape(piece(hintId),currentHint().r,currentHint().f).some(a=>a[2])'));
run('hint()');assert.equal(run('data.coins'),97); // repeated same hint not charged
run('save();load(level.id)');assert.equal(run('hintStep'),2);assert.equal(run('hintsUsed'),1);
run('resetRun();data.coins=100;previewSolution(2)');assert.equal(run('data.coins'),95);assert.equal(run('hintsUsed'),1);assert.equal(run('rating()'),2);assert.equal(run('states.filter(s=>s.x!=null).length'),0);assert.match($('modalContent').innerHTML,/solution-grid/);
run('endTimedPreview()');assert.equal(run('previewEnd'),0);assert(!$('modal').open);
run('data.coins=0;showAid();previewSolution(5)');assert.equal(run('hintsUsed'),1);assert.equal(run('data.coins'),0);assert.match($('modalContent').innerHTML,/disabled/);
run('resetRun();data.coins=100;showFullSolution()');assert(run('finished'));assert.equal(run('rating()'),0);assert.equal(run('data.coins'),75);assert.equal(run('recordsFor(level.id).length'),0);
run('resetRun();data.coins=30;elapsed=123;clockRunning=false;states=copy(level.solution);render()');assert(run('finished'));assert.equal(run('rating()'),3);assert.equal(run('data.coins'),55);assert.equal(run('recordsFor(level.id)[0].seconds'),123);
assert.match($('modalContent').innerHTML,/Nouveau record/);
$('recordName').value='<Bryan>';run('nameRecord()');assert.equal(run('recordsFor(level.id)[0].name'),'<Bryan>');assert.match($('modalContent').innerHTML,/&lt;Bryan&gt;/);
run('resetRun();elapsed=100;clockRunning=false;states=copy(level.solution);render()');assert.equal(run('data.coins'),55);assert.equal(run('recordsFor(level.id)[0].seconds'),100);
run('resetRun();elapsed=110;clockRunning=false;states=copy(level.solution);render()');assert.equal(run('recordsFor(level.id).length'),3);
run('resetRun();elapsed=140;clockRunning=false;states=copy(level.solution);render()');assert.equal(run('recordsFor(level.id).length'),3);assert.equal(run('recordsFor(level.id)[2].seconds'),123);
assert.equal(run('data.coins'),55);assert.match($('modalContent').innerHTML,/Rejouer/);
run('resetRun();elapsed=3;clockRunning=false;hintsUsed=1;assisted=true;states=copy(level.solution);render()');assert.equal(run('recordsFor(level.id)[0].seconds'),100);assert.equal(run('data.coins'),55);
console.log('Economy, smart hints, timed preview, podium, sanitised names, repeat reward protection, assisted record exclusion OK');
for(const l of fresh){run('load('+l.id+');resetRun();states=Engine.initial(level);finished=false;hintsUsed=0;solutionSeen=assisted=false;render();for(const a of level.solution){const s=get(a.id);s.r=a.r;s.f=a.f;const p=Engine.shape(piece(a.id),a.r,a.f)[0];place(a.id,a.x+p[0],a.y+p[1]);}');assert(run('finished'));assert.equal(run('data.levels['+l.id+'].bestStars'),3);}
console.log('All 112 manually placed');
for(const l of fresh){
 run('load('+l.id+');resetRun();data.coins=10000;hint()');
 assert.equal(run('hintsUsed'),1);assert.equal(run('rating()'),2);assert.match($('board').innerHTML,/hint-square/);
 const active=run('Engine.shape(piece(hintId),currentHint().r,currentHint().f).some(a=>a[2])');assert(active);
}
console.log('Smart hint starts with active modules for all 112 levels');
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
run('load(301);const prior=LEVELS.find(l=>l.id===401);data.levels[401]={states:Engine.initial(prior).map(s=>({...s,f:0})),moves:0,hintsUsed:0};load(401)');assert.equal(run('JSON.stringify(states)'),JSON.stringify(E.initial(fresh.find(l=>l.id===401))));
console.log('OK terminal start, replay, untouched-save migration, edited save preserved, gold mono, green color');
run("for(const l of LEVELS.filter(l=>campaign(l)!=='wizard'&&displayNumber(l)>50)){delete data.levels[l.id]}");
run("for(const l of LEVELS.filter(l=>campaign(l)!=='wizard'&&displayNumber(l)<=50)){data.levels[l.id]={...data.levels[l.id],completed:true}} ");assert(run("wizardUnlocked()"));
run('levels("wizard")');assert.match($('modalContent').innerHTML,/data-level=/);run('load(101)');assert.equal(run('level.id'),101);console.log('Wizard unlock verified after all main levels completed');

for(const key of ['color','mono']){const extra=fresh.filter(l=>l.campaign===key&&l.number>50);assert.deepEqual(extra.map(l=>l.pieces.length),[10,10,11,11,12,12]);assert(extra.every(l=>['terminals','partial','outline','full'].includes(l.mode)));run('levels('+JSON.stringify(key)+',5)');assert.match($('modalContent').innerHTML,/Grand format/);assert.equal(($('modalContent').innerHTML.match(/data-level=/g)||[]).length,6);}
console.log('Grand format checked: two challenges per piece count per campaign');
let linked=0;
for(const l of L){
 run('level=LEVELS.find(a=>a.id==='+l.id+')');
 const checks=run(`(()=>{const g=Engine.grid(level,level.solution).g;let extra=0,bad=0;for(const a of g.values()){
 const base=level.mode==='full'||(level.mode==='partial'&&a.m&&((a.x+2*a.y+level.id)%3===0));
 const visible=modelShows(a,g);
 if(base&&!visible)bad++;if(visible&&!base){extra++;if(level.mode!=='partial'||!a.m||(a.m&(a.m-1)))bad++;}
 }return [extra,bad]})()`);
 linked+=checks[0];assert.equal(checks[1],0);
}
assert(linked>0);console.log('Model continuity repaired on '+linked+' terminal cells; expert dots unchanged');
run('data.coins=37;migrateEconomy()');assert.equal(run('data.coins'),37);
console.log('Migration idempotent');
