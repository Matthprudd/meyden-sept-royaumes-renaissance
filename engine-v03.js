
'use strict';
const C=document.getElementById('game'),g=C.getContext('2d'),W=C.width,H=C.height, $=id=>document.getElementById(id); g.imageSmoothingEnabled=false;
const embedded=window.renaissanceAssets;
const sprites={}; for(const n of ['cabin','house','shop','forge','gate','stage','inn','tree','tree2','tree3','pine','bush','flower','rock','crystal','bed','table','chair','shelf','chest','rug','desk','plant','lamp','signpost','bridge','magic_portal','cliff_path','fallen_log','fireplace','bookcase','fox_shrine','watchtower','demon_gate']){let im=new Image();im.src=embedded[n];sprites[n]=im;}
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
const initial=()=>({scene:'village',x:480,y:320,hp:5,coins:0,crystals:[],quest:false,done:false,chest:false,slimes:[],sword:1,blessed:false,towerSeen:false,relic:false});let p=initial(),face={x:0,y:1},keys=new Set(),attackTime=0,inv=0,notice=0,last=performance.now(),running=true;const saveKey='meyden-renaissance-v01';
const gems=[{id:0,x:198,y:260},{id:1,x:525,y:145},{id:2,x:738,y:460}],enemies=[{id:0,x:360,y:165,hp:2},{id:1,x:585,y:425,hp:2},{id:2,x:770,y:265,hp:2}];let mobs=enemies.map(e=>({...e}));
function say(s,t=3){$('msg').textContent=s;notice=t;}function hud(){$('hud').textContent=`${names[p.scene]} · Vie ${'♥'.repeat(p.hp)}${'♡'.repeat(5-p.hp)} · Or ${p.coins} · Cristaux ${p.crystals.length}/3 · Épée ${p.sword}`;}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(p));say('Partie sauvegardée.');}catch{say('Sauvegarde indisponible dans ce navigateur.');}}
try{const s=JSON.parse(localStorage.getItem(saveKey));if(s&&maps[s.scene]&&Number.isFinite(s.x)&&Number.isFinite(s.y)&&Array.isArray(s.crystals)&&Array.isArray(s.slimes)&&Number.isInteger(s.hp)&&s.hp>=1&&s.hp<=5)p={...initial(),...s};}catch{}mobs=mobs.filter(m=>!p.slimes.includes(m.id));
function inside(x,y,r,pad=0){return x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad;}
function blocked(x,y){const room=roomScene();if(p.scene==='crossing'&&x>292&&x<667&&lineDistance(x,y,292,176,667,343)>19)return true;if(p.scene==='cliff'&&trailDistance(x,y)>28)return true;if(x<(room?75:16)||x>(room?885:944)||y<(room?72:25)||y>(room?562:583))return true;return maps[p.scene].some(o=>o.collision&&inside(x,y,o.collision,10));}
if(blocked(p.x,p.y))[p.x,p.y]=starts[p.scene];
function enter(scene,x,y){p.scene=scene;[p.x,p.y]=x===undefined?starts[scene]:[x,y];if(blocked(p.x,p.y))[p.x,p.y]=starts[scene];keys.clear();say(names[scene]);hud();}
function near(){let a=[];for(const o of maps[p.scene])if(o.action){let r=o.collision;let x=r.x+r.w/2,y=r.y+r.h+5;let d=Math.hypot(p.x-x,p.y-y);if(d<76)a.push({id:o.action,d});}if((p.scene==='cabin'||p.scene==='shop')&&Math.abs(p.x-480)<86&&p.y>515)a.push({id:'exit',d:Math.hypot(p.x-480,p.y-550)});if(p.scene==='forest'&&Math.abs(p.x-480)<85&&p.y>515)a.push({id:'exit',d:Math.hypot(p.x-480,p.y-550)});if(p.scene==='village'&&Math.hypot(p.x-315,p.y-310)<60)a.push({id:'guide',d:Math.hypot(p.x-315,p.y-310)});for(const e of exits[p.scene]||[]){const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<55)a.push({id:e.id,d});}return a.sort((a,b)=>a.d-b.d)[0];}
function dialog(title,body,opts=[]){keys.clear();$('mt').textContent=title;$('mb').textContent=body;$('mo').replaceChildren();for(const [label,fn] of opts){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();hud();$('modal').close();};$('mo').append(b);}if(!$('modal').open)$('modal').showModal();}
function interact(){if($('modal').open)return;let a=near();if(!a){say('Approche-toi d’une porte ou d’un objet.');return;}switch(a.id){case 'cabin':case 'shop':case 'forest':case 'crossing':case 'cliff':case 'sanctuary':enter(a.id);break;
case 'backForest':enter('forest',650,105);break;case 'backBridge':enter('crossing',825,380);break;case 'backCliff':enter('cliff',550,136);break;case 'backSanctuary':enter('sanctuary',715,315);break;case 'backGate':enter('threshold',475,325);break;
case 'villageSign':dialog('Panneau de Clairbois','Nord : cabane, boutique et forge. Sud : forêt des Lucioles.');break;
case 'forestSign':case 'crossingSign':dialog('Panneau','Vers le pont des Lucioles, puis les falaises et le sanctuaire du Renard.');break;
case 'tower':p.towerSeen=true;dialog('Tour de guet','Depuis le poste de guet, tu repères le pont au nord-est, puis le sentier des falaises et le sanctuaire.');break;
case 'fire':p.hp=5;say('La chaleur du foyer restaure tes cœurs.');break;
case 'books':dialog('Chroniques des Sept Royaumes','Trois cristaux retrouvés et la bénédiction du Renard ouvrent le portail des Ombres.');break;
case 'shrine':p.hp=5;p.blessed=true;save();say('Bénédiction du Renard reçue. Vie restaurée et partie sauvegardée.');break;
case 'portal':if(!p.done||!p.blessed)dialog('Portail ancien','Il faut terminer la quête des trois cristaux auprès d’Ariane et recevoir la bénédiction du Renard.');else enter('threshold');break;
case 'demon':if(p.done&&p.blessed)enter('vault');else say('La porte est scellée.');break;
case 'relic':if(!p.relic){p.relic=true;p.coins+=20;save();dialog('Relique des Ombres','Tu as trouvé la première relique et 20 pièces. Fin de la boucle V0.2.');}else say('La relique a déjà été récupérée.');break;case 'exit':if(p.scene==='forest')enter('village',480,400);else if(p.scene==='cabin')enter('village',160,285);else enter('village',457,285);break;case 'guide':if(p.done)dialog('Ariane','Clairbois te remercie, héros !');else if(p.crystals.length===3){p.done=true;p.coins+=15;dialog('Quête accomplie','Tu as retrouvé les trois cristaux. Récompense : 15 pièces.');}else{p.quest=true;dialog('Ariane','Retrouve les trois cristaux dans la forêt. La porte au sud mène à la forêt.');}break;case 'bed':p.hp=5;say('Tu te reposes. Vie restaurée.');break;case 'chest':if(!p.chest){p.chest=true;p.coins+=5;say('Coffre ouvert : 5 pièces !');}else say('Le coffre est vide.');break;case 'merchant':dialog('Brik — Boutique','Une potion restaure tous tes cœurs. Prix : 5 pièces.',[['Acheter (5 or)',()=>{if(p.coins>=5){p.coins-=5;p.hp=5;say('Potion utilisée.');}else say('Pas assez d’or.');}]]);break;case 'forge':dialog('Forge de Cendre','Amélioration de l’épée : 10 pièces.',[['Améliorer (10 or)',()=>{if(p.sword>1)say('Épée déjà améliorée.');else if(p.coins>=10){p.coins-=10;p.sword=2;say('Épée renforcée !');}else say('Pas assez d’or.');}]]);break;case 'desk':dialog('Journal',p.done?'Quête terminée.':p.quest?'Retrouver les trois cristaux et revenir voir Ariane.':'Parler à Ariane au village.');break;default:say('Lieu réservé à une prochaine version.');}hud();}
function attack(){if($('modal').open||attackTime>0)return;attackTime=.28;if(p.scene==='forest'){for(const m of mobs){let dx=m.x-p.x,dy=m.y-p.y;if(Math.hypot(dx,dy)<64&&(dx*face.x+dy*face.y)>-12)m.hp-=p.sword;}for(const m of mobs.filter(m=>m.hp<=0)){p.coins+=2;p.slimes.push(m.id);}mobs=mobs.filter(m=>m.hp>0);hud();}}
function update(dt){if($('modal').open)return;let dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up'));if(dx||dy){let l=Math.hypot(dx,dy);dx/=l;dy/=l;face={x:dx,y:dy};let step=175*dt;if(!blocked(p.x+dx*step,p.y))p.x+=dx*step;if(!blocked(p.x,p.y+dy*step))p.y+=dy*step;}attackTime=Math.max(0,attackTime-dt);inv=Math.max(0,inv-dt);if(notice>0&&(notice-=dt)<=0)$('msg').textContent='';if(p.scene==='forest'){for(const gem of gems)if(!p.crystals.includes(gem.id)&&Math.hypot(gem.x-p.x,gem.y-p.y)<24){p.crystals.push(gem.id);say('Cristal récupéré !');hud();}for(const m of mobs){let dx=p.x-m.x,dy=p.y-m.y,l=Math.hypot(dx,dy);if(l<145&&l>21){let nx=m.x+dx/l*42*dt,ny=m.y+dy/l*42*dt;if(!blocked(nx,m.y))m.x=nx;if(!blocked(m.x,ny))m.y=ny;}if(l<25&&inv<=0){p.hp--;inv=1.3;if(p.hp<=0){p.hp=5;enter('cabin');say('Tu as repris connaissance dans ta cabane.');}hud();}}}}
function drawSprite(o){let im=sprites[o.id];if(im?.complete&&im.naturalWidth)g.drawImage(im,o.x,o.y,o.w,o.h);else{g.fillStyle='#65452c';g.fillRect(o.x,o.y,o.w,o.h);}}
function shadow(x,y,w=22){g.fillStyle='#09180c65';g.beginPath();g.ellipse(x,y,w,7,0,0,Math.PI*2);g.fill();}function fox(x,y){if(inv>0&&Math.floor(inv*12)%2)return;shadow(x,y);g.save();g.translate(x,y-19);let f=face.x<0?-1:1;g.scale(f,1);g.fillStyle='#7b361b';g.fillRect(-18,5,15,8);g.fillStyle='#e9842e';g.fillRect(-20,1,15,10);g.fillStyle='#fff0cc';g.fillRect(-23,2,6,8);g.fillStyle='#c9511a';g.fillRect(-10,-5,20,21);g.fillStyle='#fa9234';g.fillRect(-13,-16,26,22);g.fillRect(-13,-24,7,14);g.fillRect(6,-24,7,14);g.fillStyle='#633321';g.fillRect(-11,-21,3,7);g.fillRect(8,-21,3,7);g.fillStyle='#ffe5b6';g.fillRect(-10,-3,20,8);g.fillStyle='#1c2024';g.fillRect(-7,-10,3,4);g.fillRect(5,-10,3,4);g.fillRect(0,-2,4,3);g.fillRect(-8,15,6,4);g.fillRect(5,15,6,4);g.fillStyle='#2e6c45';g.fillRect(-10,7,20,5);g.restore();if(attackTime>0){g.strokeStyle='#fff2b3';g.lineWidth=5;g.beginPath();let a=Math.atan2(face.y,face.x);g.arc(x,y-12,38,a-1,a+1);g.stroke();}}
function background(){let room=roomScene();g.fillStyle=room?'#182329':'#385b30';g.fillRect(0,0,W,H);if(room){g.fillStyle='#744722';g.fillRect(60,55,840,520);for(let y=60;y<575;y+=24){g.fillStyle=y%48===12?'#976033':'#84502c';g.fillRect(66,y,828,22);g.strokeStyle='#573219';g.beginPath();for(let x=80+(y%48)*3;x<900;x+=96){g.moveTo(x,y);g.lineTo(x,y+22);}g.stroke();}g.strokeStyle='#39281b';g.lineWidth=18;g.strokeRect(60,55,840,520);g.fillStyle='#b48448';g.fillRect(430,550,100,25);g.fillStyle='#f6c978';g.fillText('SORTIE',455,566);}else{for(let i=0;i<360;i++){let x=(i*173+77)%W,y=(i*97+23)%H;g.fillStyle=i%3?'#466a35':'#304f2c';g.fillRect(x,y,3+i%5,2+i%4);}if(p.scene==='crossing'){g.fillStyle='#1b5c72';g.fillRect(292,0,375,H);for(let i=0;i<50;i++){g.fillStyle=i%2?'#377e8c':'#256b80';g.fillRect(300+(i*71)%350,(i*47)%H,12+i%20,3);}return;}if(p.scene==='cliff'){g.fillStyle='#142c2c';g.fillRect(0,0,W,H);return;}if(p.scene==='sanctuary'||p.scene==='threshold'){g.strokeStyle='#b49660';g.lineWidth=72;g.beginPath();g.moveTo(480,560);g.lineTo(480,335);if(p.scene==='sanctuary'){g.lineTo(300,320);g.moveTo(480,335);g.lineTo(715,315);}g.stroke();return;}g.strokeStyle='#b49660';g.lineCap='round';g.lineWidth=57;g.beginPath();if(p.scene==='village'){g.moveTo(160,280);g.lineTo(160,300);g.lineTo(760,300);g.lineTo(760,280);g.moveTo(480,300);g.lineTo(480,567);}else{g.moveTo(480,590);g.lineTo(480,440);g.lineTo(290,320);g.lineTo(530,110);}g.stroke();g.lineCap='butt';if(p.scene==='forest'){g.fillStyle='#f9d78b';g.fillText('← Clairbois',435,580);}}}
function draw(){background();let list=maps[p.scene].map(o=>({y:o.collision?o.collision.y+o.collision.h:o.y-100,fn:()=>drawSprite(o)}));if(p.scene==='village')list.push({y:310,fn:()=>{shadow(315,310);g.fillStyle='#e8d0a3';g.fillRect(305,281,20,22);g.fillStyle='#845ca0';g.fillRect(302,301,26,15);g.fillStyle='#ffe9a9';g.fillText('Ariane',292,275);}});if(p.scene==='forest'){for(const m of mobs)list.push({y:m.y,fn:()=>{shadow(m.x,m.y,18);g.fillStyle='#623d82';g.beginPath();g.ellipse(m.x,m.y-10,18,15,0,0,Math.PI*2);g.fill();g.fillStyle='#d3b9f8';g.fillRect(m.x-9,m.y-16,5,5);g.fillRect(m.x+4,m.y-16,5,5);}});for(const a of gems.filter(z=>!p.crystals.includes(z.id)))list.push({y:a.y,fn:()=>{g.fillStyle='#85e6ff';g.beginPath();g.moveTo(a.x,a.y-23);g.lineTo(a.x+11,a.y-8);g.lineTo(a.x,a.y+6);g.lineTo(a.x-11,a.y-8);g.closePath();g.fill();g.strokeStyle='#e9ffff';g.lineWidth=2;g.stroke();}});}list.push({y:p.y,fn:()=>fox(p.x,p.y)});list.sort((a,b)=>a.y-b.y).forEach(a=>a.fn());for(const e of exits[p.scene]||[]){g.font='bold 14px system-ui';g.textAlign='center';g.fillStyle='#17251dde';g.fillRect(e.x-67,e.y+14,134,20);g.fillStyle='#ffe6a5';g.fillText(e.label,e.x,e.y+29);g.textAlign='left';}let a=near();if(a){g.font='bold 15px system-ui';g.textAlign='center';g.fillStyle='#111c23d9';g.fillRect(p.x-54,p.y-66,108,21);g.fillStyle='#ffe4a4';g.fillText('E · Interagir',p.x,p.y-51);g.textAlign='left';}}
const keymap={ArrowUp:'up',w:'up',z:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',q:'left',ArrowRight:'right',d:'right'};window.addEventListener('keydown',e=>{let k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k||e.code==='Space'||e.key.toLowerCase()==='e'){if(!$('modal').open)e.preventDefault();if(k)keys.add(k);else if(!e.repeat){if(e.code==='Space')attack();else interact();}}});window.addEventListener('keyup',e=>{let k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k)keys.delete(k);});window.addEventListener('blur',()=>keys.clear());document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);};for(let type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>keys.delete(b.dataset.key));});$('act').onclick=interact;$('atk').onclick=attack;$('save').onclick=save;$('close').onclick=()=>$('modal').close();$('modal').addEventListener('close',()=>keys.clear());$('help').onclick=()=>dialog('Comment jouer','Parle à Ariane. Explore la cabane et le commerce, puis rejoins la forêt par la porte au sud. Récupère trois cristaux et reviens au village. Puis traverse le pont et les falaises pour recevoir la bénédiction du Renard et ouvrir le portail. E pour interagir, espace pour attaquer.',[''].filter(Boolean));
function loop(now){let dt=Math.min(.04,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop);}hud();say('Bienvenue à Clairbois. Parle à Ariane !',5);requestAnimationFrame(loop);

/* V0.3 — camera, world bounds, graphical depth; V0.2 gameplay unchanged. */
(()=>{
const bounds=()=>['village','forest'].includes(p.scene)?{w:1440,h:900}:{w:960,h:600};
const cam={x:0,y:0,scene:null,zoom:1,w:960,h:600,time:0,fade:0};
const oldBlocked=blocked,oldDraw=draw,oldBackground=background,oldSprite=drawSprite,oldEnter=enter;
const trees=new Set(['tree','tree2','tree3','pine']);
for(const scene of ['village','forest']){
 const list=maps[scene];
 for(const [id,x,y,w,h] of [['tree2',1040,45,145,185],['pine',1265,100,115,185],['tree3',1175,400,150,198],['tree',990,680,140,180],['pine',1300,690,105,175],['tree2',660,680,130,173],['tree',210,690,130,170],['rock',1090,530,64,70],['bush',1270,310,62,64],['flower',1020,375,38,45],['flower',800,735,34,40]]){
  const solid=trees.has(id)?rect(x+w*.34,y+h*.76,w*.32,h*.20):id==='rock'||id==='bush'?rect(x+w*.2,y+h*.55,w*.6,h*.35):null;
  list.push(obj(id,x,y,w,h,solid));
 }
}
blocked=function(x,y){
 if(!['village','forest'].includes(p.scene))return oldBlocked(x,y);
 const b=bounds();
 return x<16||x>b.w-16||y<25||y>b.h-17||maps[p.scene].some(o=>o.collision&&inside(x,y,o.collision,10));
};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function resize(){
 const r=C.getBoundingClientRect();if(r.width<1||r.height<1)return;
 const dpr=Math.min(2,window.devicePixelRatio||1);
 const ww=Math.round(r.width*dpr),hh=Math.round(r.height*dpr);
 if(C.width!==ww||C.height!==hh){C.width=ww;C.height=hh;g.imageSmoothingEnabled=false;cam.scene=null;}
}
new ResizeObserver(resize).observe(C);
window.addEventListener('orientationchange',()=>requestAnimationFrame(resize));
function camera(){
 const b=bounds(),css=C.getBoundingClientRect(),portrait=css.width<600&&css.height>css.width;
 const viewW=portrait?400:css.width<750?580:720;
 cam.zoom=C.width/viewW;cam.w=C.width/cam.zoom;cam.h=C.height/cam.zoom;
 const targetX=b.w>cam.w?clamp(p.x-cam.w/2,0,b.w-cam.w):(b.w-cam.w)/2;
 const targetY=b.h>cam.h?clamp(p.y-cam.h*.55,0,b.h-cam.h):(b.h-cam.h)/2;
 const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-cam.time)/1000));cam.time=now;
 if(cam.scene!==p.scene){cam.x=targetX;cam.y=targetY;cam.scene=p.scene;}else{
 const t=1-Math.exp(-12*dt);cam.x+=(targetX-cam.x)*t;cam.y+=(targetY-cam.y)*t;}
 cam.fade=Math.max(0,cam.fade-dt*3.5);
}
function path(points){
 g.lineCap='round';g.lineJoin='round';
 for(const [width,color] of [[74,'#6d6942'],[60,'#a88f5c'],[46,'#b79a65']]){
 g.lineWidth=width;g.strokeStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
 g.lineCap='butt';
}
background=function(){
 if(!['village','forest'].includes(p.scene)){oldBackground();return;}
 const b=bounds();g.fillStyle='#385b30';g.fillRect(0,0,b.w,b.h);
 for(let y=0;y<b.h;y+=32)for(let x=0;x<b.w;x+=32){
 const k=((x*17+y*31)^(x*y+179))>>>0;g.fillStyle=['#385b30','#395d32','#3c6035','#35572e'][k%4];g.fillRect(x,y,32,32);
 }
 if(p.scene==='village'){
 path([[160,280],[160,300],[480,300],[760,300],[760,280]]);
 path([[480,300],[480,567]]);
 path([[760,300],[990,330],[1120,360],[1120,650],[900,730],[480,730],[480,567]]);
 }else{
 path([[480,590],[480,440],[290,320],[530,110],[650,105]]);
 path([[480,440],[840,525],[1020,500],[1130,610],[960,770],[480,730],[480,590]]);
 g.fillStyle='#f9d78b';g.font='14px system-ui';g.fillText('Clairbois',440,580);
 }
 for(let i=0;i<1100;i++){
 const x=(i*173+77)%b.w,y=(i*97+23)%b.h;
 if(x<960&&y<600&&p.scene==='village'&&Math.abs(y-300)<38)continue;
 g.fillStyle=i%4===0?'#74934b':i%3===0?'#2b4929':'#486e38';g.fillRect(x,y,2+i%5,2+i%3);
 }
};
drawSprite=function(o){
 const collision=o.collision;
 if(collision&&!roomScene()){g.save();g.fillStyle='#13281d65';g.beginPath();g.ellipse(collision.x+collision.w/2,collision.y+collision.h,collision.w*.59,Math.max(5,collision.h*.24),0,0,Math.PI*2);g.fill();g.restore();}
 const obscures=trees.has(o.id)&&collision&&p.y<collision.y+collision.h&&p.y>o.y&&p.x>o.x&&p.x<o.x+o.w;
 if(obscures){g.save();g.globalAlpha=.42;oldSprite(o);g.restore();}else oldSprite(o);
};
enter=function(...args){oldEnter(...args);cam.scene=null;cam.fade=.65;};
draw=function(){
 resize();camera();g.setTransform(1,0,0,1,0,0);g.fillStyle='#16231e';g.fillRect(0,0,C.width,C.height);
 g.save();g.setTransform(cam.zoom,0,0,cam.zoom,-cam.x*cam.zoom,-cam.y*cam.zoom);oldDraw();g.restore();
 if(cam.fade>0){g.fillStyle='rgba(10,20,17,'+cam.fade+')';g.fillRect(0,0,C.width,C.height);}
};
window.addEventListener('pagehide',()=>{try{localStorage.setItem(saveKey,JSON.stringify(p));}catch{}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear();});
document.querySelector('header small').textContent='La Quête des Sept Royaumes · V0.3 — Caméra et exploration';
document.title='MEYDEN — Renaissance V0.3';
const style=document.createElement('style');style.textContent=
'main{width:min(100%,1150px)}canvas{height:min(65dvh,680px);width:100%}#wrap{background:#16231e}'+
'@media(max-width:600px){body{display:block}main{padding:4px}header{margin-bottom:4px;gap:3px}#hud{font-size:12px}canvas{height:clamp(220px,calc(100dvh - 175px),680px)}#controls{margin-top:4px}.pad{grid-template-columns:repeat(3,46px);grid-template-rows:repeat(2,46px)}.actions button{min-height:44px;padding:5px 8px}footer{display:none}}'+
'@media(max-height:500px) and (orientation:landscape){body{display:block}main{padding:3px}canvas{height:calc(100dvh - 70px)}#controls{position:absolute;bottom:12px;left:12px;right:12px;pointer-events:none}#controls button{pointer-events:auto;background:#392c22de}footer{display:none}header{margin:0}#hud{font-size:11px}}';
document.head.append(style);resize();cam.scene=null;
})();
