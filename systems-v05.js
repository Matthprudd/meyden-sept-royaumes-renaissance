'use strict';
/* Data and rules for Renaissance V0.5. Learning, materials and stations are
 * checked by the same rules used by the interface and saved progression. */
const R5={
  resources:{wood:['Bois mort','Bo'],stone:['Pierre','Pi'],iron:['Minerai de fer','Fe'],fiber:['Fibres végétales','Fi'],cloth:['Étoffe','Ét'],herb:['Herbes','He'],berry:['Baies','Ba'],mushroom:['Champignons','Ch'],water:['Eau','Ea'],dust:['Poussière de cristal','Cr'],feather:['Plumes','Pl']},
  skills:{artisan:['Artisanat','Cendre, à la forge de Clairbois'],tailoring:['Couture','Lise, dans la maison à l’ouest du village'],cooking:['Cuisine','Le recueil de recettes dans la cabane'],alchemy:['Alchimie','Brik, dans sa boutique'],magic:['Magie','Ariane, près du chemin de Clairbois']},
  stations:{hand:'À la main',workbench:'Établi',forge:'Forge de Cendre',tailoring:'Atelier de Lise',cooking:'Foyer de la cabane',alchemy:'Chaudron de Brik'},
  gear:{traveler:{name:'Tenue de voyage',defense:0,mana:0},linen_tunic:{name:'Tunique tissée',defense:1,mana:0},ranger_cloak:{name:'Cape des sous-bois',defense:1,mana:4},padded_coat:{name:'Manteau matelassé',defense:2,mana:0}},
  weapons:{old_sword:{name:'Épée de voyage',damage:1},iron_sword:{name:'Épée de fer',damage:2},rune_blade:{name:'Lame runique',damage:3}},
  consumables:{broth:{name:'Bouillon des bois',hp:3,mana:2,effect:'+3 cœurs et +2 mana'},compote:{name:'Compote de baies',hp:2,mana:4,effect:'+2 cœurs et +4 mana'},tea:{name:'Tisane du foyer',hp:0,mana:4,effect:'+4 mana'},forest_meal:{name:'Repas du forestier',hp:5,mana:12,nourished:true,effect:'Restaure vie et mana; régénération de mana accélérée pendant 3 minutes'},healing_potion:{name:'Potion de soin',hp:3,mana:0,effect:'+3 cœurs'},mana_potion:{name:'Potion de mana',hp:0,mana:8,effect:'+8 mana'},ward_potion:{name:'Potion de protection',ward:true,effect:'Réduit de 1 les dégâts des 3 prochaines attaques'},torch:{name:'Torche',torch:true,effect:'Éclaire autour de toi et réduit la distance de détection des animaux pendant 2 minutes'}},
  spells:{spark:{name:'Étincelle',cost:3,level:1,description:'Projectile de lumière, 2 dégâts. Regarde dans la direction de l’animal.'},mend:{name:'Souffle du Renard',cost:6,level:2,description:'Restaure 2 cœurs. S’apprend à l’autel après la bénédiction, au niveau 2 de magie.'}},
  sprites:{wolf:'wolf-v05.webp',boar:'boar-v05.webp',crow:'crow-v05.webp',well:'well-v05.webp',cauldron:'cauldron-v05.webp'}
};
const RECIPES=[
  {id:'torch',name:'Torche',skill:'artisan',level:1,station:'hand',cost:{wood:2,fiber:1},output:'torch',amount:1,xp:1,kind:'Objet',description:R5.consumables.torch.effect},
  {id:'pickaxe',name:'Pioche de pierre',skill:'artisan',level:1,station:'workbench',cost:{wood:3,stone:3,fiber:1},output:'pickaxe',amount:1,xp:2,unique:true,kind:'Outil',description:'Permet d’extraire le minerai des rochers veinés.'},
  {id:'iron_sword',name:'Épée de fer',skill:'artisan',level:1,station:'forge',cost:{iron:4,wood:2,fiber:1},output:'iron_sword',amount:1,xp:2,unique:true,kind:'Arme',description:'2 dégâts. Le bois alimente la forge et forme la poignée.'},
  {id:'rune_blade',name:'Lame runique',skill:'artisan',level:2,station:'forge',cost:{iron:6,wood:2,dust:2},output:'rune_blade',amount:1,xp:3,unique:true,kind:'Arme',description:'3 dégâts. Le fer est imprégné de poussière de cristal.'},
  {id:'cloth',name:'Tisser une étoffe',skill:'tailoring',level:1,station:'tailoring',cost:{fiber:3},output:'cloth',amount:1,xp:1,kind:'Matière',description:'Une étoffe sert ensuite à confectionner un vêtement.'},
  {id:'linen_tunic',name:'Tunique tissée',skill:'tailoring',level:1,station:'tailoring',cost:{cloth:2,fiber:1},output:'linen_tunic',amount:1,xp:2,unique:true,kind:'Vêtement',description:'Défense +1. Réduit les dégâts reçus, avec un minimum de 1.'},
  {id:'ranger_cloak',name:'Cape des sous-bois',skill:'tailoring',level:2,station:'tailoring',cost:{cloth:3,fiber:3,herb:2},output:'ranger_cloak',amount:1,xp:3,unique:true,kind:'Vêtement',description:'Défense +1 et capacité de mana +4.'},
  {id:'padded_coat',name:'Manteau matelassé',skill:'tailoring',level:2,station:'tailoring',cost:{cloth:3,fiber:3,feather:2},output:'padded_coat',amount:1,xp:3,unique:true,kind:'Vêtement',description:'Défense +2. Les plumes perdues par les corbeaux garnissent la doublure.'},
  {id:'broth',name:'Bouillon des bois',skill:'cooking',level:1,station:'cooking',cost:{mushroom:2,water:1,herb:1},output:'broth',amount:1,xp:2,kind:'Plat',description:R5.consumables.broth.effect},
  {id:'compote',name:'Compote de baies',skill:'cooking',level:1,station:'cooking',cost:{berry:4,water:1},output:'compote',amount:1,xp:2,kind:'Plat',description:R5.consumables.compote.effect},
  {id:'tea',name:'Tisane du foyer',skill:'cooking',level:1,station:'cooking',cost:{herb:1,water:1},output:'tea',amount:1,xp:1,kind:'Plat',description:R5.consumables.tea.effect},
  {id:'forest_meal',name:'Repas du forestier',skill:'cooking',level:2,station:'cooking',cost:{mushroom:2,berry:2,herb:1,water:1},output:'forest_meal',amount:1,xp:3,kind:'Plat',description:R5.consumables.forest_meal.effect},
  {id:'healing_potion',name:'Potion de soin',skill:'alchemy',level:1,station:'alchemy',cost:{herb:3,water:1},output:'healing_potion',amount:1,xp:2,kind:'Potion',description:R5.consumables.healing_potion.effect},
  {id:'mana_potion',name:'Potion de mana',skill:'alchemy',level:1,station:'alchemy',cost:{herb:2,dust:1,water:1},output:'mana_potion',amount:1,xp:2,kind:'Potion',description:R5.consumables.mana_potion.effect},
  {id:'ward_potion',name:'Potion de protection',skill:'alchemy',level:2,station:'alchemy',cost:{herb:2,mushroom:1,water:1},output:'ward_potion',amount:1,xp:3,kind:'Potion',description:R5.consumables.ward_potion.effect},
  {id:'lantern',name:'Lanterne de la cabane',skill:'artisan',level:2,station:'workbench',cost:{wood:2,iron:1,fiber:1},output:'lantern',amount:1,xp:2,kind:'Décoration',description:'À installer dans ta cabane. Une source de lumière persistante.'},
  {id:'flowerpot',name:'Jardinière fleurie',skill:'artisan',level:1,station:'workbench',cost:{wood:2,stone:1,herb:1},output:'flowerpot',amount:1,xp:1,kind:'Décoration',description:'À installer dans ta cabane, à l’endroit où tu te tiens.'}
];
function newProgression(){return{inventory:{},lessons:[],skills:Object.fromEntries(Object.keys(R5.skills).map(k=>[k,{level:1,xp:0}])),weapon:'old_sword',outfit:'traveler',mana:12,selectedSpell:'spark',knownSpells:[],gathered:{},defeated:{},decor:[],buffs:{torchUntil:0,nourishedUntil:0,ward:0}};}
function normalizeV05(state,old={}){
  const base=newProgression(), validItem=new Set([...Object.keys(R5.resources),...RECIPES.map(r=>r.output)]);
  state.inventory=Object.fromEntries(Object.entries(old.inventory||{}).filter(([k,v])=>validItem.has(k)&&Number.isFinite(v)&&v>=0).map(([k,v])=>[k,Math.min(9999,Math.floor(v))]));
  state.lessons=[...new Set((Array.isArray(old.lessons)?old.lessons:[]).filter(k=>R5.skills[k]))];
  state.skills=Object.fromEntries(Object.keys(R5.skills).map(k=>{const v=old.skills?.[k];const level=Number.isInteger(v?.level)?Math.max(1,Math.min(5,v.level)):1;return[k,{level,xp:Number.isInteger(v?.xp)?Math.max(0,Math.min(4*level-1,v.xp)):0}]}));
  state.weapon=R5.weapons[old.weapon]?old.weapon:old.sword===2?'iron_sword':'old_sword';
  state.outfit=R5.gear[old.outfit]?old.outfit:'traveler';state.sword=R5.weapons[state.weapon].damage;
  if(state.weapon!=='old_sword')state.inventory[state.weapon]=Math.max(1,state.inventory[state.weapon]||0);
  if(state.outfit!=='traveler')state.inventory[state.outfit]=Math.max(1,state.inventory[state.outfit]||0);
  state.knownSpells=[...new Set((Array.isArray(old.knownSpells)?old.knownSpells:[]).filter(k=>R5.spells[k]))];
  state.selectedSpell=state.knownSpells.includes(old.selectedSpell)?old.selectedSpell:state.knownSpells[0]||'spark';
  const maximum=12+(state.skills.magic.level-1)*2+R5.gear[state.outfit].mana;
  state.mana=Number.isFinite(old.mana)?Math.max(0,Math.min(maximum,Math.floor(old.mana))):maximum;
  const stamps=value=>Object.fromEntries(Object.entries(value&&typeof value==='object'?value:{}).filter(([,v])=>Number.isFinite(v)&&v>=0&&v<=Date.now()+300000));
  state.gathered=stamps(old.gathered);state.defeated=stamps(old.defeated);
  if(!old.defeated)for(const id of state.slimes||[])state.defeated[id]=Date.now();
  state.decor=(Array.isArray(old.decor)?old.decor:[]).filter(o=>o&&['lantern','flowerpot'].includes(o.kind)&&Number.isFinite(o.x)&&o.x>=85&&o.x<=875&&Number.isFinite(o.y)&&o.y>=95&&o.y<=540).slice(0,12).map(o=>({kind:o.kind,x:o.x,y:o.y}));
  state.buffs={...base.buffs,...stamps(old.buffs)};state.buffs.ward=Math.min(3,Math.max(0,Math.floor(state.buffs.ward||0)));
  // Previously collected quest crystals also leave a small alchemical residue.
  if(!old.inventory&&state.crystals.length)state.inventory.dust=state.crystals.length*2;
  return state;
}
function itemCount(id){return p.inventory[id]||0;}
function maxMana(){return 12+(p.skills.magic.level-1)*2+R5.gear[p.outfit].mana;}
function addItem(id,count=1){p.inventory[id]=Math.min(9999,itemCount(id)+count);}
function gainSkill(id,amount){const skill=p.skills[id];if(!skill||!p.lessons.includes(id))return false;skill.xp+=amount;let advanced=false;while(skill.level<5&&skill.xp>=4*skill.level){skill.xp-=4*skill.level;skill.level++;advanced=true;}if(skill.level===5)skill.xp=Math.min(skill.xp,19);if(advanced){floating(p.x,p.y-85,`${R5.skills[id][0]} · niveau ${skill.level}`,'#f1d58b');chime();}return advanced;}
function learnLesson(id){if(!R5.skills[id])return{ok:false,reason:'Cet apprentissage est inconnu.'};if(p.lessons.includes(id))return{ok:false,reason:'Tu connais déjà les bases de ce savoir.'};p.lessons.push(id);if(id==='magic'){p.knownSpells.push('spark');p.selectedSpell='spark';p.mana=maxMana();}hud();save();return{ok:true,reason:`${R5.skills[id][0]} appris. Les premières recettes sont disponibles.`};}
function stationAvailable(station){
  if(station==='hand')return true;
  const action={workbench:'workbench',forge:'forge',tailoring:'house',cooking:'fire',alchemy:'cauldron'}[station];
  return maps[p.scene].some(o=>{if(o.action!==action)return false;const r=o.collision||{x:o.x,y:o.y+o.h,w:o.w,h:0};return Math.hypot(p.x-r.x-r.w/2,p.y-r.y-r.h-9)<92;});
}
function craftReason(recipe){
  if(!recipe)return'Recette inconnue.';
  if(!p.lessons.includes(recipe.skill))return`À apprendre : ${R5.skills[recipe.skill][0]}.`;
  if(p.skills[recipe.skill].level<recipe.level)return`Niveau ${recipe.level} de ${R5.skills[recipe.skill][0].toLowerCase()} requis.`;
  if(recipe.unique&&itemCount(recipe.output))return recipe.output==='pickaxe'?'Cette pioche est prête et sert automatiquement.':'Cet équipement est déjà dans ton sac.';
  if(!stationAvailable(recipe.station))return`Approche : ${R5.stations[recipe.station]}.`;
  const missing=Object.entries(recipe.cost).filter(([id,n])=>itemCount(id)<n);if(missing.length)return'Il manque '+missing.map(([id,n])=>`${n-itemCount(id)} ${R5.resources[id][0].toLowerCase()}`).join(', ')+'.';
  return'';
}
function craftItem(id){
  const recipe=RECIPES.find(r=>r.id===id),reason=craftReason(recipe);if(reason)return{ok:false,reason};
  for(const [key,n] of Object.entries(recipe.cost))p.inventory[key]-=n;
  addItem(recipe.output,recipe.amount);const leveled=gainSkill(recipe.skill,recipe.xp);
  if(R5.weapons[recipe.output]){p.weapon=recipe.output;p.sword=R5.weapons[p.weapon].damage;}
  if(R5.gear[recipe.output])p.outfit=recipe.output;
  hud();save();chime();return{ok:true,reason:`Création terminée : ${recipe.name}. ${recipe.kind==='Arme'||recipe.kind==='Vêtement'?'Équipement activé. ':''}+${recipe.xp} expérience${leveled?' · Nouveau niveau !':''}`};
}
function equipItem(id){if(!itemCount(id))return{ok:false,reason:'Cet équipement n’est pas dans ton sac.'};if(R5.weapons[id]){p.weapon=id;p.sword=R5.weapons[id].damage;}else if(R5.gear[id]){p.outfit=id;p.mana=Math.min(p.mana,maxMana());}else return{ok:false,reason:'Cet objet ne peut pas être équipé.'};hud();save();return{ok:true,reason:`${R5.weapons[id]?.name||R5.gear[id].name} équipé.`};}
function useItem(id){
  if(!itemCount(id))return{ok:false,reason:'Tu ne possèdes pas cet objet.'};
  if(['lantern','flowerpot'].includes(id))return placeDecoration(id);
  const item=R5.consumables[id];if(!item)return{ok:false,reason:'Cette ressource sert à fabriquer une recette.'};
  if(item.ward&&p.buffs.ward>=3||item.torch&&p.buffs.torchUntil>Date.now()+110000)return{ok:false,reason:'Cet effet est déjà actif.'};
  if(!item.ward&&!item.torch&&!item.nourished&&(!(item.hp||0)||p.hp>=5)&&(!(item.mana||0)||p.mana>=maxMana()))return{ok:false,reason:'Tu n’en as pas besoin pour le moment.'};
  p.inventory[id]--;p.hp=Math.min(5,p.hp+(item.hp||0));p.mana=Math.min(maxMana(),p.mana+(item.mana||0));
  if(item.ward)p.buffs.ward=3;if(item.torch)p.buffs.torchUntil=Date.now()+120000;if(item.nourished)p.buffs.nourishedUntil=Date.now()+180000;
  hud();save();return{ok:true,reason:`${item.name} utilisé. ${item.effect}.`};
}
function placeDecoration(kind){
  if(p.scene!=='cabin')return{ok:false,reason:'Tu peux installer cette décoration dans ta cabane.'};
  if(p.decor.length>=12)return{ok:false,reason:'Ta cabane possède déjà 12 décorations.'};
  const x=p.x+34,y=p.y-8;
  if(x>870||y<100||y>530||blocked(x,y)||p.decor.some(o=>Math.hypot(o.x-x,o.y-y)<34))return{ok:false,reason:'Éloigne-toi des meubles et laisse un peu d’espace pour la décoration.'};
  p.decor.push({kind,x,y});p.inventory[kind]--;save();return{ok:true,close:true,reason:'Décoration installée dans ta cabane.'};
}

let bagTab='inventory',craftView='all',systemFeedback='',manaClock=0,spellCooldown=0;
const projectiles=[];
function systemNotice(message){systemFeedback=message;}
function bagNav(active){return'<div class="bag-tabs" role="tablist" aria-label="Contenu du sac">'+[['inventory','Sac'],['recipes','Recettes'],['skills','Savoirs']].map(([id,name])=>`<button role="tab" aria-selected="${id===active}" data-tab="${id}" class="${id===active?'selected':''}">${name}</button>`).join('')+'</div>';}
function inventoryHtml(){
  const equipment=`<div class="gear-summary"><div><span>ARME · ${p.sword} DÉGÂT${p.sword>1?'S':''}</span><strong>${R5.weapons[p.weapon].name}</strong></div><div><span>TENUE · DÉFENSE ${R5.gear[p.outfit].defense}</span><strong>${R5.gear[p.outfit].name}</strong></div></div>`;
  const resources=Object.entries(R5.resources).filter(([id])=>itemCount(id)).map(([id,[name,short]])=>`<div class="resource-tile"><span class="resource-sigil">${short}</span><span>${name}</span><strong>${itemCount(id)}</strong></div>`).join('');
  const items=Object.entries(p.inventory).filter(([id,n])=>n>0&&!R5.resources[id]).map(([id,n])=>{const recipe=RECIPES.find(r=>r.output===id),equippable=R5.weapons[id]||R5.gear[id],isEquipped=p.weapon===id||p.outfit===id;return`<div class="owned-item"><div><strong>${recipe?.name||id} <span class="quantity">×${n}</span></strong><small>${recipe?.description||''}</small></div>${equippable?`<button data-equip="${id}" ${isEquipped?'disabled':''}>${isEquipped?'Équipé':'Équiper'}</button>`:id==='pickaxe'?'<span class="item-passive">Outil prêt</span>':`<button data-use="${id}">${['lantern','flowerpot'].includes(id)?'Installer':'Utiliser'}</button>`}</div>`}).join('');
  return equipment+`<p class="bag-help">Récolte dans le monde avec Interagir. Les ressources repoussant se renouvellent après un délai.</p><h3>Ressources</h3><div class="resource-grid">${resources||'<p class="empty-inventory">Ton sac est encore léger. Commence par les bois morts, les herbes et les baies près du chemin.</p>'}</div><h3>Objets et équipement</h3>${items||'<p class="empty-inventory">Tes créations apparaîtront ici. La pioche sert automatiquement lorsque tu approches du minerai.</p>'}`;
}
function recipesHtml(station='all'){
  const categories=[['all','Tout'],['workbench','Artisanat'],['forge','Armes'],['tailoring','Couture'],['cooking','Cuisine'],['alchemy','Potions']];
  const list=RECIPES.filter(r=>station==='all'||station==='workbench'&&['workbench','hand'].includes(r.station)||r.station===station);
  const nav='<div class="recipe-filters" aria-label="Type de recette">'+categories.map(([id,label])=>`<button class="${station===id?'selected':''}" data-filter="${id}">${label}</button>`).join('')+'</div>';
  return nav+'<div class="recipe-grid">'+list.map(r=>{const reason=craftReason(r);return`<article class="recipe-card ${reason?'unavailable':''}"><div class="recipe-title"><span class="recipe-kind">${r.kind} · Niv. ${r.level}</span><h3>${r.name}</h3></div><p>${r.description}</p><div class="ingredient-list">${Object.entries(r.cost).map(([id,n])=>`<span class="ingredient ${itemCount(id)>=n?'enough':'missing'}">${R5.resources[id][0]} <b>${itemCount(id)}/${n}</b></span>`).join('')}</div><small class="station-label">${R5.stations[r.station]} · ${R5.skills[r.skill][0]}</small><button data-craft="${r.id}" ${reason?'disabled':''}>${reason?'Indisponible':'Fabriquer'}</button>${reason?`<small class="craft-reason">${reason}</small>`:''}</article>`}).join('')+'</div>';
}
function skillsHtml(){
  const skills=Object.entries(R5.skills).map(([id,[name,mentor]])=>{const learned=p.lessons.includes(id),s=p.skills[id];return`<article class="skill-card ${learned?'learned':''}"><div><h3>${name}</h3><span>${learned?'Niveau '+s.level:'À découvrir'}</span></div><p>${mentor}</p>${learned?`<div class="skill-progress" role="progressbar" aria-label="Expérience en ${name}" aria-valuemin="0" aria-valuemax="${s.level*4}" aria-valuenow="${s.xp}"><span style="width:${s.xp/(s.level*4)*100}%"></span></div><small>${s.xp} / ${s.level*4} expérience · La pratique fait progresser.</small>`:'<small>Parle au mentor ou lis le recueil pour apprendre les bases.</small>'}</article>`}).join('');
  const spells=Object.entries(R5.spells).map(([id,s])=>{const known=p.knownSpells.includes(id);return`<div class="owned-item"><div><strong>${s.name} · ${s.cost} mana</strong><small>${s.description}</small></div>${known?`<button data-spell="${id}" ${p.selectedSpell===id?'disabled':''}>${p.selectedSpell===id?'Préparé':'Préparer'}</button>`:'<span class="item-passive">À apprendre</span>'}</div>`}).join('');
  return`<p class="bag-help">Apprends les bases, trouve les ingrédients et pratique. Chaque création réussie donne de l’expérience et ouvre les recettes de niveau 2.</p><div class="skills-grid">${skills}</div><h3>Magie · ${Math.floor(p.mana)} / ${maxMana()} mana</h3>${spells}`;
}
function showBag(tab='inventory',filter='all'){
  bagTab=tab;craftView=filter;
  const feedback=systemFeedback?`<p id="craft-feedback" role="status">${systemFeedback}</p>`:'';
  dialog(tab==='skills'?'Les savoirs du voyageur':tab==='recipes'?'L’atelier des possibles':'Le sac du voyageur',bagNav(tab)+feedback+(tab==='skills'?skillsHtml():tab==='recipes'?recipesHtml(filter):inventoryHtml()),[['Reprendre l’aventure',()=>{}]],'RÉCOLTER · APPRENDRE · CRÉER',true);
  $('modal').classList.add('systems-dialog');
}
function handleSystemsClick(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.tab){systemFeedback='';showBag(b.dataset.tab);return;}
  if(b.dataset.filter){systemFeedback='';showBag('recipes',b.dataset.filter);return;}
  let result;
  if(b.dataset.craft)result=craftItem(b.dataset.craft);
  if(b.dataset.equip)result=equipItem(b.dataset.equip);
  if(b.dataset.use)result=useItem(b.dataset.use);
  if(b.dataset.spell&&p.knownSpells.includes(b.dataset.spell)){p.selectedSpell=b.dataset.spell;save();hud();result={ok:true,reason:`${R5.spells[p.selectedSpell].name} préparé. Utilise le bouton Sort ou la touche F.`};}
  if(result){systemFeedback=result.reason;if(result.close){closeDialog();say(result.reason);}else showBag(bagTab,craftView);}
}
function teach(id){const result=learnLesson(id);systemFeedback=result.reason;showBag('skills');}
function openAriane(){
  let body;
  if(p.done)body='Les lucioles brillent à nouveau. Le sanctuaire garde un passage vers les Ombres. Je peux aussi t’enseigner à canaliser leur lumière sous la forme d’une étincelle.';
  else if(p.crystals.length===3){p.quest=true;p.done=true;p.coins+=15;chime();burst(315,280,'#f4d48b',22);body='Les trois cristaux sont réunis ! Récompense : 15 pièces d’or. Leur poussière peut servir à l’alchimie et à la forge runique. Rejoins le sanctuaire, au-delà du pont et des falaises.';}
  else{p.quest=true;body=`Retrouve les trois cristaux dans la forêt. ${p.crystals.length?'Tu en possèdes déjà '+p.crystals.length+'. ':''}Les animaux ont été troublés par les ombres : observe leurs mouvements et esquive la charge du sanglier. Je peux t’apprendre un premier sort avant ton départ.`;}
  dialog('Ariane, gardienne de Clairbois',body,[[p.lessons.includes('magic')?'Consulter mes savoirs':'Apprendre la magie',()=>p.lessons.includes('magic')?showBag('skills'):teach('magic')],['Poursuivre ma route',()=>{}]],'LA LUMIÈRE SE TRANSMET');
}
function openForge(){dialog('Cendre et le travail du métal','Commence par ramasser du bois, des pierres et des fibres. Une pioche de pierre, assemblée à l’établi à l’est de la forge, te permettra d’extraire du minerai. Reviens ici pour forger une épée.',[[p.lessons.includes('artisan')?'Ouvrir les recettes de forge':'Apprendre l’artisanat',()=>p.lessons.includes('artisan')?showBag('recipes','forge'):teach('artisan')],['Voir les recettes de forge',()=>showBag('recipes','forge')],['Retour au village',()=>{}]],'LA FORGE DE CLAIRBOIS');}
function openTailor(){dialog('Lise, tisserande de Clairbois','Les fibres des plantes deviennent des étoffes. Les étoffes deviennent des vêtements. La tunique protège; la cape augmente aussi ta réserve de mana. Pratique le tissage pour apprendre les modèles avancés.',[[p.lessons.includes('tailoring')?'Confectionner un vêtement':'Apprendre la couture',()=>p.lessons.includes('tailoring')?showBag('recipes','tailoring'):teach('tailoring')],['Ouvrir le métier à tisser',()=>showBag('recipes','tailoring')],['Revenir plus tard',()=>{}]],'L’ATELIER DE LISE');}
function openBooks(){dialog('Le recueil du foyer','Entre les chroniques des Sept Royaumes, tu trouves des recettes : champignons et herbes pour un bouillon, baies et eau pour une compote. Le foyer de la cabane permet de les cuisiner.',[[p.lessons.includes('cooking')?'Revoir mes recettes de cuisine':'Apprendre la cuisine',()=>p.lessons.includes('cooking')?showBag('recipes','cooking'):teach('cooking')],['Lire les chroniques',()=>dialog('Chroniques des Sept Royaumes','Trois lumières retrouvées et la bénédiction du Renard ouvrent le portail. Chaque cristal retrouvé laisse aussi une poussière précieuse dans ton sac.')],['Refermer le livre',()=>{}]],'UN LIVRE TRANSMET UN SAVOIR');}
function openFire(){dialog('Le foyer de la cabane','Le feu sert à cuisiner. Se réchauffer ici restaure aussi les cinq cœurs et toute la réserve de mana.',[['Cuisiner au foyer',()=>showBag('recipes','cooking')],['Me réchauffer et me reposer',()=>{recover('Le foyer restaure ta vie et ton mana.');p.mana=maxMana();hud();save();}],['Reprendre l’exploration',()=>{}]],'LE GOÛT DES SOUS-BOIS');}
function openBrik(){dialog('Brik, herboriste et marchand','Les herbes donnent aux potions leurs propriétés; l’eau sert de base. La poussière de cristal concentre la magie. Le chaudron est à droite du comptoir.',[[p.lessons.includes('alchemy')?'Consulter les recettes de potion':'Apprendre l’alchimie',()=>p.lessons.includes('alchemy')?showBag('recipes','alchemy'):teach('alchemy')],['Acheter une potion de soin · 5 or',()=>{if(p.coins<5){say('Il te faut 5 pièces d’or.');return;}p.coins-=5;addItem('healing_potion');say('Potion ajoutée au sac.');save();hud();}],['Acheter des herbes · 2 or',()=>{if(p.coins<2){say('Il te faut 2 pièces d’or.');return;}p.coins-=2;addItem('herb',3);say('3 herbes ajoutées au sac.');save();hud();}],['Fermer',()=>{}]],'LA BOUTIQUE DE BRIK');}

const resourceNodes=[
  {id:'v_wood',scene:'village',sprite:'woodpile',x:270,y:115,w:75,h:52,item:'wood',amount:4,regen:80},
  {id:'v_stones',scene:'village',sprite:'rock',x:310,y:420,w:48,h:42,item:'stone',amount:3,regen:80},
  {id:'v_flax',scene:'village',sprite:'flax',x:240,y:480,w:50,h:54,item:'fiber',amount:4,regen:70},
  {id:'v_herbs',scene:'village',sprite:'herbpatch',x:65,y:555,w:65,h:48,item:'herb',amount:3,regen:65},
  {id:'v_well',scene:'village',sprite:'well',x:590,y:365,w:88,h:108,item:'water',amount:3,regen:15,solid:true},
  {id:'f_wood1',scene:'forest',sprite:'woodpile',x:370,y:620,w:75,h:50,item:'wood',amount:4,regen:80},
  {id:'f_wood2',scene:'forest',sprite:'woodpile',x:945,y:540,w:70,h:48,item:'wood',amount:4,regen:80},
  {id:'f_stone1',scene:'forest',sprite:'rock',x:545,y:590,w:43,h:46,item:'stone',amount:3,regen:80},
  {id:'f_stone2',scene:'forest',sprite:'rock',x:900,y:695,w:48,h:50,item:'stone',amount:3,regen:80},
  {id:'f_fiber1',scene:'forest',sprite:'flax',x:370,y:470,w:46,h:51,item:'fiber',amount:4,regen:65},
  {id:'f_fiber2',scene:'forest',sprite:'flax',x:600,y:250,w:52,h:56,item:'fiber',amount:4,regen:65},
  {id:'f_fiber3',scene:'forest',sprite:'flax',x:1110,y:655,w:53,h:58,item:'fiber',amount:4,regen:65},
  {id:'f_herb1',scene:'forest',sprite:'herbpatch',x:395,y:355,w:50,h:45,item:'herb',amount:3,regen:60},
  {id:'f_herb2',scene:'forest',sprite:'herbpatch',x:620,y:570,w:54,h:44,item:'herb',amount:3,regen:60},
  {id:'f_herb3',scene:'forest',sprite:'herbpatch',x:1010,y:285,w:50,h:45,item:'herb',amount:3,regen:60},
  {id:'f_berries1',scene:'forest',sprite:'berrybush',x:225,y:525,w:65,h:61,item:'berry',amount:4,regen:70},
  {id:'f_berries2',scene:'forest',sprite:'berrybush',x:860,y:200,w:65,h:62,item:'berry',amount:4,regen:70},
  {id:'f_mushroom1',scene:'forest',sprite:'mushrooms',x:270,y:220,w:46,h:38,item:'mushroom',amount:3,regen:70},
  {id:'f_mushroom2',scene:'forest',sprite:'mushrooms',x:735,y:610,w:46,h:38,item:'mushroom',amount:3,regen:70},
  {id:'f_iron1',scene:'forest',sprite:'ironrock',x:550,y:175,w:61,h:65,item:'iron',amount:4,regen:105,tool:'pickaxe'},
  {id:'f_iron2',scene:'forest',sprite:'ironrock',x:1070,y:495,w:65,h:68,item:'iron',amount:4,regen:105,tool:'pickaxe'},
  {id:'s_dust',scene:'sanctuary',sprite:'dustbloom',x:555,y:370,w:40,h:48,item:'dust',amount:1,regen:110},
  {id:'c_water',scene:'crossing',sprite:'riverbucket',x:180,y:345,w:38,h:38,item:'water',amount:3,regen:20}
];
const customSpriteTypes=new Set(['woodpile','flax','herbpatch','berrybush','mushrooms','ironrock','dustbloom','riverbucket','barrel','bench','workbench','planter','noticeboard']);
function addWorldV05(){
  village.push(furniture('workbench',905,185,136,113,'workbench'),furniture('bench',670,545,105,48,'bench'),furniture('barrel',855,248,41,55,'barrel'),obj('lamp',359,217,24,40,null),obj('lamp',652,220,24,40,null),obj('noticeboard',1110,410,65,90,rect(1123,475,40,20),'noticeboard'),obj('planter',48,495,130,48,null));
  cabin.push(furniture('barrel',815,440,43,57,'barrel'),obj('lamp',535,190,24,40,null));
  shop.push(furniture('cauldron',690,278,100,118,'cauldron'),obj('lamp',255,125,25,40,null));
  forest.push(furniture('bench',900,400,100,46,'bench'),obj('lamp',704,452,22,36,null));
  sanctuary.push(obj('lamp',380,235,26,43,null),obj('lamp',570,235,26,43,null),obj('planter',435,330,70,28,null));
  for(const node of resourceNodes){const collision=node.solid?rect(node.x+node.w*.2,node.y+node.h*.69,node.w*.6,node.h*.28):null;const o=obj(node.sprite,node.x,node.y,node.w,node.h,collision,'gather:'+node.id);o.node=node.id;maps[node.scene].push(o);}
  labels.workbench='Fabriquer';labels.cauldron='Potions';labels.house='Couture';labels.fire='Cuisiner';labels.books='Apprendre';labels.bench='Se reposer';labels.barrel='Remplir';labels.noticeboard='Lire';
}
function nodeRemaining(node){return Math.max(0,Math.ceil(((p.gathered[node.id]||0)+node.regen*1000-Date.now())/1000));}
function gatherNode(id){
  const node=resourceNodes.find(n=>n.id===id&&n.scene===p.scene);if(!node)return{ok:false,reason:'Cette ressource est introuvable ici.'};
  const o=maps[p.scene].find(v=>v.node===id),r=o.collision||{x:o.x,y:o.y+o.h-10,w:o.w,h:0};
  if(Math.hypot(p.x-r.x-r.w/2,p.y-r.y-r.h-9)>86)return{ok:false,reason:'Approche-toi pour récolter.'};
  if(node.tool&&!itemCount(node.tool))return{ok:false,reason:'Fabrique une pioche de pierre à l’établi pour extraire ce minerai.'};
  const remaining=nodeRemaining(node);if(remaining)return{ok:false,reason:`Cette ressource se renouvelle. Reviens dans ${remaining} s.`};
  addItem(node.item,node.amount);p.gathered[node.id]=Date.now();floating(p.x,p.y-65,`+${node.amount} ${R5.resources[node.item][0].toLowerCase()}`,'#cde4af');burst(node.x+node.w/2,node.y+node.h/2,'#b8d195',10);save();hud();return{ok:true,reason:`${node.amount} ${R5.resources[node.item][0].toLowerCase()} dans ton sac.`};
}
function interactionLabel(context){
  if(context.id.startsWith('gather:')){const node=resourceNodes.find(n=>n.id===context.id.slice(7));if(nodeRemaining(node))return'Revient bientôt';return node.item==='water'?'Remplir':node.item==='iron'?'Extraire':['wood','stone'].includes(node.item)?'Ramasser':'Récolter';}
  return labels[context.id]||'Interagir';
}
function handleWorldInteraction(a){
  if(a.id.startsWith('gather:')){say(gatherNode(a.id.slice(7)).reason);return true;}
  if(a.id==='workbench'){showBag('recipes','workbench');return true;}
  if(a.id==='cauldron'){showBag('recipes','alchemy');return true;}
  if(a.id==='bench'){p.hp=Math.min(5,p.hp+1);p.mana=Math.min(maxMana(),p.mana+3);say('Tu prends un instant sur le banc. +1 cœur et +3 mana.');hud();save();return true;}
  if(a.id==='barrel'){const key='barrel:'+p.scene;if(Date.now()-(p.gathered[key]||0)<20000)say('Le tonneau se remplit. Reviens dans quelques instants.');else{addItem('water',2);p.gathered[key]=Date.now();say('Tu recueilles 2 eaux dans ta gourde.');save();}return true;}
  if(a.id==='noticeboard'){dialog('Les métiers de Clairbois','Cendre enseigne l’artisanat à la forge. Lise enseigne la couture dans la maison à l’ouest. Brik enseigne l’alchimie dans sa boutique. Lis le recueil de la cabane pour apprendre à cuisiner et parle à Ariane pour étudier la magie. L’établi est à l’est de la forge; le puits est près du chemin du sud.');return true;}
  return false;
}
function drawCustomProp(o){
  // Reuse the established furniture and fallen-tree art for the two large props.
  const existing=o.id==='workbench'?sprites.table:o.id==='woodpile'?sprites.fallen_log:null;
  if(existing?.naturalWidth){g.drawImage(existing,o.x,o.y,o.w,o.h);return;}
  const x=o.x,y=o.y,w=o.w,h=o.h;g.save();g.translate(x,y);g.scale(w/100,h/100);
  if(['woodpile','workbench','bench','barrel','planter','noticeboard'].includes(o.id)){
    const wood=(a,b,c,d)=>{g.fillStyle='#513a23';g.fillRect(a,b,c,d);g.fillStyle='#986b3b';g.fillRect(a+2,b+2,c-4,d-5);g.fillStyle='#c0914a';g.fillRect(a+4,b+3,c-8,2);};
    if(o.id==='woodpile'){for(const [a,b]of [[8,60],[38,60],[23,33],[53,33],[39,7]]){wood(a,b,32,30);g.fillStyle='#c49b5e';g.beginPath();g.ellipse(a+8,b+15,9,13,0,0,Math.PI*2);g.fill();g.strokeStyle='#77512c';g.lineWidth=2;g.stroke();g.fillStyle='#836034';g.fillRect(a+5,b+9,2,11);}}
    if(o.id==='workbench'){wood(9,50,11,46);wood(80,50,11,46);wood(2,38,96,17);wood(16,65,68,8);g.fillStyle='#8f9c97';g.fillRect(29,22,27,12);g.fillStyle='#d1d3b4';g.fillRect(29,22,27,3);wood(42,32,5,17);wood(66,21,19,12);g.fillStyle='#c6c7aa';g.fillRect(66,18,19,5);}
    if(o.id==='bench'){wood(6,10,88,20);wood(8,35,84,20);wood(3,56,94,14);wood(10,66,9,32);wood(80,66,9,32);}
    if(o.id==='barrel'){wood(12,8,76,86);g.fillStyle='#5d4b32';g.fillRect(8,25,84,8);g.fillRect(8,70,84,8);g.strokeStyle='#c19651';g.lineWidth=1;for(let a=24;a<90;a+=15){g.beginPath();g.moveTo(a,12);g.lineTo(a,90);g.stroke();}g.fillStyle='#c0914a';g.beginPath();g.ellipse(50,9,38,9,0,0,Math.PI*2);g.fill();g.strokeStyle='#4b3b25';g.stroke();}
    if(o.id==='planter'){wood(2,48,96,43);g.fillStyle='#3c3122';g.fillRect(8,45,84,10);for(let i=0;i<7;i++){const a=14+i*12;g.fillStyle='#486d36';g.fillRect(a,20,3,38);g.fillRect(a-5,30,6,10);g.fillStyle=i%2?'#e4b66a':'#b6b6df';g.fillRect(a-4,15,10,10);g.fillStyle='#f6da97';g.fillRect(a,18,3,3);}}
    if(o.id==='noticeboard'){wood(42,45,12,55);wood(2,2,96,65);g.fillStyle='#e7d5a8';g.fillRect(20,12,56,44);g.fillStyle='#92794d';for(let i=0;i<4;i++)g.fillRect(29,20+i*8,36-i%2*8,2);}
  }else if(o.id==='ironrock'){
    const im=sprites.rock;if(im?.naturalWidth)g.drawImage(im,0,0,100,100);g.strokeStyle='#8fbbbd';g.lineWidth=4;g.beginPath();g.moveTo(40,14);g.lineTo(54,35);g.lineTo(38,61);g.lineTo(61,77);g.moveTo(54,35);g.lineTo(73,42);g.stroke();
  }else if(o.id==='berrybush'){
    const im=sprites.bush;if(im?.naturalWidth)g.drawImage(im,0,0,100,100);g.fillStyle='#bb4657';for(const[a,b]of [[20,35],[44,22],[68,46],[35,61],[75,23]]){g.fillRect(a,b,7,7);g.fillStyle='#e38188';g.fillRect(a+1,b,2,2);g.fillStyle='#bb4657';}
  }else if(o.id==='mushrooms'){
    for(const[a,b,s]of [[13,45,1],[47,22,1.1],[70,57,.7]]){g.fillStyle='#d9c99c';g.fillRect(a+12*s,b+10*s,10*s,29*s);g.fillStyle='#6b4227';g.fillRect(a,b,35*s,14*s);g.fillStyle='#bf8650';g.fillRect(a+4*s,b-5*s,27*s,12*s);g.fillStyle='#e4bd79';g.fillRect(a+11*s,b-3*s,8*s,4*s);}
  }else if(o.id==='riverbucket'){
    g.fillStyle='#58442a';g.fillRect(20,30,60,60);g.fillStyle='#a8834c';g.fillRect(25,35,50,50);g.fillStyle='#5d9b9e';g.fillRect(25,35,50,12);g.strokeStyle='#c2ad7a';g.lineWidth=4;g.beginPath();g.arc(50,34,28,Math.PI,0);g.stroke();
  }else{
    const dust=o.id==='dustbloom';for(let i=0;i<7;i++){const a=12+i*11,b=36+(i%3)*12;g.fillStyle=dust?'#558b72':'#688750';g.fillRect(a,b,3,48-i%3*9);g.fillStyle=dust?'#aadcd1':'#8cad67';g.fillRect(a-7,b+15,9,11);g.fillRect(a+3,b+7,9,12);g.fillStyle=o.id==='flax'?'#b7c4e3':dust?'#c4fcdf':'#d4c38e';g.fillRect(a-3,b-6,8,8);}
  }
  g.restore();
}
function drawPlacedDecor(){if(p.scene!=='cabin')return[];return p.decor.map(o=>({y:o.y,fn:()=>{const id=o.kind==='lantern'?'lamp':'plant',im=sprites[id];if(im?.naturalWidth)g.drawImage(im,o.x-17,o.y-44,34,48);if(o.kind==='lantern')glow(o.x,o.y-25,80,'#e7bd6626');}}));}
function drawResourceHints(){
  const context=near();for(const node of resourceNodes){if(node.scene!==p.scene)continue;const remaining=nodeRemaining(node);if(remaining)continue;if(Math.hypot(p.x-node.x-node.w/2,p.y-node.y-node.h)<95){g.fillStyle='#172c22dc';g.font='10px system-ui';g.textAlign='center';const text=R5.resources[node.item][0],x=node.x+node.w/2,y=node.y-7;g.fillRect(x-text.length*2.8-6,y-12,text.length*5.6+12,18);g.fillStyle=node.tool&&!itemCount(node.tool)?'#c5b8a2':'#d8eab8';g.fillText(text,x,y);g.textAlign='left';}}
}

const wildSpawns=[
  {id:0,type:'wolf',x:365,y:164,hp:3,damage:1,speed:53},
  {id:1,type:'boar',x:840,y:530,hp:4,damage:2,speed:33},
  {id:2,type:'crow',x:750,y:355,hp:2,damage:1,speed:64},
  {id:3,type:'wolf',x:1090,y:590,hp:3,damage:1,speed:53},
  {id:4,type:'boar',x:1040,y:755,hp:4,damage:2,speed:33},
  {id:5,type:'crow',x:1240,y:285,hp:2,damage:1,speed:64}
];
const animalNames={wolf:'Loup des ronciers',boar:'Sanglier des bois',crow:'Corbeau des ombres'};
function animalFromSpawn(s){return{...s,maxHp:s.hp,homeX:s.x,homeY:s.y,hit:0,cooldown:0,windup:0,chargeTime:0,chargeX:0,chargeY:0,look:1};}
function refreshAnimals(){const now=Date.now();mobs=wildSpawns.filter(s=>!p.defeated[s.id]||now-p.defeated[s.id]>=120000).map(animalFromSpawn);}
function resolveAnimalDeaths(){
  const dead=mobs.filter(m=>m.hp<=0);for(const m of dead){p.coins+=2;p.defeated[m.id]=Date.now();if(!p.slimes.includes(m.id))p.slimes.push(m.id);if(m.type==='crow')addItem('feather',1);burst(m.x,m.y-10,'#cfb78d',17);floating(m.x,m.y-55,m.type==='crow'?'+2 or · 1 plume':'+2 or','#f2d28e');}
  if(dead.length){mobs=mobs.filter(m=>m.hp>0);hud();save();}return dead.length;
}
function receiveAnimalHit(m){
  if(inv>0)return;let damage=Math.max(1,(m.damage||1)-R5.gear[p.outfit].defense);
  if(p.buffs.ward>0){p.buffs.ward--;damage=Math.max(0,damage-1);burst(p.x,p.y-25,'#b0e5d0',12);}
  inv=1.4;shake=damage?3.5:1.2;p.hp-=damage;floating(p.x,p.y-72,damage?`−${damage}`:'Protégé','#f4c8a4');
  if(p.hp<=0){p.hp=5;p.mana=maxMana();enter('cabin');say('Le foyer te ramène à la vie. Tes créations et tes ressources restent dans ton sac.');}
  hud();save();
}
function tickAnimals(dt){
  if(p.scene!=='forest')return;
  for(const m of mobs){m.hit=Math.max(0,(m.hit||0)-dt);m.cooldown=Math.max(0,(m.cooldown||0)-dt);const dx=p.x-m.x,dy=p.y-m.y,l=Math.hypot(dx,dy)||1;
    const aggro=p.buffs.torchUntil>Date.now()?112:165;if(Math.abs(dx)>3)m.look=dx>0?1:-1;
    if(m.windup>0){m.windup-=dt;if(m.windup<=0){m.chargeTime=m.type==='boar'?.46:.35;m.chargeX=dx/l;m.chargeY=dy/l;m.cooldown=2.3;}}
    else if(m.chargeTime>0){m.chargeTime-=dt;const speed=m.type==='boar'?255:190,nx=m.x+m.chargeX*speed*dt,ny=m.y+m.chargeY*speed*dt;if(!blocked(nx,ny)){m.x=nx;m.y=ny;}else m.chargeTime=0;}
    else if(m.hit===0&&l<aggro&&l>27){
      if(m.type!=='wolf'&&m.cooldown===0&&l<125){m.windup=m.type==='boar'?.65:.4;}
      else{const speed=m.speed||45,nx=m.x+dx/l*speed*dt,ny=m.y+dy/l*speed*dt;if(!blocked(nx,m.y))m.x=nx;if(!blocked(m.x,ny))m.y=ny;}
    }
    if(Math.hypot(m.x-p.x,m.y-p.y)<29&&m.hit===0&&m.windup<=0)receiveAnimalHit({...m,damage:(m.damage||1)+(m.type==='boar'&&m.chargeTime>0?1:0)});
    if(p.scene!=='forest')break;
  }
  // Return naturally after two minutes without reappearing on top of the player.
  for(const s of wildSpawns)if(!mobs.some(m=>m.id===s.id)&&Date.now()-(p.defeated[s.id]||0)>=120000&&Math.hypot(s.x-p.x,s.y-p.y)>200)mobs.push(animalFromSpawn(s));
}
function drawAnimal(m){
  const im=sprites[m.type],crow=m.type==='crow',w=crow?64:m.type==='boar'?76:78,h=im?.naturalWidth?w*im.naturalHeight/im.naturalWidth:crow?44:40;
  shadow(m.x,m.y,crow?15:23,.23);const bob=crow?Math.sin(time*9+m.id)*3:Math.sin(time*5+m.id)*1.2;
  if(m.windup>0){g.strokeStyle='#e7a780';g.lineWidth=2;g.beginPath();g.ellipse(m.x,m.y,31,12,0,0,Math.PI*2);g.stroke();marker(m.x,m.y-h-8,'!');}
  g.save();g.translate(m.x,m.y+bob);g.scale(m.look||1,1);if(m.hit>0)g.globalAlpha=.6;
  if(im?.naturalWidth)g.drawImage(im,-w/2,-h+5,w,h);else{g.fillStyle='#6f6654';g.fillRect(-20,-25,40,23);}g.restore();
  if(m.hp<(m.maxHp||2)){g.fillStyle='#14281fde';g.fillRect(m.x-20,m.y-h-6,40,4);g.fillStyle='#dab985';g.fillRect(m.x-20,m.y-h-6,40*m.hp/(m.maxHp||2),4);}
  if(Math.hypot(m.x-p.x,m.y-p.y)<105){g.font='10px system-ui';g.textAlign='center';g.fillStyle='#f4d9af';g.fillText(animalNames[m.type]||'Animal',m.x,m.y+17);g.textAlign='left';}
}
function castSpell(){
  if(!ready||$('modal').open)return{ok:false,reason:'Le jeu est en pause.'};
  const id=p.selectedSpell,spell=R5.spells[id];
  if(!p.knownSpells.includes(id)){say('Ariane peut t’apprendre la magie.');return{ok:false,reason:'Sort non appris.'};}
  if(spellCooldown>0)return{ok:false,reason:'Le sort se recharge.'};
  if(p.mana<spell.cost){say('Mana insuffisant. Repose-toi, bois une tisane ou attends sa régénération.');return{ok:false,reason:'Mana insuffisant.'};}
  if(id==='mend'&&p.hp>=5){say('Tes cinq cœurs sont déjà remplis.');return{ok:false,reason:'Vie déjà pleine.'};}
  p.mana-=spell.cost;spellCooldown=.75;
  if(id==='mend'){p.hp=Math.min(5,p.hp+2);gainSkill('magic',2);burst(p.x,p.y-30,'#c0efd0',23);say('Le Souffle du Renard restaure 2 cœurs.');}
  else{const l=Math.hypot(face.x,face.y)||1;projectiles.push({scene:p.scene,x:p.x,y:p.y-15,dx:face.x/l,dy:face.y/l,life:.8});tone(660,.18,'sine',.035);}
  hud();save();return{ok:true};
}
function learnMend(){if(!p.blessed||!p.lessons.includes('magic')||p.skills.magic.level<2)return{ok:false,reason:'Reçois la bénédiction et atteins le niveau 2 de magie.'};if(!p.knownSpells.includes('mend'))p.knownSpells.push('mend');p.selectedSpell='mend';hud();save();return{ok:true,reason:'Souffle du Renard appris et préparé.'};}
function openShrine(){
  p.blessed=true;recover('Tu reçois la bénédiction du Renard.');p.mana=maxMana();burst(300,245,'#f5d69d',35);
  const canLearn=p.lessons.includes('magic')&&p.skills.magic.level>=2;
  dialog('L’autel du Renard','La bénédiction restaure ta vie et ton mana. Lorsque ta magie atteint le niveau 2, le Renard t’enseigne un sort de soin.',[[canLearn?'Apprendre le Souffle du Renard':'Consulter mes savoirs',()=>{if(canLearn){systemFeedback=learnMend().reason;}showBag('skills');}],['Reprendre la route',()=>{}]],'LA MAGIE GRANDIT AVEC LA PRATIQUE');
}
function tickProgression(dt){
  spellCooldown=Math.max(0,spellCooldown-dt);manaClock+=dt;
  const period=p.buffs.nourishedUntil>Date.now()?4:6;
  if(manaClock>=period){manaClock=0;if(p.mana<maxMana()){p.mana++;hud();}}
  for(let i=projectiles.length-1;i>=0;i--){const a=projectiles[i];a.life-=dt;if(a.scene!==p.scene||a.life<=0){projectiles.splice(i,1);continue;}const nx=a.x+a.dx*340*dt,ny=a.y+a.dy*340*dt;if(blocked(nx,ny+15)){projectiles.splice(i,1);continue;}a.x=nx;a.y=ny;
    const hit=p.scene==='forest'?mobs.find(m=>Math.hypot(m.x-a.x,m.y-15-a.y)<28):null;
    if(hit){hit.hp-=2;hit.hit=.23;burst(hit.x,hit.y-25,'#b7e8f7',17);floating(hit.x,hit.y-55,'−2','#b1e9ff');gainSkill('magic',2);resolveAnimalDeaths();projectiles.splice(i,1);hud();save();}
  }
}
function drawProgressionEffects(){
  for(const a of projectiles){glow(a.x,a.y,27,'#a1dff533');g.fillStyle='#d0f9ff';g.beginPath();g.arc(a.x,a.y,5,0,Math.PI*2);g.fill();g.strokeStyle='#87c8eb';g.lineWidth=2;g.beginPath();g.arc(a.x,a.y,9,0,Math.PI*2);g.stroke();}
  if(p.buffs.torchUntil>Date.now())glow(p.x,p.y-30,130,'#f5c26c30');
  if(p.buffs.ward>0){g.strokeStyle='#b1e7d38c';g.lineWidth=1.5;g.beginPath();g.ellipse(p.x,p.y-28,31,41,0,0,Math.PI*2);g.stroke();}
}
function hudV05(){
  $('mana-value').textContent=`${Math.floor(p.mana)}/${maxMana()}`;$('mana-stat').setAttribute('aria-label',`${Math.floor(p.mana)} mana sur ${maxMana()}`);
  const known=p.knownSpells.includes(p.selectedSpell),s=R5.spells[p.selectedSpell];$('spell-name').textContent=known?s.name:'Sort';$('spell').classList.toggle('unlearned',!known);$('spell').setAttribute('aria-label',known?`Lancer ${s.name} · ${s.cost} mana`:'Apprendre la magie auprès d’Ariane');
  $('bag-count').textContent=Object.values(p.inventory).reduce((a,n)=>a+n,0)||'';
}
