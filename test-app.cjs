/* Headless DOM stub: test the state, callbacks and persistence without a browser. */
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const elems=new Map(),storage=new Map();
const $=id=>{if(!elems.has(id))elems.set(id,{textContent:'',className:'',innerHTML:'',style:{setProperty(){}},addEventListener(type,fn){this[type]=fn},showModal(){this.open=true},close(){this.open=false}});return elems.get(id)};
function context(){
 const ctx=vm.createContext({console,Date,JSON,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}, document:{hidden:false,getElementById:$,addEventListener(){}},window:{addEventListener(){}},navigator:{},location:{protocol:'file:'},setInterval(){},setTimeout(){}});
 for(const f of ['levels.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);
 return s=>vm.runInContext(s,ctx);
}
let run=context();
assert.equal(run('level.id'),101);run('load(1)');assert.equal(run('level.id'),1);assert.equal(run('states.filter(s=>s.x!=null).length'),0);assert.equal(run('level.pieces.length'),run('states.filter(s=>s.x==null).length'));assert.equal(($('model').innerHTML.match(/model-cell/g)||[]).length,16);assert.equal(($('board').innerHTML.match(/class="cell empty/g)||[]).length,16);
run('select(states.find(s=>s.x==null).id);change("r");change("f")');
assert.equal(run('moves'),2);$('undo').onclick();assert.equal(run('moves'),1);
run('load(2);hint()');assert.equal(run('assisted'),true);assert.equal(run('moves'),1);
run('save()');run=context();assert.equal(run('level.id'),2);assert.equal(run('moves'),1);
for(let id=1;id<=8;id++){
 run('load('+id+');states=Engine.initial(level);finished=false;assisted=false;moves=0;selected=null;render();');assert.equal(run('states.filter(s=>s.x!=null).length'),0);assert.equal(($('board').innerHTML.match(/class="cell empty/g)||[]).length,run('level.w*level.h'));
 // Use normal placement action for each non-fixed solution module.
 run('for(const a of level.solution){if(!isFixed(a.id)){const s=get(a.id);s.r=a.r;s.f=a.f;const p=Engine.shape(piece(a.id),a.r,a.f)[0];place(a.id,a.x+p[0],a.y+p[1]);}}');
 assert.equal(run('finished'),true,'normal play level '+id);
 assert.equal(run('Engine.validate(level,states).won'),true);
}
assert.equal(run('Object.values(data.levels).filter(d=>d.completed).length'),8);
console.log('OK app: rotation, flip, undo, hint, save/reload, all 8 levels using placement actions, completion');
// Verify the actual modal command paths and per-attempt vs. personal best stars.
const action=a=>$('modalContent').click({target:{closest:()=>({dataset:{action:a}})}});
const solveManually=()=>run('for(const a of level.solution){if(!isFixed(a.id)){const s=get(a.id);s.r=a.r;s.f=a.f;const p=Engine.shape(piece(a.id),a.r,a.f)[0];place(a.id,a.x+p[0],a.y+p[1]);}}');
run('data.levels={};load(1)'); action('reset');
assert.equal(run('rating()'),3);
const numberOfSlots=($('tray').innerHTML.match(/class="tray-piece/g)||[]).length;
$('hint').onclick();assert.equal(run('hintsUsed'),0);action('close');assert.equal(run('hintsUsed'),0);
$('hint').onclick(); action('givehint');assert.equal(run('hintsUsed'),1);assert.equal(run('rating()'),2);
assert.equal(($('tray').innerHTML.match(/class="tray-piece/g)||[]).length,numberOfSlots);
$('undo').onclick();assert.equal(run('hintsUsed'),1);assert.equal(run('rating()'),2);
solveManually();assert.equal(run('data.levels[1].bestStars'),2);
action('reset');assert.equal(run('hintsUsed'),0);assert.equal(run('data.levels[1].bestStars'),2);
run('hint();hint();hint()');assert.equal(run('rating()'),1);assert.equal(run('hintsUsed'),3);run('save()');run=context();assert.equal(run('hintsUsed'),3);
solveManually();assert.equal(run('data.levels[1].bestStars'),2);
action('reset');solveManually();assert.equal(run('data.levels[1].bestStars'),3);
run('load(2)');action('reset');action('solve');assert.equal(run('rating()'),0);assert.equal(run('data.levels[2].bestStars'),0);
$('undo').onclick();assert.equal(run('rating()'),0);
console.log('OK stars: 3/2/1/0, hint confirmation, irreversible hint cost, persistent hints, fixed tray slots, and best score unchanged by worse replay');

// Mobile sizing: explicit square cells, bounded by the viewport's measured board wrapper.
for(let id=1;id<=8;id++){
 run('load('+id+')');
 for(const [w,h] of [[214,185],[270,260],[305,410],[205,150]]){
  assert.equal(run('(()=>{const s=fittedGrid(level.w,level.h,'+w+','+h+');return s.width<='+w+'&&s.height<='+h+'&&s.width/level.w===s.height/level.h&&s.width>0&&s.height>0})()'),true);
 }
}
run('load(1)');$('zoomModel').onclick();assert.match($('modalContent').innerHTML,/zoom-grid/);assert.match($('modalContent').innerHTML,/Revenir au jeu/);
console.log('OK layout sizing: 32 board/bounds combinations and model zoom');
for(const id of [...Array.from({length:50},(_,i)=>101+i),...Array.from({length:50},(_,i)=>201+i)]){
 run('load('+id+')');action('reset');
 assert.equal(run('states.filter(s=>s.x!=null).length'),0);
 assert.equal(run('groupLevels(campaign(level)).length'),50);
 run('select(states[0].id)');$('inspectPiece').onclick();assert.match($('modalContent').innerHTML,/data-inspect-face/);action('close');
 solveManually();assert.equal(run('finished'),true);assert.equal(run('data.levels['+id+'].bestStars'),3);
 assert.equal(run('nextLevel()?.id'),run('groupLevels(campaign(level)).find(l=>displayNumber(l)===displayNumber(level)+1)?.id'));
 for(const [w,h] of [[214,185],[270,260],[305,410],[205,150]])assert.equal(run('(()=>{const s=fittedGrid(level.w,level.h,'+w+','+h+');return s.width<='+w+'&&s.height<='+h+'&&s.width/level.w===s.height/level.h})()'),true);
}
run('load(110);levels("mono")');assert.match($('modalContent').innerHTML,/data-level="201"/);assert.doesNotMatch($('modalContent').innerHTML,/data-level="101"/);
assert.equal(run('data.levels[1].bestStars'),3);run('save()');run=context();assert.equal(run('level.id'),110);assert.equal(run('data.levels[210].bestStars'),3);
assert.equal(run('previewCell(2,2,55,50)'),24);assert.equal(run('previewCell(4,1,55,50)'),13);
console.log('OK 100 campaign levels, mode selection, independent progression, archive persistence, next-level routing and preview sizing');


run('load(101)');action('reset');assert.equal(run('homeOpen'),false);
const id=run('states[0].id');const tap=()=> $('tray').click({target:{closest:()=>({dataset:{id}})}});
tap();const r=run('get(selected).r');tap();assert.equal(run('get(selected).r'),(r+1)%4);
const f=run('get(selected).f');$('quickFace').onclick();assert.notEqual(run('get(selected).f'),f);
$('homeBtn').onclick();assert.equal(run('homeOpen'),true);assert.match($('homeScreen').innerHTML,/300/);
$('homeScreen').click({target:{closest:()=>({dataset:{resume:'1'}})}});assert.equal(run('homeOpen'),false);
run('levels("mono",4)');assert.match($('modalContent').innerHTML,/data-level="250"/);assert.doesNotMatch($('modalContent').innerHTML,/data-level="201"/);
console.log('OK home, repeated tap rotation, quick face, tier filtering'); 
