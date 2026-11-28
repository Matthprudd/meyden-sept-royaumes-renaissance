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
for(const [scene,start,goals] of [['village',[480,340],[[315,318],[480,590],[160,285],[457,285],[757,280]]],['forest',[480,540],[[198,260],[525,145],[738,460],[650,105],[480,560]]],['crossing',[190,190],[[825,380],[155,190]]],['cliff',[330,393],[[550,136]]],['sanctuary',[480,510],[[300,292],[715,290]]],['threshold',[480,510],[[475,325]]],['vault',[480,510],[[480,250]]]])for(const goal of goals)assert(reachable(scene,start,goal),`Blocked route in ${scene} to ${goal}`);
console.log('Spatial routes: all crystals, bridge, cliff, sanctuary and relic are reachable.');
// Play the complete quest in its actual sequence, checking rewards and portal rules.
run('p=initial()');press('guide');assert.equal(run('p.quest'),true);goto('sanctuary',715,290);press('portal');assert.equal(run('p.scene'),'sanctuary');
for(const [id,x,y] of [[0,198,260],[1,525,145],[2,738,460]]){goto('forest',x,y);run('update(.016)')}
assert.equal(run('p.crystals.length'),3);goto('village',315,318);press('guide');assert.equal(run('p.coins'),15);assert.equal(run('p.done'),true);
goto('sanctuary',300,295);press('shrine');assert.equal(run('p.blessed'),true);press('portal');assert.equal(run('p.scene'),'threshold');press('demon');assert.equal(run('p.scene'),'vault');press('relic');assert.equal(run('p.coins'),35);assert.equal(run('questStage()'),5);press('relic');assert.equal(run('p.coins'),35);
console.log('Full quest: collection, reward, blessing, portal, relic and duplicate reward protection pass.');
// Combat, invulnerability and respawn preserve earned progress.
run('p=initial();p.scene="forest";p.x=400;p.y=400;face={x:1,y:0};mobs=[{id:0,x:440,y:400,hp:2,hit:0}];attackCooldown=0;attack();');assert.equal(run('mobs[0].hp'),1);run('attackCooldown=0;attack()');assert.equal(run('mobs.length'),0);assert.equal(run('p.coins'),2);
run('p.hp=1;p.crystals=[0];inv=0;mobs=[{...animalFromSpawn(wildSpawns[0]),id:1,x:p.x,y:p.y,hp:2,hit:0}];update(.016)');assert.equal(run('p.scene'),'cabin');assert.equal(run('p.hp'),5);assert.equal(run('p.crystals.length'),1);
console.log('Combat: directional hits, enemy defeat, coins and death recovery pass.');
// Pause freezes damage and movement; key release removes a held direction.
run('p=initial();keyboard.add("right");dialog("Pause","Test");');const before=run('p.x');run('update(1)');assert.equal(run('p.x'),before);close();run('keyboard.add("right");update(.04)');assert(run('p.x')>before);run('keyboard.clear()');const after=run('p.x');run('update(.04)');assert.equal(run('p.x'),after);
console.log('Input: pause and release stop movement.');
// Legacy saves remain compatible, malformed numeric values are normalized.
run('p=initial();p.scene="forest";p.crystals=[0,2];p.coins=17;save();p=initial();readSave()');assert.equal(run('p.coins'),17);assert.equal(run('p.crystals.length'),2);assert.equal(run('p.scene'),'forest');
ctx.saved=JSON.stringify({scene:'forest',x:480,y:540,hp:3,coins:-5,crystals:[0,0,88],slimes:[2,44],sword:99});run('localStorage.setItem(saveKey,saved);readSave()');assert.equal(run('p.crystals.length'),1);assert.equal(run('p.coins'),0);assert.equal(run('p.sword'),1);
console.log('Save compatibility and validation pass.');
