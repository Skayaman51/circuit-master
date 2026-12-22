'use strict';
const $=id=>document.getElementById(id);
const COLORS=['#61717a','#65e8c1','#ffb54d','#92a9ff','#ef8cd9'];
const GOLD='#f9c95e';
const circuitColor=c=>level?.campaign==='mono'&&c===1?GOLD:(COLORS[c]||'#fff');
const STORAGE='circuit-master.v3';
let data={active:301,levels:{}},storageOK=true;
try{const raw=localStorage.getItem(STORAGE)||localStorage.getItem('circuit-master.v2');if(raw){const parsed=JSON.parse(raw);if(parsed&&parsed.levels&&LEVELS.some(l=>l.id===parsed.active))data=parsed;}}catch(e){storageOK=false;}
let level,states,selected=null,undoStack=[],moves=0,elapsed=0,assisted=false,hintsUsed=0,solutionSeen=false,finished=false,showErrors=false,lastTick=Date.now();
let hintStep=0,hintId=null;
let drag=null,suppressClick=false,homeOpen=false,menuCampaign="color",menuTier=0;
const TIERS=["Initiation","Facile","Intermédiaire","Difficile","Expert","Grand format"];
const copy=o=>JSON.parse(JSON.stringify(o));
const get=id=>states.find(s=>s.id===id);
const piece=id=>level.pieces.find(p=>p.id===id);
const isFixed=id=>level.fixed.includes(id);
const campaign=l=>l.campaign||'wizard';
const GROUP_NAMES={color:'Multicolore',mono:'Monochrome',wizard:'Wizard'};
const groupLevels=key=>LEVELS.filter(l=>campaign(l)===key).sort((a,b)=>displayNumber(a)-displayNumber(b));
const displayNumber=l=>l.number||l.id;
function nextLevel(){const list=groupLevels(campaign(level));return list[list.findIndex(l=>l.id===level.id)+1];}

const MOBILE_QUERY='(max-width:850px) and (orientation:portrait)';
function previewCell(w,h,maxW,maxH){return Math.max(1,Math.min(28,Math.floor((maxW-w+1)/w),Math.floor((maxH-h+1)/h)));}
function fittedGrid(w,h,maxW,maxH=Infinity){
 const cell=Math.floor(Math.min(maxW/w,maxH/h));
 return {width:Math.max(1,cell)*w,height:Math.max(1,cell)*h};
}
function innerSize(el){
 const css=window.getComputedStyle(el);
 return {width:el.clientWidth-parseFloat(css.paddingLeft||0)-parseFloat(css.paddingRight||0),height:el.clientHeight-parseFloat(css.paddingTop||0)-parseFloat(css.paddingBottom||0)};
}
function fitBoards(){
 if(homeOpen)return;
 if(typeof window.getComputedStyle!=='function')return;
 const board=$('board'),model=$('model'),wrap=board.parentElement,mwrap=model.parentElement;
 const b=innerSize(wrap),m=innerSize(mwrap),mobile=window.matchMedia(MOBILE_QUERY).matches;
 if(b.width>0){
  const size=fittedGrid(level.w,level.h,b.width,mobile?Math.max(1,b.height):Infinity);
  board.style.setProperty('--grid-width',size.width+'px');board.style.setProperty('--grid-height',size.height+'px');
 }
 if(m.width>0){const size=fittedGrid(level.w,level.h,m.width);model.style.setProperty('--grid-width',size.width+'px');model.style.setProperty('--grid-height',size.height+'px');}
 if(mobile)document.querySelectorAll('#tray .mini-slot .mini').forEach(el=>{
  const slot=el.parentElement,w=Number(el.style.getPropertyValue('--mw')),h=Number(el.style.getPropertyValue('--mh'));
  if(w&&h&&slot.clientWidth>0&&slot.clientHeight>0)el.style.setProperty('--fit-mini',previewCell(w,h,slot.clientWidth-4,slot.clientHeight-2)+'px');
 });
}
function scheduleFit(){
 if(window.visualViewport&&window.matchMedia(MOBILE_QUERY).matches){const h=Math.floor(window.visualViewport.height);if(h>0)$("appShell").style.setProperty("--app-height",h+"px");}
 fitBoards();if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(fitBoards);
}

const rating=()=>solutionSeen?0:Math.max(1,3-hintsUsed);
function stars(n){return '<span class="star-on">'+'★'.repeat(n)+'</span><span class="star-off">'+'★'.repeat(3-n)+'</span>';}

function save(){
 data.active=level.id;
 const old=data.levels[level.id]||{};
 data.levels[level.id]={...old,states:copy(states),moves,elapsed,assisted,hintsUsed,solutionSeen,finished,hintStep,hintId,completed:old.completed||finished};
 try{localStorage.setItem(STORAGE,JSON.stringify(data));storageOK=true;}catch(e){storageOK=false;}
 $('saveStatus').textContent=storageOK?'Progression sauvegardée sur cet appareil':'Sauvegarde locale indisponible';
}
function clock(){
 const n=Date.now();if(!finished&&!document.hidden&&!homeOpen&&!$("modal").open)elapsed+=Math.max(0,Math.min(5,(n-lastTick)/1000));
 lastTick=n;const s=Math.floor(elapsed);$('time').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
function wizardUnlocked(){return LEVELS.filter(l=>campaign(l)!=='wizard'&&displayNumber(l)<=50).length===100&&LEVELS.filter(l=>campaign(l)!=='wizard'&&displayNumber(l)<=50).every(l=>data.levels[l.id]?.completed);}
function load(id){
 if(!LEVELS.some(l=>l.id===id&&(campaign(l)!=='wizard'||wizardUnlocked())))id=301;
 hideHome();
 level=LEVELS.find(l=>l.id===id)||LEVELS[0]; const d=data.levels[level.id]||{};
 states=Engine.initial(level); if(Array.isArray(d.states)&&d.states.length===level.pieces.length&&d.states.every((s,i)=>s.id===level.pieces[i].id&&Number.isInteger(s.r)&&s.r>=0&&s.r<4&&[0,1,2].includes(s.f)&&(s.f!==2||piece(s.id).neutral)&&(s.x===null||Number.isInteger(s.x)&&Number.isInteger(s.y)))&&!Engine.grid(level,d.states).error)states=copy(d.states);
 // Migrate only untouched V1.4.1 starts; do not overwrite any played position or orientation.
 if(!d.moves&&!d.hintsUsed&&!d.finished&&states.every(s=>s.x===null&&s.r===0&&s.f===0))states=Engine.initial(level);
 for(const id of level.fixed){const s=level.solution.find(p=>p.id===id);Object.assign(get(id),s);}
 hintStep=d.hintStep||0;hintId=d.hintId??null; moves=d.moves||0;elapsed=d.elapsed||0;hintsUsed=Number.isInteger(d.hintsUsed)?Math.max(0,d.hintsUsed):(d.assisted?2:0);solutionSeen=!!d.solutionSeen;assisted=hintsUsed>0||solutionSeen;finished=Engine.validate(level,states).won;selected=null;undoStack=[];showErrors=false;lastTick=Date.now();render();save();
}
function snapshot(){undoStack.push({states:copy(states),moves,finished});if(undoStack.length>80)undoStack.shift();}
function edit(fn){
 if(finished){say('Niveau terminé. Utilise Refaire pour rejouer.');return false;}
 snapshot();fn();moves++;showErrors=false;render();save();return true;
}
function say(s,cls=''){$('status').textContent=s;$('status').className=cls;}
function trace(m,c,lit=false,small=false){
 if(!m)return '';
 const color=circuitColor(c),ends=[[50,0],[100,50],[50,100],[0,50]],degree=ends.filter((_,i)=>m&(1<<i)).length;
 const path=ends.map(([x,y],i)=>m&(1<<i)?'M50 50 L'+x+' '+y:'').join(' ');
 return '<svg class="trace" viewBox="0 0 100 100" aria-hidden="true"><path d="'+path+'" stroke="'+color+'" stroke-width="'+(lit?15:small?18:13)+'" stroke-linecap="round" fill="none" opacity="'+(lit?1:.86)+'"/>'+(degree===1?'<circle cx="50" cy="50" r="15" fill="'+color+'" stroke="#0c2028" stroke-width="3"/>':'<circle cx="50" cy="50" r="5.5" fill="'+color+'"/>')+'</svg>';
}
function mini(s,size=21,p=piece(s.id)){
 const sh=Engine.shape(p,s.r,s.f),w=Math.max(...sh.map(c=>c[0]))+1,h=Math.max(...sh.map(c=>c[1]))+1;
 return '<div class="mini" style="--mw:'+w+';--mh:'+h+';--ms:'+size+'px">'+sh.map(([x,y,m,c])=>'<div class="mini-cell" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'">'+trace(m,c,false,true)+'</div>').join('')+'</div>';
}
function matchesTarget(a){
 const s=get(a.id);return !!s&&s.x===a.x&&s.y===a.y&&JSON.stringify(Engine.shape(piece(a.id),s.r,s.f))===JSON.stringify(Engine.shape(piece(a.id),a.r,a.f));
}
function currentHint(){return hintStep>0?level.solution.find(a=>a.id===hintId&&!isFixed(a.id)&&!matchesTarget(a)):null;}
function hintTarget(){return currentHint()||level.solution.find(a=>!isFixed(a.id)&&!matchesTarget(a));}
function hintAnchor(a){const [x,y]=Engine.shape(piece(a.id),a.r,a.f)[0];return Engine.key(a.x+x,a.y+y);}
function render(){
 $('appShell').style.setProperty('--circuit-glow',campaign(level)==='mono'?'#f9c95e88':'#65f0cb77');
 $('appShell').style.setProperty('--lit-bg',campaign(level)==='mono'?'#453925':'#1b3c38');
 const revealed=currentHint();if(!revealed){hintStep=0;hintId=null;}
 const v=Engine.validate(level,states), board=$('board'), tmap=new Map(level.terminals.map(t=>[Engine.key(t.x,t.y),t.c])), guide=Engine.grid(level,level.solution).g;
 $('difficulty').textContent=GROUP_NAMES[campaign(level)]+' · '+displayNumber(level)+' · '+level.difficulty;
 $('levelName').textContent=level.name;
 const group=groupLevels(campaign(level)),completed=group.filter(l=>data.levels[l.id]?.completed).length;
 $('completed').textContent=completed+' / '+group.length+' réussis';$('progressBar').style.width=100*completed/group.length+'%';
 const total=group.reduce((n,l)=>n+(data.levels[l.id]?.bestStars||0),0);
 $('totalStars').textContent='★ '+total+' / '+(group.length*3);
 const current=rating(), legacy=finished&&data.levels[level.id]?.bestStars==null;
 $('runStars').innerHTML=stars(legacy?0:current);$('ratingLabel').textContent=legacy?'Ancien résultat non noté':finished?(solutionSeen?'Solution affichée':current+' étoile'+(current>1?'s':'')+' obtenue'+(current>1?'s':'')):(solutionSeen?'Solution affichée':current+' étoile'+(current>1?'s':'')+' possible'+(current>1?'s':''));
 $('hintCount').textContent=hintsUsed+' indice'+(hintsUsed>1?'s':'');
 $('circuits').textContent=v.connected+'/'+level.terminals.length/2;$('placed').textContent=states.filter(s=>s.x!=null).length+'/'+states.length;$('moves').textContent=moves;
 board.style.setProperty('--w',level.w);board.style.setProperty('--h',level.h);
 let out='';
 for(let y=0;y<level.h;y++)for(let x=0;x<level.w;x++){
  const k=Engine.key(x,y),a=v.g.get(k);
  let cls='cell '+(a?'has':'empty')+(a&&isFixed(a.id)?' fixed':'')+(a&&a.id===selected?' sel':'')+(v.lit.has(k)?' lit':'')+(showErrors&&v.bad.has(k)?' invalid':'');
  const hintSquare=revealed&&k===hintAnchor(revealed);if(hintSquare)cls+=' hint-square';
  let style='';

  out+='<button type="button" class="'+cls+'" data-x="'+x+'" data-y="'+y+'" '+(a?'data-id="'+a.id+'" ':'')+'style="'+style+'" aria-label="Case '+(x+1)+', '+(y+1)+(a?', module '+(a.id+1):', libre')+'">'+(a?trace(a.m,a.c,v.lit.has(k)):'')+(hintSquare?'<span class="hint-pin">✦ M'+(revealed.id+1)+'</span>':'')+(a&&Engine.shape(piece(a.id),get(a.id).r,get(a.id).f)[0][0]+get(a.id).x===x&&Engine.shape(piece(a.id),get(a.id).r,get(a.id).f)[0][1]+get(a.id).y===y?'<span class="tile-number">'+(a.id+1)+'</span>':'')+(a&&isFixed(a.id)?'<span class="fixed-marker">▪</span>':'')+'</button>';
 }
 board.innerHTML=out;
 const model=$('model');model.style.setProperty('--w',level.w);model.style.setProperty('--h',level.h);
 let ref='';
 for(let y=0;y<level.h;y++)for(let x=0;x<level.w;x++){
  const k=Engine.key(x,y),g=guide.get(k),t=tmap.get(k),show=level.mode==='full'||(level.mode==='partial'&&g.m&&((x+2*y+level.id)%3===0));
  const style=level.outline?['--gt','--gr','--gb','--gl'].map((p,i)=>{const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][i];return p+':'+(guide.get(Engine.key(x+dx,y+dy))?.id===g.id?'0':'1px');}).join(';'):'';
  ref+='<div class="model-cell '+(level.outline?'guide':'')+'" style="'+style+'">'+(show?trace(g.m,g.c):'')+(t?'<i class="terminal" style="--color:'+circuitColor(t)+'"></i>':'')+'</div>';
 }
 model.innerHTML=ref;
 const descriptions={full:'Reconstitue exactement les tracés du modèle avec toutes tes pièces.',outline:'Respecte les contours des pièces et relie les bornes de même couleur.',partial:'Respecte les portions de circuit visibles et relie les bornes de même couleur.',terminals:'Relie toutes les paires de bornes de même couleur en remplissant entièrement le plateau.'};
 $('challengeNote').textContent=descriptions[level.mode];
 $('modelCaption').textContent=level.mode==='full'?(level.outline?'Tracés + contours':'Tracés complets'):level.mode==='outline'?'Contours + bornes':level.mode==='partial'?'Tracés partiels + bornes':'Bornes uniquement';
 $('boardCount').textContent=states.filter(s=>s.x!=null).length+'/'+states.length+' pièces';

 const available=states.filter(s=>s.x==null);$('remaining').textContent=available.length+' restant'+(available.length>1?'s':'');
 $('tray').style.setProperty('--tray-cols',states.length<=6?states.length:Math.max(5,Math.ceil(states.length/2)));
 $('tray').innerHTML=states.map(s=>s.x==null?'<button class="tray-piece '+(s.id===selected?'selected ':'')+(revealed&&s.id===revealed.id?'hinted':'')+'" data-id="'+s.id+'" aria-label="Module '+(s.id+1)+'"><div class="mini-slot">'+mini(s,21)+'</div><small>M'+(s.id+1)+' · '+['A','B','N'][s.f]+'</small></button>':'<button class="tray-piece placed-slot '+(revealed&&s.id===revealed.id?'hinted':'')+'" disabled aria-label="Module '+(s.id+1)+' placé"><div class="mini-slot"><span class="placed-tick">✓</span></div><small>M'+(s.id+1)+' · Placé</small></button>').join('');
 const s=selected==null?null:get(selected);
 $('selectedName').textContent=s?'Module '+(s.id+1)+' · '+['Face A','Face B','Face neutre'][s.f]:'Choisis un module';
 $('preview').innerHTML=s?mini(s,21):''; $('quickFace').disabled=!s||finished||isFixed(selected); $('quickFace').textContent=s?'⇄ '+['A → B','B → A','N → A'][s.f]:'⇄ A/B'; $('inspectPiece').disabled=!s||finished;
 $('faceOptions').innerHTML=s?[0,1,...(piece(s.id).neutral?[2]:[])].map(f=>'<button type="button" class="face-option '+(s.f===f?'active':'')+'" data-face="'+f+'" '+(finished?'disabled':'')+'>'+mini({...s,f},17)+'<span>'+['Face A','Face B','Neutre'][f]+'</span></button>').join(''):'';

 $('rotate').disabled=$('flip').disabled=!s||finished||isFixed(selected);
 $('neutral').disabled=!s||finished||isFixed(selected)||!piece(selected).neutral;
 $('remove').disabled=!s||s.x==null||finished||isFixed(selected);
 $('undo').disabled=!undoStack.length;$('hint').disabled=$('solution').disabled=finished;
 $('check').disabled=finished; $('hint').textContent=revealed?'✦ Indice '+(hintStep+1)+'/3':'✦ Indice'; scheduleFit();
 if(v.won&&!finished){finished=true;data.levels[level.id]={...data.levels[level.id],completed:true,bestStars:Math.max(data.levels[level.id]?.bestStars||0,rating())};if(!assisted){const d=data.levels[level.id];d.best=d.best==null?elapsed:Math.min(d.best,elapsed);}save();render();victory();return;}
 if(finished)say('Tous les circuits sont alimentés !','good');
 else if(showErrors)say(v.bad.size?'Les cases en rouge ne respectent pas les connexions ou le modèle.':v.full?'Vérifie les circuits restants.':'Aucune erreur détectée sur les connexions présentes.',v.bad.size?'error':'good');
 else if(revealed)say('✦ M'+(revealed.id+1)+(hintStep===2?' · '+['Face A','Face B','Neutre'][revealed.f]+' · orientation indiquée':' : vise la case dorée.'),'hint-status');
 else if(s)say('Module '+(s.id+1)+' sélectionné. Retouche la pièce en réserve pour tourner, ou pose-la.');
 else say('Choisis une pièce dans la réserve, puis pose-la.');
}
function select(id){if(finished||isFixed(id))return;selected=id;showErrors=false;render();}
function anchor(id,r,f,x,y){const a=Engine.shape(piece(id),r,f)[0];return {x:x-a[0],y:y-a[1]};}
function place(id,x,y,offset=null){
 if(finished||isFixed(id))return;
 const s=get(id),a=offset?{x:x-offset[0],y:y-offset[1]}:anchor(id,s.r,s.f,x,y),next={...s,...a};
 if(!Engine.canPlace(level,states,next)){say('Placement impossible : le module dépasse ou chevauche un autre module.','error');return;}
 selected=id;edit(()=>Object.assign(s,next));
}
function change(kind){
 if(selected==null||isFixed(selected)||finished)return;
 const s=get(selected),n={...s};
 if(kind==='r')n.r=(n.r+1)%4;
 if(kind==='f')n.f=n.f===0?1:0;
 if(kind==='n'){if(!piece(s.id).neutral)return;n.f=n.f===2?0:2;}
 edit(()=>{if(n.x!=null&&!Engine.canPlace(level,states,n)){n.x=n.y=null;}Object.assign(s,n);});
}
function hint(direct=false){
 if(finished)return;
 const target=hintTarget();
 if(!target){say('Tous les modules correspondent déjà à la solution.');return;}
 if(hintId!==target.id){hintId=target.id;hintStep=0;}
 hintStep=direct?3:hintStep+1;
 if(hintStep<3){
  hintsUsed++;assisted=true;selected=target.id;
  if(hintStep===2){
   // Put the correct face and orientation in the tray, without giving the player the placement.
   const s=get(target.id);
   if(s.f!==target.f||s.r!==target.r)edit(()=>{s.f=target.f;s.r=target.r;s.x=s.y=null;});
   else if(s.x!=null&&!matchesTarget(target))edit(()=>{s.x=s.y=null;});
  }
  render();save();return;
 }
 hintStep=0;hintId=null;
 edit(()=>{hintsUsed++;assisted=true;const covers=new Set(Engine.shape(piece(target.id),target.r,target.f).map(([x,y])=>Engine.key(x+target.x,y+target.y)));
 for(const s of states)if(s.id!==target.id&&s.x!=null&&!isFixed(s.id)&&Engine.shape(piece(s.id),s.r,s.f).some(([x,y])=>covers.has(Engine.key(x+s.x,y+s.y))))s.x=s.y=null;
 Object.assign(get(target.id),target);selected=target.id;});
 if(!finished)say('✦ M'+(target.id+1)+' placé correctement.','hint-status');
}
function modal(html){$('modalContent').innerHTML=html;$('modalContent').scrollTop=0;if(!$('modal').open)$('modal').showModal();}
function close(){$('modal').close();}
function campaignStats(key){
 const list=groupLevels(key);
 return {total:list.length,done:list.filter(l=>data.levels[l.id]?.completed).length,stars:list.reduce((n,l)=>n+(data.levels[l.id]?.bestStars||0),0)};
}
function renderHome(){
 const a=campaignStats('color'),b=campaignStats('mono'),resume=finished&&nextLevel()?nextLevel():level;
 const total=a.total+b.total;
 const cards=[['color',a,'Multicolore','Relie les couleurs correspondantes.'],['mono',b,'Monochrome','Une seule couleur, à toi de trouver les connexions.']];
 $('homeScreen').innerHTML='<div class="home-hero"><div class="home-art" aria-hidden="true"><i></i><i></i><i></i><i></i><span>⚡</span></div><div class="eyebrow">CIRCUIT MASTER</div><h2>À toi de connecter.</h2><p>'+total+' défis · 12 pièces</p><div class="home-score"><strong>★ '+(a.stars+b.stars)+' / '+(total*3)+'</strong><span>'+(a.done+b.done)+' / '+total+' réussis</span></div><div class="progress-track"><div style="width:'+((a.stars+b.stars)*100/(total*3))+'%"></div></div></div><button class="primary resume" data-resume="1">▶ '+(resume.id!==level.id?'Continuer':moves?'Reprendre':'Jouer')+' · '+GROUP_NAMES[campaign(resume)]+' '+displayNumber(resume)+'</button><div class="home-campaigns">'+cards.map(([k,d,title,desc])=>'<button class="mode-card '+k+'" data-home-mode="'+k+'"><span class="mode-icon" aria-hidden="true"><i></i><i></i><i></i></span><span class="mode-info"><strong>'+title+'</strong><span>'+desc+'</span><span class="mode-progress">'+d.done+' / '+d.total+' · ★ '+d.stars+' / '+d.total*3+'</span></span><span class="mode-arrow">›</span></button>').join('')+'</div><div class="home-catalogue"><button class="secondary" data-catalogue="1">▦ Catalogue des 12 pièces</button><button class="secondary" data-home-mode="wizard">'+(wizardUnlocked()?'⚡ Wizard · Bonus débloqué':'🔒 Wizard · Bonus à débloquer')+'</button></div>';
}
function showHome(){
 if($('modal').open)close();save();homeOpen=true;$('appShell').classList?.add('home-view');$('homeScreen').hidden=false;renderHome();lastTick=Date.now();
}
function hideHome(){
 homeOpen=false;$('appShell').classList?.remove('home-view');$('homeScreen').hidden=true;lastTick=Date.now();
}
$('homeBtn').onclick=showHome;
$('homeScreen').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.resume){if(finished&&nextLevel())load(nextLevel().id);else{hideHome();scheduleFit();}}else if(b.dataset.catalogue)showCatalogue();else if(b.dataset.homeMode)levels(b.dataset.homeMode,0);});
function levels(key=campaign(level),tier=key===campaign(level)?Math.floor((displayNumber(level)-1)/10):0){
 if(!GROUP_NAMES[key])key=campaign(level);
 if(key==='wizard'&&!wizardUnlocked()){modal('<h2>🔒 Wizard</h2><p>Les 108 anciens défis sont conservés avec ta progression. Le bonus sera débloqué après les 100 niveaux classiques des deux campagnes. Les défis Grand format restent facultatifs.</p><div class="modal-actions"><button class="primary" data-action="close">Retour</button></div>');return;}
 menuCampaign=key;menuTier=Math.max(0,Math.min(5,tier));
 const all=groupLevels(key),list=key==='wizard'?all:all.filter(l=>Math.floor((displayNumber(l)-1)/10)===menuTier);
 modal('<h2>Choisir un niveau</h2><div class="campaign-tabs">'+['color','mono','wizard'].map(k=>'<button class="secondary '+(key===k?'current':'')+'" data-campaign="'+k+'">'+GROUP_NAMES[k]+'</button>').join('')+'</div><p class="campaign-note">'+(key==='color'?'Les couleurs indiquent les paires de bornes.':key==='mono'?'Toutes les bornes ont la même couleur : trouve toi-même les paires.':'Bonus de fin de campagne.')+'</p>'+(key==='wizard'?'':'<div class="tier-tabs">'+TIERS.map((t,i)=>'<button data-tier="'+i+'" class="tier-'+i+' '+(menuTier===i?'current':'')+'">'+t+'<small>'+all.filter(l=>Math.floor((displayNumber(l)-1)/10)===i&&data.levels[l.id]?.completed).length+ '/'+all.filter(l=>Math.floor((displayNumber(l)-1)/10)===i).length+'</small></button>').join('')+'</div>')+'<div class="level-list">'+list.map(l=>'<button class="secondary level-btn tier-'+menuTier+' '+(l.id===level.id?'current':'')+'" data-level="'+l.id+'">'+(data.levels[l.id]?.completed?'✓ ':'')+displayNumber(l)+' · '+l.name+'<small>'+l.difficulty+' · '+l.w+' × '+l.h+' · '+l.pieces.length+' pièces</small><div class="level-stars" aria-label="'+(data.levels[l.id]?.bestStars||0)+' étoiles">'+stars(data.levels[l.id]?.bestStars||0)+'</div></button>').join('')+'</div>');
}
function showCatalogue(){
 modal('<h2>Les 12 pièces</h2><p>Les formes et tracés restent identiques. Les couleurs s’adaptent au défi. ● = borne. Les modules M1, M3 et M8 possèdent aussi une face neutre.</p><div class="catalogue-grid">'+CATALOGUE.map(p=>'<article class="catalogue-card"><strong>M'+(p.id+1)+' · '+p.name+'</strong><div class="catalogue-faces">'+[0,1,...(p.neutral?[2]:[])].map(f=>'<div class="catalogue-face">'+mini({id:p.id,r:0,f},15,p)+'<small>'+['A','B','N'][f]+'</small></div>').join('')+'</div></article>').join('')+'</div>');
}
function showPiece(){
 if(selected==null||finished)return;
 const s=get(selected),faces=[0,1,...(piece(s.id).neutral?[2]:[])];
 const tiles=faces.map(f=>'<button class="face-inspect '+(s.f===f?'current':'')+'" data-inspect-face="'+f+'">'+mini({...s,f},28)+'<span>'+['Face A','Face B','Neutre'][f]+'</span></button>').join('');
 modal('<h2>Module '+(s.id+1)+'</h2><p>Choisis la face à utiliser.</p><div class="inspect-grid">'+tiles+'</div><div class="modal-actions"><button class="secondary" data-action="close">Fermer</button></div>');
}
$('inspectPiece').onclick=showPiece;
function showModel(){
 const width=Math.min(410,Math.max(150,(window.innerWidth||390)-76)),height=Math.max(150,(window.innerHeight||800)-200);
 const size=fittedGrid(level.w,level.h,width,height);
 modal('<h2>Modèle à reproduire</h2><p>'+$('challengeNote').textContent+'</p><div class="zoom-grid" style="--w:'+level.w+';--h:'+level.h+';width:'+size.width+'px;height:'+size.height+'px">'+$('model').innerHTML+'</div><div class="modal-actions"><button class="primary" data-action="close">Revenir au jeu</button></div>');
}
$('zoomModel').onclick=showModel;
function victory(){
 modal('<div class="eyebrow">'+(assisted?'AVEC AIDE':'NIVEAU VALIDÉ')+'</div><h2>Bien joué ! ⚡</h2><div class="victory-stars" aria-label="'+rating()+' étoiles">'+stars(rating())+'</div><p>'+(solutionSeen?'Solution affichée : aucune étoile.':hintsUsed+' indice'+(hintsUsed>1?'s':'')+' utilisé'+(hintsUsed>1?'s':''))+'</p><p>Le réseau est entièrement connecté. '+moves+' coups · '+$('time').textContent+'.</p><div class="modal-actions"><button class="secondary" data-action="levels">Niveaux</button>'+(nextLevel()?'<button class="primary" data-level="'+nextLevel().id+'">Suivant</button>':'<button class="primary" data-action="close">Terminer</button>')+'</div>');
}
$('modalContent').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.campaign){levels(b.dataset.campaign,0);return;}if(b.dataset.tier!==undefined){levels(menuCampaign,+b.dataset.tier);return;}if(b.dataset.inspectFace!==undefined){const f=+b.dataset.inspectFace;close();if(selected!=null&&!finished){const s=get(selected);if(f!==s.f)edit(()=>{const n={...s,f};if(n.x!=null&&!Engine.canPlace(level,states,n))n.x=n.y=null;Object.assign(s,n);});}return;}if(b.dataset.level){close();load(+b.dataset.level);return;}switch(b.dataset.action){case'levels':levels();break;case'close':close();break;case'reset':close();states=Engine.initial(level);moves=elapsed=hintsUsed=hintStep=0;hintId=null;solutionSeen=assisted=finished=false;selected=null;undoStack=[];showErrors=false;lastTick=Date.now();render();save();break;case'givehint':close();hint();break;case'directhint':close();hint(true);break;case'solve':close();edit(()=>{states=copy(level.solution);assisted=true;solutionSeen=true;selected=null;});break;}});
$('closeDialog').onclick=close;$('openLevels').onclick=()=>levels();
$('help').onclick=()=>modal('<h2>Comment jouer</h2><p>Le petit modèle est le défi : touche-le pour l’agrandir. Le grand plateau est vide au départ. Utilise toutes les pièces de ta réserve pour reproduire les indices du modèle. En multicolore, relie les bornes de même couleur. En monochrome, trouve toi-même les paires. Aucun circuit ne peut rester ouvert ni former une boucle isolée.</p><ul><li>Choisis un module, puis touche une case libre. Le premier carré du module (en haut, à gauche parmi les carrés de la première rangée) se place sur la case touchée.</li><li>Retouche le module sélectionné dans la réserve pour le tourner. Le bouton A → B change directement sa face. Tu peux aussi glisser un module, y compris du plateau vers la réserve.</li><li>Tourne le module ou passe de la face A à la face B : les nouveaux modules ont deux véritables tracés différents. Dans les anciens défis, la face B conserve la règle précédente.</li><li>Les modules droits peuvent être désactivés avec Neutre.</li><li>Les pistes reliées s’illuminent. Tu peux reprendre n’importe quelle pièce placée.</li><li>Vérifier montre les erreurs ; Indice révèle une pièce et sa case de départ, puis sa face et son orientation, puis la place. Tu peux aussi choisir de placer directement une pièce. Sans indice : 3 étoiles ; 1 indice : 2 ; 2 ou plus : 1. Afficher la solution ne donne aucune étoile. Annuler un déplacement ne récupère pas les indices déjà utilisés.</li></ul><p>Selon le niveau, le modèle indique des tracés complets, des contours, des portions de circuit ou seulement les bornes. Le plateau de jeu ne contient aucune pièce ni indice au départ.</p>');
$('faceOptions').addEventListener('click',e=>{const b=e.target.closest('[data-face]');if(!b||selected==null||finished)return;const s=get(selected),f=+b.dataset.face;if(f===s.f)return;edit(()=>{const n={...s,f};if(n.x!=null&&!Engine.canPlace(level,states,n))n.x=n.y=null;Object.assign(s,n);});});
$('quickFace').onclick=()=>change('f');$('rotate').onclick=()=>change('r');$('flip').onclick=()=>change('f');$('neutral').onclick=()=>change('n');
$('remove').onclick=()=>{if(selected!=null&&!isFixed(selected)&&get(selected).x!=null)edit(()=>{get(selected).x=get(selected).y=null;});};
$('undo').onclick=()=>{if(!undoStack.length)return;const s=undoStack.pop();states=s.states;moves=s.moves;finished=s.finished;showErrors=false;render();save();};
$('check').onclick=()=>{showErrors=true;render();};
$('replay').onclick=()=>modal('<h2>Recommencer ?</h2><p>La partie actuelle sera effacée. Les niveaux déjà réussis restent enregistrés.</p><div class="modal-actions"><button class="secondary" data-action="close">Annuler</button><button class="primary" data-action="reset">Recommencer</button></div>');
$('solution').onclick=()=>modal('<h2>Afficher la solution ?</h2><p>Tous les modules seront placés. Ce niveau sera marqué comme terminé avec aide, sans étoile ni record personnel.</p><div class="modal-actions"><button class="secondary" data-action="close">Annuler</button><button class="primary" data-action="solve">Afficher</button></div>');
$('hint').onclick=()=>{
 const next=currentHint()?hintStep+1:1;
 const description=['La pièce à utiliser et sa case de départ seront surlignées en doré.','La bonne face et la bonne orientation seront préparées. Pose ensuite la pièce sur la case dorée.','La pièce sera placée à son emplacement exact.'][next-1];
 const cost=rating()>1?'Il restera '+(rating()-1)+' étoile'+(rating()-1>1?'s':'')+'.':'Tu garderas une étoile possible.';
 modal('<h2>Indice '+next+'/3</h2><p>'+description+'</p><p class="hint-cost">'+cost+'</p><div class="modal-actions"><button class="secondary" data-action="close">Annuler</button><button class="primary" data-action="givehint">'+(next===3?'Placer la pièce':'Révéler l’indice')+'</button></div>'+(next<3?'<button class="secondary direct-hint" data-action="directhint">Placer directement une pièce (1 indice)</button>':''));
};

$('tray').addEventListener('click',e=>{if(suppressClick)return;const b=e.target.closest('[data-id]');if(b){const id=+b.dataset.id;if(selected===id)change('r');else select(id);}});
$('board').addEventListener('click',e=>{if(suppressClick)return;const b=e.target.closest('.cell');if(!b)return;if(b.dataset.id!=null){const id=+b.dataset.id;if(isFixed(id)){say('Ce module est fixé.');return;}select(id);}else if(selected!=null)place(selected,+b.dataset.x,+b.dataset.y);else say('Choisis d’abord un module disponible.');});
function down(e){
 if(finished||e.button!==0)return;const b=e.target.closest('[data-id]');if(!b)return;
 const id=+b.dataset.id;if(isFixed(id))return;
 const s=get(id),sh=Engine.shape(piece(id),s.r,s.f);
 drag={id,px:e.clientX,py:e.clientY,offset:b.classList.contains('cell')?[+b.dataset.x-s.x,+b.dataset.y-s.y]:sh[0].slice(0,2),started:false,pid:e.pointerId,source:b};
 try{b.setPointerCapture?.(e.pointerId);}catch(_){}
}
$('tray').addEventListener('pointerdown',down);$('board').addEventListener('pointerdown',down);
function clearPreview(){document.querySelectorAll('.preview-ok,.preview-no').forEach(el=>el.classList.remove('preview-ok','preview-no'));}
function hit(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('#board .cell');}
window.addEventListener('pointermove',e=>{
 if(!drag||drag.pid!==e.pointerId)return;if(!drag.started&&Math.hypot(e.clientX-drag.px,e.clientY-drag.py)<7)return;
 if(!drag.started){drag.started=true;selected=drag.id;document.querySelectorAll('.tray-piece.selected,.cell.sel').forEach(el=>el.classList.remove('selected','sel'));document.querySelectorAll('[data-id="'+drag.id+'"]').forEach(el=>el.classList.add(el.classList.contains('cell')?'sel':'selected'));$('dragGhost').innerHTML=mini(get(drag.id),25);$('dragGhost').hidden=false;}
 e.preventDefault();$('dragGhost').style.left=(e.clientX+10)+'px';$('dragGhost').style.top=(e.clientY+10)+'px';clearPreview();const b=hit(e);if(!b)return;
 const s=get(drag.id),x=+b.dataset.x-drag.offset[0],y=+b.dataset.y-drag.offset[1],ok=Engine.canPlace(level,states,{...s,x,y});
 for(const [dx,dy] of Engine.shape(piece(s.id),s.r,s.f)){const c=$('board').querySelector('[data-x="'+(x+dx)+'"][data-y="'+(y+dy)+'"]');if(c)c.classList.add(ok?'preview-ok':'preview-no');}
 },{passive:false});
function endDrag(e,cancel=false){
 if(!drag||drag.pid!==e.pointerId)return;const d=drag;drag=null;try{d.source?.releasePointerCapture?.(d.pid);}catch(_){}if(!d.started)return;
 $('dragGhost').hidden=true;clearPreview();suppressClick=true;setTimeout(()=>suppressClick=false,120);
 if(cancel){render();return;}const target=document.elementFromPoint(e.clientX,e.clientY),b=target?.closest('#board .cell');if(b){render();place(d.id,+b.dataset.x,+b.dataset.y,d.offset);}
 else if(target?.closest('#tray')&&get(d.id).x!=null)edit(()=>{get(d.id).x=get(d.id).y=null;});else render();
}
window.addEventListener('pointerup',e=>endDrag(e));window.addEventListener('pointercancel',e=>endDrag(e,true));
window.addEventListener('keydown',e=>{if(homeOpen||$('modal').open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key.toLowerCase()==='r')change('r');if(e.key.toLowerCase()==='f')change('f');if(e.key.toLowerCase()==='n')change('n');if(e.key==='Escape'){selected=null;render();}});
setInterval(clock,1000);setInterval(()=>{if(!finished)save();},5000);document.addEventListener('visibilitychange',()=>{lastTick=Date.now();save();});window.addEventListener('pagehide',save);
load(data.active);clock();
showHome();
window.addEventListener('resize',scheduleFit);
window.addEventListener('orientationchange',scheduleFit);
if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleFit);
if(typeof ResizeObserver!=='undefined'){
 let observed='';const ro=new ResizeObserver(()=>{const a=$('board').parentElement,b=$('model').parentElement,m=window.matchMedia(MOBILE_QUERY).matches;
 const dims=[a.clientWidth,m?a.clientHeight:0,b.clientWidth].join('/');
 if(dims!==observed){observed=dims;scheduleFit();}
 });ro.observe($('board').parentElement);ro.observe($('model').parentElement);
}

if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 const hadController=!!navigator.serviceWorker.controller;let reloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloading){reloading=true;save();location.reload();}});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update().catch(()=>{})).catch(()=>{});
}
