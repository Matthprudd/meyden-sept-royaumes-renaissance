const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const elements=new Map(),listeners={};
class Element {constructor(id=''){this.id=id;this.open=false;this.textContent='';this.innerHTML='';this.children=[];this.classList={add(){},remove(){},toggle(){}};this.style={};this.dataset={};}getContext(){return {}}getBoundingClientRect(){return {width:393,height:740,bottom:this.id==='game-header'?155:740,top:this.id==='controls'?600:0}}setAttribute(){}addEventListener(){}replaceChildren(){this.children=[]}append(b){this.children.push(b)}showModal(){this.open=true}close(){this.open=false}setPointerCapture(){}}
const element=id=>{if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id)};
const document={getElementById:element,body:new Element(),querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener(){}};
const storage=new Map();const ctx={document,window:{addEventListener(n,f){listeners[n]=f},matchMedia:()=>({matches:false})},navigator:{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>0},ResizeObserver:class{observe(){}},requestAnimationFrame(){},Image:class{set src(v){}},setTimeout(){},setInterval(){},clearInterval(){},Math,console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('systems-v05.js','utf8'),ctx);let source=fs.readFileSync('engine-v05.js','utf8').replace(/boot\(\)\.catch\([\s\S]*$/, '');vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx),close=()=>run('closeDialog()');run('ready=true');
function goto(scene,x,y){run(`p.scene=${JSON.stringify(scene)};p.x=${x};p.y=${y};`)}
function press(id){run(`near=()=>({id:${JSON.stringify(id)},x:p.x,y:p.y});interact()`);close()}
// Use the genuine proximity selector for spatial route reachability.
const originalNear=run('near');
function reachable(scene,start,goal){goto(scene,...start);const step=6,b=run('bounds()'),maxX=Math.ceil(b.w/step),maxY=Math.ceil(b.h/step),queue=[[Math.round(start[0]/step),Math.round(start[1]/step)]],seen=new Set();for(let i=0;i<queue.length;i++){const [cx,cy]=queue[i],key=cx+','+cy;if(seen.has(key))continue;seen.add(key);const x=cx*step,y=cy*step;if(run(`blocked(${x},${y})`))continue;if(Math.hypot(x-goal[0],y-goal[1])<25)return true;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx>=0&&ny>=0&&nx<=maxX&&ny<=maxY&&!seen.has(nx+','+ny))queue.push([nx,ny])}}return false}
function reset(){run('p=initial();ready=true;inv=0;spellCooldown=0;projectiles.length=0;refreshAnimals();closeDialog()')}
function locationOfNode(id){return run(`(()=>{const n=resourceNodes.find(n=>n.id===${JSON.stringify(id)}),o=maps[n.scene].find(o=>o.node===n.id),r=o.collision||rect(o.x,o.y+o.h-10,o.w,0);return{scene:n.scene,x:r.x+r.w/2,y:r.y+r.h+9}})()`)}
function harvest(id){const point=locationOfNode(id);goto(point.scene,point.x,point.y);return run(`gatherNode(${JSON.stringify(id)})`)}
function atStation(id){const station=run(`(()=>{for(const [scene,objects]of Object.entries(maps)){const o=objects.find(o=>o.action===${JSON.stringify(id)});if(o){const r=o.collision||rect(o.x,o.y+o.h-10,o.w,0);return{scene,x:r.x+r.w/2,y:r.y+r.h+9}}}})()`);goto(station.scene,station.x,station.y)}
reset();
// Every material and production station is physically reachable in its real map.
for(const node of run('resourceNodes.map(n=>({id:n.id,scene:n.scene}))')){const point=locationOfNode(node.id),start=run(`starts[${JSON.stringify(node.scene)}]`);assert(reachable(node.scene,start,[point.x,point.y]),'Unreachable resource '+node.id)}
for(const action of ['workbench','forge','house','fire','cauldron','books']){atStation(action);const pos=run('({scene:p.scene,x:p.x,y:p.y})'),start=run(`starts[${JSON.stringify(pos.scene)}]`);assert(reachable(pos.scene,start,[pos.x,pos.y]),'Unreachable station '+action)}
console.log('Environment: every resource, teacher and crafting station is reachable.');
reset();assert.equal(run('craftItem("pickaxe").ok'),false);run('learnLesson("artisan")');
assert.equal(harvest('v_wood').ok,true);const woodBefore=run('itemCount("wood")');assert.equal(harvest('v_wood').ok,false);assert.equal(run('itemCount("wood")'),woodBefore);
assert.equal(harvest('v_stones').ok,true);assert.equal(harvest('v_flax').ok,true);
assert.equal(harvest('f_iron1').ok,false);assert.equal(run('itemCount("iron")'),0);
assert.equal(run('craftItem("pickaxe").ok'),false);atStation('workbench');assert.equal(run('craftItem("pickaxe").ok'),true);assert.equal(run('itemCount("pickaxe")'),1);
const beforeDuplicate=run('JSON.stringify(p.inventory)');assert.equal(run('craftItem("pickaxe").ok'),false);assert.equal(run('JSON.stringify(p.inventory)'),beforeDuplicate);
assert.equal(harvest('f_iron1').ok,true);assert.equal(harvest('f_wood1').ok,true);atStation('forge');assert.equal(run('craftItem("iron_sword").ok'),true);assert.equal(run('p.sword'),2);assert.equal(run('p.skills.artisan.level'),2);
assert.equal(run('craftItem("rune_blade").ok'),false);assert(run('Object.values(p.inventory).every(v=>v>=0)'));
console.log('Crafting: lesson, materials, workbench, pickaxe, mining, forge, equipment and level progression pass.');
run('learnLesson("tailoring")');harvest('f_fiber1');harvest('f_fiber2');atStation('house');assert.equal(run('craftItem("cloth").ok'),true);assert.equal(run('craftItem("cloth").ok'),true);assert.equal(run('craftItem("linen_tunic").ok'),true);assert.equal(run('p.outfit'),'linen_tunic');
console.log('Clothing: plants become cloth, then an equipped protective tunic.');
run('learnLesson("alchemy");learnLesson("cooking")');harvest('v_herbs');harvest('v_well');atStation('cauldron');assert.equal(run('craftItem("healing_potion").ok'),true);run('p.hp=2');assert.equal(run('useItem("healing_potion").ok'),true);assert.equal(run('p.hp'),5);assert.equal(run('itemCount("healing_potion")'),0);
harvest('f_herb1');harvest('f_mushroom1');atStation('fire');assert.equal(run('craftItem("broth").ok'),true);assert.equal(run('useItem("broth").ok'),false);assert.equal(run('itemCount("broth")'),1);run('p.hp=4;p.mana=9');assert.equal(run('useItem("broth").ok'),true);assert.equal(run('p.hp'),5);assert.equal(run('p.mana'),11);
run('addItem("mana_potion");p.mana=maxMana();p.hp=4');assert.equal(run('useItem("mana_potion").ok'),false);assert.equal(run('itemCount("mana_potion")'),1);
console.log('Cooking and alchemy: station requirements, ingredient consumption and useful healing effects pass.');
run('learnLesson("magic");p.scene="forest";p.x=300;p.y=500;face={x:1,y:0};mobs=[{...animalFromSpawn(wildSpawns[0]),x:365,y:500}];projectiles.length=0;spellCooldown=0;p.mana=maxMana()');
assert.equal(run('castSpell().ok'),true);for(let i=0;i<8;i++)run('tickProgression(.04)');assert.equal(run('mobs[0].hp'),1);assert.equal(run('p.mana'),9);run('spellCooldown=0');assert.equal(run('castSpell().ok'),true);for(let i=0;i<8;i++)run('tickProgression(.04)');assert.equal(run('mobs.length'),0);assert.equal(run('p.skills.magic.level'),2);
run('p.blessed=true');assert.equal(run('learnMend().ok'),true);run('p.hp=3;p.mana=maxMana();spellCooldown=0');assert.equal(run('castSpell().ok'),true);assert.equal(run('p.hp'),5);run('spellCooldown=0');const manaBefore=run('p.mana');assert.equal(run('castSpell().ok'),false);assert.equal(run('p.mana'),manaBefore);
run('p.mana=0;spellCooldown=0;p.selectedSpell="spark"');assert.equal(run('castSpell().ok'),false);
console.log('Magic: learning, aiming, projectile hits, mana, experience, second-level healing and insufficient mana pass.');
run('p.hp=5;p.outfit="traveler";inv=0;receiveAnimalHit({damage:2})');assert.equal(run('p.hp'),3);run('p.hp=5;p.outfit="linen_tunic";inv=0;receiveAnimalHit({damage:2})');assert.equal(run('p.hp'),4);run('p.hp=5;p.buffs.ward=3;inv=0;receiveAnimalHit({damage:2})');assert.equal(run('p.hp'),5);assert.equal(run('p.buffs.ward'),2);
run('p.scene="forest";p.x=900;p.y=700;mobs=[{...animalFromSpawn(wildSpawns[1]),x:800,y:700}]');run('tickAnimals(.016)');assert(run('mobs[0].windup>0'));run('tickAnimals(.7)');assert(run('mobs[0].chargeTime>0'));const boarX=run('mobs[0].x');run('tickAnimals(.1)');assert(run('mobs[0].x')>boarX);
run('p.scene="forest";p.hp=5;p.outfit="linen_tunic";p.buffs.ward=0;inv=0;mobs=[{...animalFromSpawn(wildSpawns[1]),x:p.x,y:p.y,chargeTime:.4,chargeX:0,chargeY:0}];tickAnimals(.01)');assert.equal(run('p.hp'),3);run('p.hp=5;addItem("padded_coat");equipItem("padded_coat");inv=0;mobs[0].x=p.x;mobs[0].y=p.y;mobs[0].chargeTime=.4;tickAnimals(.01)');assert.equal(run('p.hp'),4);
console.log('Animals: boar warning and charge; clothing defense and consumable protection pass.');
run('p.scene="cabin";p.x=500;p.y=450;addItem("lantern")');assert.equal(run('useItem("lantern").ok'),true);assert.equal(run('p.decor.length'),1);run('addItem("flowerpot")');assert.equal(run('useItem("flowerpot").ok'),false);assert.equal(run('itemCount("flowerpot")'),1);
run('save()');const snapshot=run('JSON.stringify({inventory:p.inventory,skills:p.skills,knownSpells:p.knownSpells,decor:p.decor,weapon:p.weapon,outfit:p.outfit})');run('p=initial();readSave()');assert.equal(run('JSON.stringify({inventory:p.inventory,skills:p.skills,knownSpells:p.knownSpells,decor:p.decor,weapon:p.weapon,outfit:p.outfit})'),snapshot);
console.log('Decoration placement, overlap protection and complete progression persistence pass.');
run('localStorage.setItem(saveKey,JSON.stringify({scene:"forest",x:480,y:540,hp:3,coins:7,crystals:[0,1],slimes:[0],sword:2}));p=initial();readSave()');assert.equal(run('p.sword'),2);assert.equal(run('itemCount("iron_sword")'),1);assert.equal(run('itemCount("dust")'),4);run('save();readSave()');assert.equal(run('itemCount("dust")'),4);
console.log('Legacy saves: strengthened sword and crystals migrate once, with no duplicated resources.');
