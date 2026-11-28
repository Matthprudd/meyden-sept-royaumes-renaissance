'use strict';
const $=id=>document.getElementById(id), C=$('game'), g=C.getContext('2d');
const rect=(x,y,w,h)=>({x,y,w,h}),obj=(id,x,y,w,h,collision,action=null)=>({id,x,y,w,h,collision,action}),
 building=(id,x,y,w,h,action)=>obj(id,x,y,w,h,rect(x+w*.12,y+h*.65,w*.76,h*.29),action),
 furniture=(id,x,y,w,h,action=null)=>obj(id,x,y,w,h,rect(x+w*.06,y+h*.4,w*.88,h*.55),action);
const village=[building('cabin',75,60,170,213,'cabin'),building('shop',372,60,170,213,'shop'),building('forge',672,55,170,218,'forge'),building('house',78,310,130,169,'house'),building('stage',740,315,145,170,'stage'),building('gate',420,410,120,160,'forest'),obj('signpost',565,306,43,61,rect(579,348,16,17),'villageSign')];
const forest=[obj('tree',35,40,138,180,rect(83,175,48,37)),obj('tree2',225,26,138,180,rect(273,162,49,37)),obj('tree3',710,24,155,200,rect(766,172,50,42)),obj('pine',830,310,100,180,rect(865,440,35,40)),obj('tree',30,330,140,185,rect(75,470,52,37)),obj('rock',350,240,55,70,rect(355,272,45,30)),obj('bush',620,360,70,80,rect(636,410,42,23)),obj('fallen_log',65,255,135,94,rect(80,306,100,35)),obj('watchtower',725,300,110,177,rect(748,440,62,34),'tower'),obj('signpost',570,65,42,60,rect(583,105,16,17),'forestSign')];
const cabin=[obj('rug',370,285,210,170,null),furniture('bed',115,90,130,175,'bed'),furniture('desk',115,340,160,140,'desk'),furniture('table',650,280,180,125),furniture('chair',650,400,65,95),furniture('bookcase',700,95,103,146,'books'),furniture('chest',385,100,90,100,'chest'),furniture('plant',550,95,65,85),obj('fireplace',240,55,112,140,rect(247,155,98,35),'fire')];
const shop=[obj('rug',370,340,205,145,null),furniture('bookcase',120,85,112,159,'books'),furniture('shelf',700,85,135,160),furniture('table',345,225,260,160,'merchant'),furniture('plant',150,390,70,80),furniture('chest',720,390,95,100)];
const crossing=[obj('bridge',250,95,470,338,null),obj('signpost',780,355,48,68,rect(795,405,20,17),'crossingSign')];
const cliff=[obj('cliff_path',235,50,470,482,null)];
const sanctuary=[obj('fox_shrine',230,95,140,195,rect(245,245,110,38),'shrine'),obj('magic_portal',610,80,210,199,rect(635,235,165,40),'portal'),obj('tree2',30,20,128,170,rect(74,150,45,35)),obj('flower',540,330,45,60,null)];
const threshold=[obj('demon_gate',365,75,220,232,rect(390,255,170,46),'demon'),obj('rock',130,220,75,95,rect(140,270,56,35)),obj('rock',745,220,75,95,rect(755,270,56,35))];
const vault=[obj('rug',375,290,210,155,null),obj('chest',430,130,100,110,rect(440,205,80,30),'relic')];
const maps={village,forest,cabin,shop,crossing,cliff,sanctuary,threshold,vault};const names={village:'Clairbois',forest:'Forêt des Lucioles',cabin:'Cabane du renard',shop:'Boutique de Brik',crossing:'Pont des Lucioles',cliff:'Sentier des Falaises',sanctuary:'Sanctuaire du Renard',threshold:'Porte des Ombres',vault:'Vestibule des Ombres'};const starts={village:[480,320],forest:[480,540],cabin:[480,510],shop:[480,510],crossing:[190,190],cliff:[330,393],sanctuary:[480,510],threshold:[480,510],vault:[480,510]};
const exits={forest:[{id:'crossing',x:650,y:105,label:'Pont →'}],crossing:[{id:'backForest',x:155,y:190,label:'← Forêt'},{id:'cliff',x:825,y:380,label:'Falaises →'}],cliff:[{id:'backBridge',x:330,y:393,label:'← Pont'},{id:'sanctuary',x:550,y:136,label:'Sanctuaire →'}],sanctuary:[{id:'backCliff',x:480,y:545,label:'← Falaises'}],threshold:[{id:'backSanctuary',x:480,y:545,label:'← Sanctuaire'}],vault:[{id:'backGate',x:480,y:545,label:'← Porte'}]};
const roomScene=()=>['cabin','shop','vault'].includes(p.scene);
const lineDistance=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-ax-t*dx,y-ay-t*dy);};
const trailPoints=[[330,393],[389,354],[465,300],[535,239],[590,180],[550,136]];
const trailDistance=(x,y)=>Math.min(...trailPoints.slice(1).map((b,i)=>lineDistance(x,y,...trailPoints[i],...b)));


const VERSION='0.4', saveKey='meyden-renaissance-v01';
const initial=()=>({scene:'village',x:480,y:340,hp:5,coins:0,crystals:[],quest:false,done:false,chest:false,slimes:[],sword:1,blessed:false,towerSeen:false,relic:false,visited:['village'],version:VERSION});
let p=initial(), face={x:0,y:1}, keys=new Set(), keyboard=new Set(), pointers=new Map();
let attackTime=0, attackCooldown=0, heldAttack=false, inv=0, notice=0, last=0, time=0, walk=0, moving=false, ready=false, fade=1, shake=0, bannerTime=0, saveNotice=0, autoClock=0, soundEnabled=false, lastContext='';
let mobs=[{id:0,x:365,y:164,hp:2,hit:0},{id:1,x:585,y:425,hp:2,hit:0},{id:2,x:785,y:270,hp:2,hit:0}];
const gems=[{id:0,x:198,y:260},{id:1,x:525,y:145},{id:2,x:738,y:460}], sprites={}, groundCache={}, particles=[], floats=[];
const cam={x:0,y:0,zoom:1,w:960,h:600,scene:null,cssW:960,cssH:600,top:170,bottom:160};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const expanded=new Set(['village','forest']), treeTypes=new Set(['tree','tree2','tree3','pine']);
const bounds=scene=>expanded.has(scene||p.scene)?{w:1440,h:900}:{w:960,h:600};
const sceneNotes={village:'Là où commence ton histoire',forest:'Suis la lumière entre les arbres',cabin:'Un refuge au cœur des bois',shop:'Petits trésors et bonnes rencontres',crossing:'L’eau murmure sous les planches',cliff:'Au-dessus de la brume',sanctuary:'La mémoire des Sept Royaumes',threshold:'Une ancienne promesse attend',vault:'La première relique t’attend'};
for(const scene of ['village','forest']){
  for(const [id,x,y,w,h] of [['tree2',1040,45,145,185],['pine',1265,100,115,185],['tree3',1175,400,150,198],['tree',990,680,140,180],['pine',1300,690,105,175],['tree2',660,680,130,173],['tree',210,690,130,170],['rock',1090,530,64,70],['bush',1270,310,62,64],['flower',1020,375,38,45],['flower',800,735,34,40]]){
    const solid=treeTypes.has(id)?rect(x+w*.34,y+h*.76,w*.32,h*.2):['rock','bush'].includes(id)?rect(x+w*.2,y+h*.55,w*.6,h*.35):null;
    maps[scene].push(obj(id,x,y,w,h,solid));
  }
}
// Ground cover sits below actors and never creates invisible obstacles.
for(const [id,x,y,w,h] of [['bush',45,575,65,68],['flower',180,240,30,34],['flower',240,580,25,32],['bush',850,610,67,72],['flower',610,525,31,38],['flower',690,42,26,35],['flower',90,290,27,34],['bush',945,150,65,68]]) forest.push(obj(id,x,y,w,h,null));
village.push(obj('flower',280,222,27,35,null),obj('flower',635,242,25,33,null),obj('plant',825,238,40,52,null));
exits.forest.push({id:'exit',x:480,y:560,label:'Clairbois'});
for(const list of Object.values(exits))for(const e of list)e.label=e.label.replace(/[←→]/g,'').trim();
const labels={cabin:'Entrer',shop:'Entrer',forge:'Forger',forest:'Explorer',crossing:'Traverser',cliff:'Continuer',sanctuary:'Continuer',exit:'Sortir',guide:'Parler',bed:'Se reposer',chest:'Ouvrir',desk:'Journal',fire:'Se réchauffer',books:'Lire',merchant:'Acheter',tower:'Observer',shrine:'Bénédiction',portal:'Traverser',demon:'Entrer',relic:'Ouvrir',backForest:'Revenir',backBridge:'Revenir',backCliff:'Revenir',backSanctuary:'Revenir',backGate:'Revenir',villageSign:'Lire',forestSign:'Lire',crossingSign:'Lire',house:'Examiner',stage:'Examiner'};

function inside(x,y,r,pad=0){return x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad;}
function blocked(x,y){
  const room=roomScene(), b=bounds();
  if(x<(room?75:16)||x>(room?885:b.w-16)||y<(room?72:25)||y>(room?562:b.h-17))return true;
  if(p.scene==='crossing'&&x>292&&x<667&&lineDistance(x,y,292,176,667,343)>22)return true;
  if(p.scene==='cliff'&&trailDistance(x,y)>30)return true;
  return maps[p.scene].some(o=>o.collision&&inside(x,y,o.collision,9));
}
function readSave(){
  try{
    const s=JSON.parse(localStorage.getItem(saveKey));
    if(!s||!maps[s.scene]||!Number.isFinite(s.x)||!Number.isFinite(s.y)||!Number.isInteger(s.hp)||s.hp<1||s.hp>5||!Array.isArray(s.crystals)||!Array.isArray(s.slimes))return;
    p={...initial(),...s,coins:Math.max(0,Math.floor(Number(s.coins)||0)),sword:s.sword===2?2:1,crystals:[...new Set(s.crystals.filter(v=>[0,1,2].includes(v)))],slimes:[...new Set(s.slimes.filter(v=>[0,1,2].includes(v)))],visited:Array.isArray(s.visited)?s.visited.filter(v=>maps[v]):[s.scene],version:VERSION};
    if(!p.visited.includes(p.scene))p.visited.push(p.scene);
    if(blocked(p.x,p.y))[p.x,p.y]=starts[p.scene];
    mobs=mobs.filter(m=>!p.slimes.includes(m.id));
  }catch{}
}
function save(manual=false){
  try{localStorage.setItem(saveKey,JSON.stringify({...p,version:VERSION}));if(manual)say('Ta progression a été sauvegardée.');$('save-state').textContent='PROGRESSION SAUVEGARDÉE';$('save-state').classList.add('visible');saveNotice=2.7;return true;}
  catch{if(manual)say('Ce navigateur ne permet pas la sauvegarde.');return false;}
}
function say(text,seconds=3.2){$('msg').textContent=text;$('msg').classList.add('visible');notice=seconds;}
function clearInput(){keyboard.clear();pointers.clear();keys.clear();heldAttack=false;document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('pressed'));}
function closeDialog(){$('modal').close();document.body.classList.remove('paused');clearInput();last=performance.now();}
function dialog(title,body,opts=[],caption='CHRONIQUES DE CLAIRBOIS',html=false){
  clearInput();document.body.classList.add('paused');$('mt').textContent=title;$('dialog-caption').textContent=caption;
  if(html)$('mb').innerHTML=body;else $('mb').textContent=body;
  $('mo').replaceChildren();
  const options=opts.length?opts:[['Continuer',()=>{}]];
  for(const [label,fn,keep] of options){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(!keep)closeDialog();fn();hud();};$('mo').append(b);}
  if(!$('modal').open)$('modal').showModal();
}
function questStage(){return !p.quest?0:p.crystals.length<3?1:!p.done?2:!p.blessed?3:!p.relic?4:5;}
function objective(){
  const stage=questStage();
  return [
    ['LE PREMIER ÉVEIL','Rencontrer Ariane à Clairbois',''],
    ['LES LUMIÈRES PERDUES','Retrouver les cristaux de la forêt',`${p.crystals.length} / 3`],
    ['LE RETOUR À CLAIRBOIS','Rapporter les cristaux à Ariane','3 / 3'],
    ['L’APPEL DU RENARD','Recevoir la bénédiction au sanctuaire',''],
    ['AU-DELÀ DES OMBRES','Découvrir la première relique',''],
    ['CHAPITRE ACCOMPLI','La première relique est entre tes mains','◆']
  ][stage];
}
function target(){
  const stage=questStage();
  if(['cabin','shop'].includes(p.scene))return {x:480,y:550};
  if(p.scene==='village')return stage===0||stage===2?{x:315,y:318}:{x:480,y:580};
  if(p.scene==='forest'){
    if(stage===0||stage===2)return{x:480,y:560};
    const remaining=gems.filter(a=>!p.crystals.includes(a.id));
    if(remaining.length)return remaining.sort((a,b)=>distance(a,p)-distance(b,p))[0];
    return {x:650,y:105};
  }
  if(p.scene==='crossing')return{x:825,y:380};
  if(p.scene==='cliff')return{x:550,y:136};
  if(p.scene==='sanctuary')return p.blessed?{x:715,y:290}:{x:300,y:290};
  if(p.scene==='threshold')return{x:475,y:320};
  if(p.scene==='vault'&&!p.relic)return{x:480,y:250};
  return null;
}
function hud(){
  $('hearts').innerHTML=Array.from({length:5},(_,i)=>`<svg class="${i<p.hp?'full':'empty'}" aria-hidden="true"><use href="#i-heart"/></svg>`).join('');
  $('hearts').setAttribute('aria-label',`${p.hp} cœurs sur 5`);$('coins').textContent=p.coins;
  $('crystals').innerHTML=`${p.crystals.length}<span class="denominator">/3</span>`;$('sword').textContent=p.sword;
  const [caption,title,count]=objective();$('quest-caption').textContent=caption;$('quest-title').textContent=title;$('quest-count').textContent=count;
  $('objective').setAttribute('aria-label',`Journal : ${title}`);
}
function showJournal(){
  const stage=questStage(), steps=[['Rencontrer Ariane','À Clairbois, près du grand chemin.'],['Retrouver les trois cristaux',`${p.crystals.length} sur 3 retrouvés dans la forêt des Lucioles.`],['Rapporter les cristaux à Ariane','Récompense : 15 pièces d’or.'],['Recevoir la bénédiction du Renard','Traverse le pont, puis le sentier des falaises.'],['Retrouver la première relique','Le portail du sanctuaire mène à la porte des Ombres.']];
  const content='<ul class="journal-list">'+steps.map(([title,hint],i)=>`<li class="${i<stage?'done':i===stage?'current':'locked'}"><span class="step-status">${i<stage?'✓':i===stage?'◆':'·'}</span><span>${title}</span><small>${hint}</small></li>`).join('')+'</ul>'+(stage===5?'<p style="margin-top:18px;color:#f4d69f">Le premier chapitre est accompli. Tu peux encore explorer Clairbois et ses environs.</p>':'');
  dialog('Ton journal',content,[],'L’HISTOIRE S’ÉCRIT EN CHEMIN',true);
}
function showMap(){
  const descriptions={village:'Village et rencontres',cabin:'Repos et premier coffre',shop:'Potions de soin',forest:'Trois cristaux à retrouver',crossing:'Vers les falaises',cliff:'Vers le sanctuaire',sanctuary:'Bénédiction et portail',threshold:'Entrée des Ombres',vault:'La première relique'};
  dialog('Les terres de Clairbois','<div class="map-list">'+Object.entries(names).map(([id,name])=>`<div class="map-place ${p.scene===id?'active':p.visited.includes(id)?'':'unvisited'}">${name}<small>${p.scene===id?'Tu es ici · ':''}${descriptions[id]}</small></div>`).join('')+'</div><p class="map-route">Depuis Clairbois, explore la forêt. Le pont, au nord-est, rejoint les falaises puis le sanctuaire. Le portail s’ouvre après la quête des cristaux et la bénédiction.</p>',[],'CARTE DU PREMIER CHAPITRE',true);
}
function showMenu(){
  dialog('Un instant au coin du feu',`Tu explores ${names[p.scene]}. Ta progression est enregistrée automatiquement sur ce navigateur.`,[
    ['Reprendre l’aventure',()=>{}],['Journal de quête',showJournal],['Carte des lieux',showMap],['Sauvegarder maintenant',()=>save(true)],['Plein écran',toggleFullscreen],[`Ambiance sonore : ${soundEnabled?'activée':'désactivée'}`,()=>{toggleSound();showMenu();}],['Les commandes',()=>dialog('Prendre la route','Téléphone : maintiens une direction avec le pouce gauche. À droite, utilise Interagir près d’un personnage ou d’un objet, et Attaquer pour manier ton épée. Clavier : flèches, ZQSD ou WASD; E pour interagir, Espace pour attaquer, J pour le journal, M pour la carte, Échap pour le menu. Maintiens Attaquer pour enchaîner les coups. Les cristaux se ramassent en passant dessus. Les lueurs dorées indiquent où poursuivre ta quête.')]
  ],'L’AVENTURE EST EN PAUSE');
}
function toggleFullscreen(){
  if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>say('Le plein écran est indisponible.'));}
  else if($('app').requestFullscreen)$('app').requestFullscreen().catch(()=>say('Le plein écran est indisponible sur ce navigateur.'));
  else say('Le plein écran est indisponible sur ce navigateur.');
}
let audio=null, ambienceTimer=null;
function tone(frequency,duration=.12,type='sine',volume=.04,delay=0){
  if(!soundEnabled||!audio)return;
  const start=audio.currentTime+delay, osc=audio.createOscillator(), amp=audio.createGain();osc.type=type;osc.frequency.setValueAtTime(frequency,start);amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(volume,start+.015);amp.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(amp);amp.connect(audio.destination);osc.start(start);osc.stop(start+duration+.04);
}
function chime(){tone(660,.22,'sine',.045);tone(880,.3,'sine',.035,.1);tone(1320,.4,'sine',.02,.2);}
function toggleSound(){
  if(soundEnabled){soundEnabled=false;clearInterval(ambienceTimer);audio?.suspend();say('Ambiance sonore désactivée.');return;}
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){say('Le son est indisponible sur ce navigateur.');return;}
  try{audio??=new Audio();audio.resume().catch(()=>{});soundEnabled=true;chime();ambienceTimer=setInterval(()=>{if(!document.hidden&&!$('modal').open){const note=[196,246.94,293.66,392,440][Math.floor(Math.random()*5)];tone(note,2.2,'sine',.012);tone(note*2,1.4,'sine',.006,.3);}},3200);say('Ambiance sonore activée.');}catch{say('Le son est indisponible sur ce navigateur.');}
}
function enter(scene,x,y){
  p.scene=scene;[p.x,p.y]=x===undefined?starts[scene]:[x,y];if(blocked(p.x,p.y))[p.x,p.y]=starts[scene];
  if(!p.visited.includes(scene))p.visited.push(scene);clearInput();particles.length=0;floats.length=0;inv=Math.max(inv,.6);cam.scene=null;fade=.9;bannerTime=3.3;
  $('location').textContent=names[scene];$('scene-note').textContent=sceneNotes[scene];$('location-banner').classList.add('visible');hud();save();
}
function near(){
  const list=[];
  for(const o of maps[p.scene])if(o.action&&o.collision){const r=o.collision,d=Math.hypot(p.x-(r.x+r.w/2),p.y-(r.y+r.h+9));if(d<80)list.push({id:o.action,d,x:r.x+r.w/2,y:r.y+r.h+9});}
  if(['cabin','shop'].includes(p.scene)&&Math.abs(p.x-480)<85&&p.y>505)list.push({id:'exit',d:Math.hypot(p.x-480,p.y-550),x:480,y:550});
  if(p.scene==='village'){const d=Math.hypot(p.x-315,p.y-318);if(d<72)list.push({id:'guide',d,x:315,y:318});}
  for(const e of exits[p.scene]||[]){const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<58)list.push({...e,d});}
  return list.sort((a,b)=>a.d-b.d)[0]||null;
}
function recover(text){const gain=5-p.hp;p.hp=5;if(gain)floating(p.x,p.y-55,`+${gain} vie`,'#c3e9a5');say(text);chime();}
function interact(){
  if(!ready||$('modal').open)return;
  const a=near();if(!a){say('Approche-toi d’un personnage, d’une porte ou d’un objet.');return;}
  switch(a.id){
    case 'cabin':case 'shop':case 'forest':case 'crossing':case 'cliff':case 'sanctuary':enter(a.id);break;
    case 'backForest':enter('forest',650,105);break;case 'backBridge':enter('crossing',825,380);break;case 'backCliff':enter('cliff',550,136);break;case 'backSanctuary':enter('sanctuary',715,315);break;case 'backGate':enter('threshold',475,325);break;
    case 'exit':if(p.scene==='forest')enter('village',480,585);else if(p.scene==='cabin')enter('village',160,285);else enter('village',457,285);break;
    case 'guide':
      if(p.done)dialog('Ariane','Les lucioles brillent à nouveau grâce à toi. Au-delà du pont et des falaises, le sanctuaire du Renard garde le passage vers les Ombres.');
      else if(p.crystals.length===3){p.quest=true;p.done=true;p.coins+=15;chime();burst(315,280,'#f4d48b',22);dialog('Les lumières sont revenues','Tu tends les trois cristaux à Ariane. La forêt respire à nouveau. « Le Renard veille sur toi. Rejoins son sanctuaire, au-delà du pont et des falaises. » Récompense : 15 pièces d’or.');}
      else {p.quest=true;dialog('Ariane, gardienne de Clairbois',p.crystals.length?`Tu as déjà trouvé ${p.crystals.length} cristal${p.crystals.length>1?'s':''}. Retrouve les autres dans la forêt, puis reviens me voir.`:'Les lumières de la forêt s’éteignent, une à une. Trois cristaux ont disparu entre les arbres. Peux-tu les retrouver ? Emprunte la porte au sud. Et méfie-toi des petites ombres violettes…');}break;
    case 'bed':recover('Un peu de repos… Tes cinq cœurs sont restaurés.');break;
    case 'fire':recover('La chaleur du foyer restaure tes cœurs.');burst(295,210,'#edba66',12);break;
    case 'chest':if(!p.chest){p.chest=true;p.coins+=5;floating(p.x,p.y-55,'+5 or','#f5d28b');burst(a.x,a.y-40,'#f2ca75',18);chime();say('Le coffre renfermait 5 pièces d’or.');}else say('Tu as déjà recueilli le trésor de ce coffre.');break;
    case 'desk':showJournal();break;
    case 'books':dialog('Chroniques des Sept Royaumes','« Trois lumières retrouvées. Une bénédiction offerte. Alors seulement s’ouvrira la porte où les ombres se souviennent. »');break;
    case 'merchant':dialog('Brik, marchand de petits miracles','Une potion restaure tes cinq cœurs. Prix : 5 pièces d’or.',[['Acheter une potion · 5 or',()=>{if(p.coins<5){say('Il te faut 5 pièces d’or.');return;}p.coins-=5;recover('La potion restaure tes cinq cœurs.');hud();save();}],['Une autre fois',()=>{}]],'LA BOUTIQUE DE BRIK');break;
    case 'forge':dialog('Cendre, maître de la forge',p.sword===2?'Ton épée est déjà renforcée. Les petites ombres ne résisteront qu’à un seul coup.':'Une lame plus solide pour affronter les ombres. L’amélioration coûte 10 pièces d’or.',p.sword===2?[]:[['Renforcer mon épée · 10 or',()=>{if(p.coins<10){say('Il te faut 10 pièces d’or.');return;}p.coins-=10;p.sword=2;chime();say('Épée renforcée. Tes coups infligent deux fois plus de dégâts.');hud();save();}],['Une autre fois',()=>{}]],'LA FORGE DE CLAIRBOIS');break;
    case 'tower':p.towerSeen=true;dialog('Au-dessus des cimes','Du haut de la tour, tu distingues un pont au nord-est. Il rejoint le sentier des falaises. Plus loin, une lueur ancienne émane du sanctuaire.');break;
    case 'villageSign':dialog('Bienvenue à Clairbois','Au nord : cabane, boutique et forge. Au sud : la forêt des Lucioles. Ariane t’attend près du chemin du village.');break;
    case 'forestSign':case 'crossingSign':dialog('Le chemin du sanctuaire','Le pont des Lucioles rejoint le sentier des falaises. Au bout du sentier, approche l’autel du Renard.');break;
    case 'shrine':p.blessed=true;recover('Tu reçois la bénédiction du Renard.');burst(300,245,'#f5d69d',35);dialog('La bénédiction du Renard','Une chaleur familière te traverse. Tes cœurs sont restaurés. Si tu as rapporté les trois cristaux à Ariane, le portail à l’est est désormais prêt à s’ouvrir.');break;
    case 'portal':if(!p.done||!p.blessed)dialog('Un passage encore endormi',!p.done?'Rapporte les trois cristaux à Ariane, à Clairbois. Puis reçois la bénédiction à l’autel du Renard.':'Approche l’autel du Renard, à l’ouest du sanctuaire, pour recevoir sa bénédiction.');else enter('threshold');break;
    case 'demon':if(p.done&&p.blessed)enter('vault');else say('L’ancienne porte attend les cristaux et la bénédiction.');break;
    case 'relic':if(!p.relic){p.relic=true;p.coins+=20;burst(480,235,'#f7da94',45);chime();dialog('La première relique','Sous la poussière du temps, un éclat demeure. La première relique des Sept Royaumes est à toi. Récompense : 20 pièces d’or. Le premier chapitre de Renaissance est accompli. Tu peux poursuivre ton exploration de Clairbois.');}else say('Tu portes déjà la première relique.');break;
    case 'house':dialog('Une maison de Clairbois','De la lumière filtre par la fenêtre. Les habitants se reposent tandis que tu veilles sur les lumières de la forêt.');break;
    case 'stage':dialog('La scène de Clairbois','Un jour, les artistes des Sept Royaumes se retrouveront ici. Pour le moment, le village attend le retour de ses lumières.');break;
  }
  hud();save();
}
function burst(x,y,color,count=12){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=18+Math.random()*65;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.5+Math.random()*.6,max:1.1,color,size:1+Math.random()*2});}}
function floating(x,y,text,color='#f6d399'){floats.push({x,y,text,color,life:1.2});}
function attack(){
  if(!ready||$('modal').open||attackCooldown>0)return;
  attackTime=.28;attackCooldown=.44;tone(180,.08,'triangle',.035);$('atk').classList.add('striking');
  if(p.scene==='forest'){
    for(const m of mobs){const dx=m.x-p.x,dy=m.y-p.y;if(Math.hypot(dx,dy)<78&&dx*face.x+dy*face.y>-20){m.hp-=p.sword;m.hit=.22;floating(m.x,m.y-35,`−${p.sword}`,'#ffe0b2');burst(m.x,m.y-12,'#dab6ff',9);const d=Math.hypot(dx,dy)||1,nx=m.x+dx/d*19,ny=m.y+dy/d*19;if(!blocked(nx,ny)){m.x=nx;m.y=ny;}}}
    const dead=mobs.filter(m=>m.hp<=0);for(const m of dead){p.coins+=2;if(!p.slimes.includes(m.id))p.slimes.push(m.id);burst(m.x,m.y-10,'#b897d8',18);floating(m.x,m.y-48,'+2 or','#f7cf80');}
    mobs=mobs.filter(m=>m.hp>0);if(dead.length){hud();save();}
  }
}
function update(dt){
  time+=dt;fade=Math.max(0,fade-dt*2.8);
  if(notice>0&&(notice-=dt)<=0)$('msg').classList.remove('visible');
  if(bannerTime>0&&(bannerTime-=dt)<=0)$('location-banner').classList.remove('visible');
  if(saveNotice>0&&(saveNotice-=dt)<=0)$('save-state').classList.remove('visible');
  if($('modal').open||!ready)return;
  autoClock+=dt;if(autoClock>20){save();autoClock=0;}
  keys=new Set([...keyboard,...pointers.values()]);
  let dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up'));moving=!!(dx||dy);
  if(moving){const l=Math.hypot(dx,dy);dx/=l;dy/=l;face={x:dx,y:dy};const step=170*dt;if(!blocked(p.x+dx*step,p.y))p.x+=dx*step;if(!blocked(p.x,p.y+dy*step))p.y+=dy*step;walk+=dt*11;}
  attackTime=Math.max(0,attackTime-dt);attackCooldown=Math.max(0,attackCooldown-dt);inv=Math.max(0,inv-dt);shake=Math.max(0,shake-dt*18);
  if(attackTime===0)$('atk').classList.remove('striking');if(heldAttack)attack();
  if(p.scene==='forest'){
    for(const gem of gems)if(!p.crystals.includes(gem.id)&&distance(gem,p)<30){p.crystals.push(gem.id);burst(gem.x,gem.y-10,'#b6faff',24);floating(gem.x,gem.y-50,'Cristal retrouvé','#b6faff');chime();say(p.crystals.length===3?'Les trois cristaux sont réunis. Retourne voir Ariane !':`Cristal retrouvé · ${p.crystals.length} sur 3`);hud();save();}
    for(const m of mobs){m.hit=Math.max(0,m.hit-dt);const dx=p.x-m.x,dy=p.y-m.y,l=Math.hypot(dx,dy);if(l<165&&l>26&&m.hit===0){const nx=m.x+dx/l*39*dt,ny=m.y+dy/l*39*dt;if(!blocked(nx,m.y))m.x=nx;if(!blocked(m.x,ny))m.y=ny;}if(l<28&&inv<=0&&m.hit===0){p.hp--;inv=1.4;shake=3.5;burst(p.x,p.y-20,'#f3b98c',9);tone(110,.14,'triangle',.03);floating(p.x,p.y-66,'−1','#f7a99b');if(p.hp<=0){p.hp=5;enter('cabin');say('Le foyer te ramène à la vie. Ta quête continue.');}hud();save();}}
  }
  for(let i=particles.length-1;i>=0;i--){const a=particles[i];a.life-=dt;if(a.life<=0){particles.splice(i,1);continue;}a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=32*dt;}
  for(let i=floats.length-1;i>=0;i--){floats[i].life-=dt;floats[i].y-=19*dt;if(floats[i].life<=0)floats.splice(i,1);}
  const context=near(), id=context?.id||'';
  if(lastContext!==id){$('act').classList.toggle('ready',!!context);$('act-label').textContent=context?(labels[id]||'Interagir'):'Interagir';$('act').setAttribute('aria-label',context?`${labels[id]||'Interagir'} · ${names[p.scene]}`:'Interagir avec un objet proche');lastContext=id;}
}

function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function path(ctx,points){ctx.lineCap='round';ctx.lineJoin='round';for(const [width,color] of [[76,'#324b2d'],[67,'#77754b'],[58,'#a98d59'],[45,'#b59b65']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}ctx.lineCap='butt';}
function ground(scene){
  if(groundCache[scene])return groundCache[scene];
  const b=bounds(scene), canvas=document.createElement('canvas');canvas.width=b.w;canvas.height=b.h;const c=canvas.getContext('2d',{willReadFrequently:true}),rand=seeded(7632+Object.keys(maps).indexOf(scene));
  const room=['cabin','shop','vault'].includes(scene);
  if(room){
    c.fillStyle='#17241f';c.fillRect(0,0,b.w,b.h);c.fillStyle='#35291e';c.fillRect(53,48,854,535);
    for(let y=60;y<575;y+=25){const offset=(Math.floor(y/25)%2)*52;for(let x=65-offset;x<894;x+=104){c.fillStyle=['#815c37','#8c623b','#966d42','#88603a'][Math.floor(rand()*4)];c.fillRect(Math.max(65,x),y,Math.min(102,894-Math.max(65,x)),23);c.fillStyle='#c2985825';c.fillRect(Math.max(65,x+4),y+2,Math.min(93,888-Math.max(65,x+4)),1);for(let i=0;i<3;i++){c.fillStyle='#382a1626';c.fillRect(x+rand()*90,y+5+rand()*15,15+rand()*45,1);}}}
    c.fillStyle='#3f2d21';c.fillRect(55,48,850,20);c.fillRect(55,570,850,16);c.fillRect(55,55,12,520);c.fillRect(893,55,12,520);c.fillStyle='#a5824b';c.fillRect(430,550,100,27);c.fillStyle='#684d2b';for(let x=437;x<530;x+=17)c.fillRect(x,550,1,26);
    const shade=c.createLinearGradient(0,60,0,145);shade.addColorStop(0,'#1d160b88');shade.addColorStop(1,'#1d160b00');c.fillStyle=shade;c.fillRect(68,68,824,100);
  }else{
    const dark=['cliff','threshold'].includes(scene);c.fillStyle=dark?'#203a32':scene==='sanctuary'?'#2b4c36':'#365a33';c.fillRect(0,0,b.w,b.h);
    for(let i=0;i<9000;i++){const x=rand()*b.w,y=rand()*b.h;c.fillStyle=dark?['#294537','#1c352e','#34513c'][i%3]:['#456b3c','#3c6235','#31552f','#527a4238'][i%4];c.fillRect(x,y,4+rand()*15,2+rand()*6);}
    if(scene==='village'){path(c,[[160,280],[160,300],[480,300],[760,300],[760,280]]);path(c,[[480,300],[480,590]]);path(c,[[760,300],[990,330],[1120,360],[1120,650],[900,730],[480,730],[480,590]]);}
    if(scene==='forest'){path(c,[[480,590],[480,440],[290,320],[530,110],[650,105]]);path(c,[[480,440],[840,525],[1020,500],[1130,610],[960,770],[480,730],[480,590]]);}
    if(scene==='sanctuary'){path(c,[[480,560],[480,335],[300,320]]);path(c,[[480,335],[715,315]]);}
    if(scene==='threshold')path(c,[[480,560],[480,320]]);
    if(scene==='crossing'){c.fillStyle='#174a58';c.fillRect(292,0,375,b.h);const water=c.createLinearGradient(292,0,667,0);water.addColorStop(0,'#163e4788');water.addColorStop(.3,'#36717e55');water.addColorStop(1,'#092c3e77');c.fillStyle=water;c.fillRect(292,0,375,b.h);path(c,[[60,190],[270,190]]);path(c,[[690,350],[825,380],[940,400]]);}
    for(let i=0;i<2200;i++){const x=rand()*b.w,y=rand()*b.h;if(scene==='crossing'&&x>285&&x<675||scene==='cliff')continue;const pixel=c.getImageData(Math.floor(x),Math.floor(y),1,1).data;if(pixel[0]>105){c.fillStyle=i%2?'#ddc79855':'#77684955';c.fillRect(x,y,1+rand()*3,1+rand()*2);}else{c.fillStyle=['#8d9e55a0','#537b43','#244b2f','#75974c80'][i%4];c.fillRect(x,y,1,3+rand()*4);c.fillRect(x-2,y+2,1,3);c.fillRect(x+2,y+1,1,3);if(i%43===0){c.fillStyle='#dec99099';c.fillRect(x,y-1,2,2);}}}
    // Soft pools of light break up the ground without concealing its texture.
    for(const [x,y] of [[220,200],[810,420],[1080,730]]){const light=c.createRadialGradient(x,y,10,x,y,190);light.addColorStop(0,'#d8ca7320');light.addColorStop(1,'#d8ca7300');c.fillStyle=light;c.fillRect(x-190,y-190,380,380);}
  }
  groundCache[scene]=canvas;return canvas;
}
function shadow(x,y,w=22,alpha=.25){g.fillStyle=`rgba(7,22,13,${alpha})`;g.beginPath();g.ellipse(x,y,w,6,0,0,Math.PI*2);g.fill();}
function drawSprite(o){
  if(o.x+o.w<cam.x-30||o.x>cam.x+cam.w+30||o.y+o.h<cam.y-40||o.y>cam.y+cam.h+40)return;
  const im=sprites[o.id];if(!im?.naturalWidth)return;
  if(o.collision&&!roomScene())shadow(o.collision.x+o.collision.w/2,o.collision.y+o.collision.h,o.collision.w*.55,.25);
  const obscures=treeTypes.has(o.id)&&o.collision&&p.y<o.collision.y+o.collision.h&&p.y>o.y&&p.x>o.x&&p.x<o.x+o.w;
  g.save();if(obscures)g.globalAlpha=.4;
  const sway=treeTypes.has(o.id)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches?Math.sin(time*.7+o.x)*.7:0;
  g.drawImage(im,o.x+sway,o.y,o.w,o.h);g.restore();
  if(o.id==='chest'&&((o.action==='chest'&&p.chest)||(o.action==='relic'&&p.relic))){g.fillStyle='#1721165c';g.fillRect(o.x+o.w*.1,o.y+o.h*.25,o.w*.8,o.h*.65);}
}
function fox(){
  if(inv>0&&Math.floor(inv*11)%2)return;
  shadow(p.x,p.y+1,20,.3);const im=sprites.hero;
  const bob=moving?Math.sin(walk)*1.8:Math.sin(time*2)*.65,tilt=moving?Math.sin(walk)*.018:0;
  g.save();g.translate(p.x,p.y+bob);g.rotate(tilt);
  if(im?.naturalWidth){let col=0,row=0;if(Math.abs(face.x)>Math.abs(face.y)){col=1;row=face.x<0?1:0;}else if(face.y<0)row=1;const sw=im.naturalWidth/2,sh=im.naturalHeight/2;g.drawImage(im,col*sw,row*sh,sw,sh,-49,-87,98,98);}
  else {g.fillStyle='#d78032';g.fillRect(-13,-36,26,31);g.fillStyle='#f3dfaf';g.fillRect(-10,-20,20,10);}
  g.restore();
  if(attackTime>0){const phase=1-attackTime/.28,a=Math.atan2(face.y,face.x),start=a-1.1+phase*1.5;g.save();g.strokeStyle='#fff0b8';g.lineWidth=4;g.globalAlpha=1-phase*.6;g.beginPath();g.arc(p.x,p.y-22,48,start-.9,start+.65);g.stroke();g.strokeStyle='#d4bd77';g.lineWidth=8;g.globalAlpha=.28;g.beginPath();g.arc(p.x,p.y-22,41,start-.7,start+.6);g.stroke();g.restore();}
}
function guide(){
  const x=315,y=318;shadow(x,y,17);g.save();g.translate(x,y+Math.sin(time*2)*.5);
  const im=sprites.ariane;if(im?.naturalWidth)g.drawImage(im,-32,-92,64,96);g.restore();
  marker(x,y-102,(!p.quest||p.crystals.length===3&&!p.done)?'!':'·');
  g.font='600 12px system-ui';g.textAlign='center';g.fillStyle='#101e16cc';g.fillRect(x-29,y+11,58,19);g.fillStyle='#f4dfb7';g.fillText('Ariane',x,y+24);g.textAlign='left';
}
function slime(m){
  const hop=Math.sin(time*4+m.id*2),x=m.x,y=m.y;shadow(x,y,19,.22);g.save();g.translate(x,y-13-Math.abs(hop)*2);g.scale(1+hop*.04,1-hop*.05);
  const fill=g.createRadialGradient(-6,-10,2,0,0,23);fill.addColorStop(0,m.hit?'#f7e4ff':'#aa83c0');fill.addColorStop(.45,m.hit?'#d4b4ec':'#80609f');fill.addColorStop(1,'#483758');g.fillStyle=fill;g.strokeStyle='#343048';g.lineWidth=2;g.beginPath();g.moveTo(-20,9);g.bezierCurveTo(-23,-15,-11,-22,1,-21);g.bezierCurveTo(18,-21,25,-7,20,9);g.quadraticCurveTo(1,18,-20,9);g.fill();g.stroke();g.fillStyle='#c9addc';g.fillRect(-11,-13,5,3);g.fillRect(-14,-9,3,3);g.fillStyle='#eee2cf';g.fillRect(-9,-4,5,6);g.fillRect(6,-4,5,6);g.fillStyle='#28352d';g.fillRect(-6,-2,2,4);g.fillRect(6,-2,2,4);g.fillStyle='#9f79a0';g.fillRect(-14,4,4,2);g.fillRect(11,4,4,2);g.restore();
  if(m.hp<2){g.fillStyle='#193225';g.fillRect(x-15,y-42,30,4);g.fillStyle='#d3c48b';g.fillRect(x-15,y-42,15*m.hp,4);}
}
function glow(x,y,r,color){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'#00000000');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}
function marker(x,y,text='◆'){
  const bob=Math.sin(time*3)*3;g.save();g.translate(x,y+bob);g.fillStyle='#182c21dd';g.strokeStyle='#e9c982';g.lineWidth=1;g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#f8df9c';g.font='bold 14px Georgia';g.textAlign='center';g.fillText(text,0,5);g.restore();
}
function drawGem(a){const y=a.y-15+Math.sin(time*2.6+a.id)*4;shadow(a.x,a.y,12,.2);glow(a.x,y,31,'#8bdde145');const im=sprites.crystal;if(im?.naturalWidth)g.drawImage(im,a.x-13,y-20,26,37);else{g.fillStyle='#b4eff3';g.beginPath();g.moveTo(a.x,y-18);g.lineTo(a.x+10,y);g.lineTo(a.x,y+17);g.lineTo(a.x-10,y);g.closePath();g.fill();}g.fillStyle='#e6ffff';g.fillRect(a.x-3,y-9,2,3);}
function atmospheric(){
  if(p.scene==='cabin'){const flicker=1+Math.sin(time*7)*.035;glow(295,211,150*flicker,'#fbbd4d26');glow(190,370,80,'#edc17714');if(Math.random()<.12)particles.push({x:295+(Math.random()-.5)*20,y:204,vx:(Math.random()-.5)*5,vy:-18,life:.8,max:1,color:'#f6cf83',size:1});}
  if(p.scene==='sanctuary'){glow(300,245,110,'#f5ce6b1f');glow(715,190,140,p.done&&p.blessed?'#b596ec29':'#79979e14');}
  if(!roomScene())for(let i=0;i<(p.scene==='forest'?38:15);i++){const b=bounds(),x=((i*173+100)+Math.sin(time*.32+i)*28)%b.w,y=((i*137+65)+Math.cos(time*.27+i)*20)%b.h;if(x<cam.x||x>cam.x+cam.w||y<cam.y||y>cam.y+cam.h)continue;const a=.15+Math.max(0,Math.sin(time*1.4+i*2))*.6;g.globalAlpha=a;g.fillStyle=i%3?'#eadba3':'#b5ecc0';g.fillRect(x,y,2,2);if(i%4===0)glow(x,y,10,'#f3ec9c1c');g.globalAlpha=1;}
}
function resize(){
  const r=C.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),width=Math.round(r.width*dpr),height=Math.round(r.height*dpr);
  if(width<1||height<1)return;
  if(C.width!==width||C.height!==height){C.width=width;C.height=height;g.imageSmoothingEnabled=false;cam.scene=null;}
  cam.cssW=r.width;cam.cssH=r.height;cam.top=$('game-header').getBoundingClientRect().bottom+26;cam.bottom=r.height-$('controls').getBoundingClientRect().top+20;
}
function camera(dt){
  const b=bounds(),portrait=cam.cssW<600&&cam.cssH>cam.cssW,short=cam.cssH<500;
  const viewW=portrait?490:short?900:Math.min(1040,cam.cssW*.95);
  cam.zoom=C.width/viewW;cam.w=viewW;cam.h=C.height/cam.zoom;
  const cssZoom=cam.cssW/viewW,safeTop=Math.min(cam.top,cam.cssH*.3),safeBottom=Math.min(cam.bottom,cam.cssH*.32),focus=safeTop+(cam.cssH-safeTop-safeBottom)*.55;
  const minY=-safeTop/cssZoom,maxY=b.h-(cam.cssH-safeBottom)/cssZoom;
  const tx=b.w>cam.w?clamp(p.x-cam.w/2,0,b.w-cam.w):(b.w-cam.w)/2,ty=minY>maxY?(minY+maxY)/2:clamp(p.y-focus/cssZoom,minY,maxY);
  if(cam.scene!==p.scene){cam.x=tx;cam.y=ty;cam.scene=p.scene;}else{const ease=1-Math.exp(-10*dt);cam.x+=(tx-cam.x)*ease;cam.y+=(ty-cam.y)*ease;}
}
function draw(dt){
  camera(dt);g.setTransform(1,0,0,1,0,0);g.fillStyle=roomScene()?'#15231e':'#294a30';g.fillRect(0,0,C.width,C.height);
  const jx=shake?Math.sin(time*113)*shake:0,jy=shake?Math.cos(time*93)*shake:0;
  g.save();g.setTransform(cam.zoom,0,0,cam.zoom,-cam.x*cam.zoom+jx,-cam.y*cam.zoom+jy);g.drawImage(ground(p.scene),0,0);
  if(p.scene==='crossing'){g.fillStyle='#93c5bc29';for(let i=0;i<35;i++)g.fillRect(305+(i*71)%345,(i*47+time*13)%600,9+i%18,2);}
  const list=[];
  for(const o of maps[p.scene])list.push({y:o.collision?o.collision.y+o.collision.h:o.id==='rug'||['bridge','cliff_path'].includes(o.id)?-1000:o.y+o.h-15,fn:()=>drawSprite(o)});
  if(p.scene==='village')list.push({y:318,fn:guide});
  if(p.scene==='forest'){for(const m of mobs)list.push({y:m.y,fn:()=>slime(m)});for(const a of gems)if(!p.crystals.includes(a.id))list.push({y:a.y,fn:()=>drawGem(a)});}
  // Exit stones are readable from either direction and are real interaction points.
  for(const e of exits[p.scene]||[]){g.strokeStyle='#d8c48a80';g.lineWidth=1;g.beginPath();g.ellipse(e.x,e.y,22,9,0,0,Math.PI*2);g.stroke();g.fillStyle='#14281fbb';g.fillRect(e.x-50,e.y+18,100,20);g.fillStyle='#e5dab8';g.textAlign='center';g.font='11px system-ui';g.fillText(e.label,e.x,e.y+32);g.textAlign='left';}
  if(['cabin','shop'].includes(p.scene)){g.fillStyle='#f4d69c';g.textAlign='center';g.font='10px system-ui';g.fillText('CLAIRBOIS',480,567);g.textAlign='left';}
  list.push({y:p.y,fn:fox});list.sort((a,b)=>a.y-b.y).forEach(o=>o.fn());
  atmospheric();
  const t=target();if(t&&distance(t,p)>75){g.strokeStyle='#edd59a65';g.lineWidth=1;g.beginPath();g.ellipse(t.x,t.y+7,20+Math.sin(time*2)*2,8,0,0,Math.PI*2);g.stroke();}
  const context=near();if(context&&context.id!=='guide'){marker(context.x,context.y-67,'·');}
  for(const a of particles){g.globalAlpha=Math.min(1,a.life*1.5);g.fillStyle=a.color;g.fillRect(a.x,a.y,a.size,a.size);}g.globalAlpha=1;
  for(const a of floats){g.globalAlpha=Math.min(1,a.life*2);g.font='bold 12px system-ui';g.textAlign='center';g.strokeStyle='#14221bd9';g.lineWidth=3;g.strokeText(a.text,a.x,a.y);g.fillStyle=a.color;g.fillText(a.text,a.x,a.y);}g.globalAlpha=1;g.textAlign='left';g.restore();
  // A subtle vignette gives depth without darkening the playable center.
  const v=g.createRadialGradient(C.width*.5,C.height*.48,C.width*.13,C.width*.5,C.height*.5,Math.max(C.width,C.height)*.72);v.addColorStop(0,'#071b0f00');v.addColorStop(.65,'#071b0f06');v.addColorStop(1,'#071b0f61');g.fillStyle=v;g.fillRect(0,0,C.width,C.height);
  if(inv>1.05){g.fillStyle=`rgba(150,44,32,${(inv-1.05)*.15})`;g.fillRect(0,0,C.width,C.height);}
  if(fade>0){g.fillStyle=`rgba(12,26,18,${fade})`;g.fillRect(0,0,C.width,C.height);}
  wayfinder(t);
}
function wayfinder(t){
  const el=$('wayfinder');if(!t||$('modal').open){el.classList.remove('active');return;}
  const scale=cam.cssW/cam.w,x=(t.x-cam.x)*scale,y=(t.y-cam.y)*scale;
  const top=cam.top+10,bottom=cam.cssH-cam.bottom-5,left=20,right=cam.cssW-48;
  const off=x<left||x>right||y<top||y>bottom;
  el.classList.toggle('active',off);if(!off)return;
  el.style.left=`${clamp(x,left,right)}px`;el.style.top=`${clamp(y,top,Math.max(top,bottom))}px`;$('wayfinder-distance').textContent=Math.max(1,Math.round(distance(t,p)/10))+' m';
}
const keymap={ArrowUp:'up',w:'up',z:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',q:'left',ArrowRight:'right',d:'right'};
window.addEventListener('keydown',e=>{
  const k=keymap[e.key]||keymap[e.key.toLowerCase()];
  if($('modal').open){if(e.key==='Escape'){e.preventDefault();closeDialog();}return;}
  if(k||e.code==='Space'||['e','j','m','Escape'].includes(e.key.toLowerCase()==='escape'?'Escape':e.key.toLowerCase()))e.preventDefault();
  if(k)keyboard.add(k);else if(e.code==='Space'){heldAttack=true;if(!e.repeat)attack();}else if(!e.repeat){if(e.key.toLowerCase()==='e')interact();if(e.key.toLowerCase()==='j')showJournal();if(e.key.toLowerCase()==='m')showMap();if(e.key==='Escape')showMenu();}
});
window.addEventListener('keyup',e=>{const k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k)keyboard.delete(k);if(e.code==='Space')heldAttack=false;});
window.addEventListener('blur',clearInput);
document.querySelectorAll('[data-key]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{if($('modal').open)return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);b.classList.add('pressed');});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(b.dataset.key))b.classList.remove('pressed');});
});
$('atk').addEventListener('pointerdown',e=>{e.preventDefault();$('atk').setPointerCapture(e.pointerId);heldAttack=true;attack();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('atk').addEventListener(event,()=>{heldAttack=false;});
$('atk').addEventListener('click',e=>{if(e.detail===0)attack();});
$('act').onclick=interact;$('menu').onclick=showMenu;$('objective').onclick=showJournal;$('map').onclick=showMap;$('close').onclick=closeDialog;
$('modal').addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
$('modal').addEventListener('close',()=>{document.body.classList.remove('paused');clearInput();last=performance.now();});
window.addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();save();audio?.suspend();}else{last=performance.now();if(soundEnabled)audio?.resume().catch(()=>{});}});
window.addEventListener('resize',resize);new ResizeObserver(resize).observe($('app'));
function loop(now){const dt=last?Math.min(.04,Math.max(0,(now-last)/1000)):1/60;last=now;update(dt);if(ready)draw(dt);requestAnimationFrame(loop);}
async function boot(){
  readSave();hud();resize();$('dialog-footer').textContent='Renaissance V0.4 · MEYDEN';let loaded=0;const ids=[...new Set(Object.values(maps).flat().map(o=>o.id)),'crystal','hero','ariane'];
  const failed=[];
  await Promise.all(ids.map(id=>new Promise(resolve=>{const im=new Image();sprites[id]=im;im.onload=()=>{loaded++;$('loading-bar').style.width=`${loaded/ids.length*100}%`;resolve();};im.onerror=()=>{failed.push(id);loaded++;resolve();};im.src=id==='hero'?'assets/fox-adventurer-v04.webp':id==='ariane'?'assets/ariane-v04.webp':`assets/${id}.webp`;})));
  if(failed.length){$('loading-label').textContent='Certaines ressources sont indisponibles. Recharge la page pour réessayer.';if(failed.length>3)return;}
  ready=true;fade=1;enter(p.scene,p.x,p.y);$('loader').classList.add('departing');setTimeout(()=>$('loader').hidden=true,600);
  say(p.quest?'Ton aventure reprend là où tu l’as laissée.':'Bienvenue à Clairbois. Ariane t’attend près du chemin.',4);last=performance.now();requestAnimationFrame(loop);
}
window.renaissance=Object.freeze({version:VERSION,getState:()=>JSON.parse(JSON.stringify(p)),getObjective:()=>objective()[1]});
boot().catch(()=>{$('loading-label').textContent='Le jeu n’a pas pu démarrer. Recharge la page pour réessayer.';});
