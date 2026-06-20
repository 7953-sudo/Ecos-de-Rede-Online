/* ===========================================================
   ECOS DA REDE ONLINE — script.js
   Vanilla JS state machine: title -> create -> base -> portal ->
   explore -> combat -> base ... -> final battle vs Oblivion
   =========================================================== */
'use strict';

/* ----------------------------------------------------------
   DATA
---------------------------------------------------------- */
const CLASSES = {
  hacker: {
    key: 'hacker', name: 'Hacker', icon: '👨‍💻', weapon: 'Decodificador Quântico',
    perk: 'Acessa áreas secretas e ignora parte da defesa de chefes.',
    base: { hp: 90, energy: 50, atk: 14, def: 8, spd: 14, int: 16 },
    skill: { name: 'Quebra de Firewall', desc: 'Reduz a defesa do inimigo e causa dano direto.', cost: 15 },
    unlockLevel: 1
  },
  analista: {
    key: 'analista', name: 'Analista', icon: '🧠', weapon: 'Scanner Neural',
    perk: 'Encontra Ecos e itens raros com mais frequência.',
    base: { hp: 85, energy: 55, atk: 11, def: 9, spd: 13, int: 20 },
    skill: { name: 'Varredura Neural', desc: 'Revela a fraqueza do inimigo e aumenta seu dano nesta rodada.', cost: 15 },
    unlockLevel: 1
  },
  engenheiro: {
    key: 'engenheiro', name: 'Engenheiro', icon: '🔧', weapon: 'Kit de Engenharia Nexus',
    perk: 'Fabrica itens exclusivos e ganha desconto na Oficina.',
    base: { hp: 100, energy: 45, atk: 13, def: 12, spd: 10, int: 14 },
    skill: { name: 'Drone de Ataque', desc: 'Invoca um drone que causa dano extra imediato.', cost: 18 },
    unlockLevel: 1
  },
  defensor: {
    key: 'defensor', name: 'Defensor', icon: '🛡️', weapon: 'Escudo Digital Aegis',
    perk: 'Maior vida máxima e resistência a debuffs.',
    base: { hp: 130, energy: 40, atk: 12, def: 16, spd: 9, int: 10 },
    skill: { name: 'Escudo Aegis', desc: 'Cria um escudo que absorve uma grande parte do próximo dano.', cost: 12 },
    unlockLevel: 1
  },
  tecnomante: {
    key: 'tecnomante', name: 'Tecnomante', icon: '🤖', weapon: 'Núcleo de Energia Nexus',
    perk: 'Combina ataque, suporte e controle. Classe avançada.',
    base: { hp: 110, energy: 60, atk: 17, def: 11, spd: 13, int: 18 },
    skill: { name: 'Sobrecarga Nexus', desc: 'Ataque massivo que também restaura sua vida.', cost: 25 },
    unlockLevel: 20
  }
};

const ARMOR_COLORS = ['#4deeea', '#ff2e6c', '#f2c14e', '#5ee08f', '#b48cf2', '#eef2f7'];
const EMBLEMS = ['🛡️', '⚡', '◈', '✦', '👁️', '☠️', '🔱', '⌬'];

const ITEMS = {
  reparo_basico:    { id:'reparo_basico', name:'Reparo Básico', desc:'Restaura 40 de vida.', type:'heal', value:40, price:20, icon:'🩹' },
  reparo_avancado:  { id:'reparo_avancado', name:'Reparo Avançado', desc:'Restaura 90 de vida.', type:'heal', value:90, price:55, icon:'❤️‍🩹' },
  bateria_nexus:    { id:'bateria_nexus', name:'Bateria Nexus', desc:'Restaura 30 de energia.', type:'energy', value:30, price:25, icon:'🔋' },
  bateria_avancada: { id:'bateria_avancada', name:'Bateria Avançada', desc:'Restaura 60 de energia.', type:'energy', value:60, price:60, icon:'⚡' },
  nano_escudo:      { id:'nano_escudo', name:'Nano-Escudo', desc:'Reduz o próximo dano recebido em 50%.', type:'shield', value:0.5, price:40, icon:'🧿' },
  scanner_basico:   { id:'scanner_basico', name:'Scanner Básico', desc:'Lembrança da sua primeira missão. Aumenta levemente a sorte ao explorar.', type:'trinket', value:0, price:0, icon:'📡', notSellable:true }
};

const SECTORS = [
  {
    id:'cidade-neon', name:'Cidade Neon', unlockLevel:1, echoesNeeded:3,
    desc:'Ruas inundadas de luz sintética — o primeiro setor isolado pelo Grande Apagamento.',
    enemyTier:1,
    boss:{ name:'Guardião Firewall', icon:'🧱', hp:220, atk:18, def:10,
      attacks:['Laser de Segurança','Sobrecarga de Rede','Muralha Digital'],
      reward:{ xp:220, credits:140, resources:6 } }
  },
  {
    id:'distrito-dados', name:'Distrito de Dados', unlockLevel:5, echoesNeeded:3,
    desc:'Antigos servidores municipais, agora infestados por vírus mutantes.',
    enemyTier:2,
    boss:{ name:'Vírus Hidra', icon:'🦠', hp:320, atk:22, def:12,
      attacks:['Replicação Tóxica','Mordida Corrosiva','Enxame de Pacotes'],
      reward:{ xp:340, credits:210, resources:9 } }
  },
  {
    id:'zona-industrial', name:'Zona Industrial Quântica', unlockLevel:10, echoesNeeded:4,
    desc:'Fábricas autônomas que nunca pararam de operar, mesmo sem ordens humanas.',
    enemyTier:3,
    boss:{ name:'Sentinela de Aço', icon:'🤖', hp:420, atk:26, def:18,
      attacks:['Prensa Hidráulica','Rajada de Plasma','Blindagem Reativa'],
      reward:{ xp:480, credits:300, resources:12 } }
  },
  {
    id:'arquivo-profundo', name:'Arquivo Profundo', unlockLevel:15, echoesNeeded:4,
    desc:'O cemitério de dados da humanidade — memórias corrompidas vagam por aqui.',
    enemyTier:4,
    boss:{ name:'Espectro de Memória', icon:'👻', hp:520, atk:30, def:16,
      attacks:['Eco da Dor','Sussurro Corrompido','Colapso de Memória'],
      reward:{ xp:620, credits:400, resources:16 } }
  },
  {
    id:'limiar-nucleo', name:'Limiar do Núcleo', unlockLevel:20, echoesNeeded:5,
    desc:'A última barreira antes do Núcleo Nexus. O ar parece... observado.',
    enemyTier:5,
    boss:{ name:'Tecnomante Corrompido', icon:'🦾', hp:650, atk:34, def:20,
      attacks:['Manipulação de Energia','Construção Hostil','Controle Hostil'],
      reward:{ xp:820, credits:550, resources:22 } }
  }
];

const FINAL_SECTOR = {
  id:'nucleo-nexus', name:'Núcleo Nexus', unlockLevel:25,
  desc:'O coração da rede. Oblivion espera.',
  phases:[
    { name:'Firewall Supremo', icon:'🧱', hp:700, atk:30, def:22, attacks:['Varredura Total','Bloqueio Absoluto','Pulso de Choque'] },
    { name:'Forma Corrompida', icon:'🩸', hp:800, atk:36, def:18, attacks:['Dados Corrosivos','Grito Digital','Infecção em Cascata'] },
    { name:'Núcleo da IA', icon:'🧠', hp:900, atk:42, def:24, attacks:['Apagamento Total','Singularidade','Eco do Caos'] }
  ]
};

const ENEMY_NAMES_BY_TIER = {
  1:[ {name:'Bot Sentinela', icon:'🤖'}, {name:'Vírus Rastreador', icon:'🦠'}, {name:'Drone Corrompido', icon:'🛸'} ],
  2:[ {name:'Bot de Assalto', icon:'🤖'}, {name:'Worm de Dados', icon:'🪱'}, {name:'Spam Hostil', icon:'📨'} ],
  3:[ {name:'Robô Industrial', icon:'⚙️'}, {name:'Torreta Autônoma', icon:'🔫'}, {name:'Prensa Rebelde', icon:'🏭'} ],
  4:[ {name:'Eco Corrompido', icon:'👁️'}, {name:'Fragmento Hostil', icon:'💾'}, {name:'Memória Maldita', icon:'🕸️'} ],
  5:[ {name:'Construto Nexus', icon:'🔷'}, {name:'Avatar de Oblivion', icon:'⚫'}, {name:'Anomalia de Energia', icon:'🌀'} ]
};

const MISSIONS = [
  { id:'m0', name:'O Despertar', desc:'Recupere 3 Ecos Perdidos em qualquer setor.',
    check: p => p.echoesTotal >= 3, reward:{ xp:100, credits:50, item:'scanner_basico' } },
  { id:'m1', name:'Firewall Caído', desc:'Derrote o Guardião Firewall em Cidade Neon.',
    check: p => p.sectorsCleared.includes('cidade-neon'), reward:{ xp:80, credits:60 } },
  { id:'m2', name:'A Hidra Silenciada', desc:'Derrote o Vírus Hidra no Distrito de Dados.',
    check: p => p.sectorsCleared.includes('distrito-dados'), reward:{ xp:140, credits:100 } },
  { id:'m3', name:'Aço Contra Aço', desc:'Derrote a Sentinela de Aço na Zona Industrial Quântica.',
    check: p => p.sectorsCleared.includes('zona-industrial'), reward:{ xp:220, credits:160 } },
  { id:'m4', name:'Memórias Perdidas', desc:'Derrote o Espectro de Memória no Arquivo Profundo.',
    check: p => p.sectorsCleared.includes('arquivo-profundo'), reward:{ xp:300, credits:220 } },
  { id:'m5', name:'No Limiar', desc:'Derrote o Tecnomante Corrompido no Limiar do Núcleo.',
    check: p => p.sectorsCleared.includes('limiar-nucleo'), reward:{ xp:400, credits:300 } },
  { id:'m6', name:'A Batalha Final', desc:'Enfrente Oblivion no Núcleo Nexus e salve a humanidade.',
    check: p => p.finalDefeated, reward:{ xp:1000, credits:800 } }
];

/* ----------------------------------------------------------
   STATE
---------------------------------------------------------- */
const SAVE_KEY = 'ecosDaRedeSave_v1';

let player = null;          // persistent player state
let creation = { classKey:'hacker', color: ARMOR_COLORS[0], emblem: EMBLEMS[0] };
let claimedMissions = new Set();

let explore = null;         // transient exploration state
let combat = null;          // transient combat state

/* ----------------------------------------------------------
   UTIL
---------------------------------------------------------- */
function $(sel){ return document.querySelector(sel); }
function $all(sel){ return Array.from(document.querySelectorAll(sel)); }
function clamp(n,min,max){ return Math.max(min, Math.min(max,n)); }
function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function pick(arr){ return arr[rand(0,arr.length-1)]; }

function showScreen(id){
  $all('.screen').forEach(s => s.classList.remove('active'));
  $('#'+id).classList.add('active');
}
function openModal(id){ $('#'+id).hidden = false; }
function closeModal(id){ $('#'+id).hidden = true; }

let toastTimer = null;
function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ t.hidden = true; }, 2400);
}

function xpNeeded(level){ return level * 100; }

/* ----------------------------------------------------------
   SAVE / LOAD
---------------------------------------------------------- */
function saveGame(silent){
  if(!player) return;
  const data = { player, claimed: Array.from(claimedMissions) };
  try{
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    if(!silent) toast('Progresso salvo na Nexus.');
  }catch(e){ if(!silent) toast('Falha ao salvar — armazenamento indisponível.'); }
}
function loadGame(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return false;
    const data = JSON.parse(raw);
    player = data.player;
    claimedMissions = new Set(data.claimed || []);
    return true;
  }catch(e){ return false; }
}
function hasSave(){
  try{ return !!localStorage.getItem(SAVE_KEY); }catch(e){ return false; }
}

/* ----------------------------------------------------------
   CHARACTER CREATION
---------------------------------------------------------- */
function renderClassList(){
  const list = $('#class-list');
  list.innerHTML = '';
  Object.values(CLASSES).forEach(c => {
    const locked = c.unlockLevel > 1;
    const btn = document.createElement('button');
    btn.className = 'class-btn' + (c.key === creation.classKey ? ' active' : '');
    btn.type = 'button';
    btn.disabled = locked;
    btn.innerHTML = `<span class="ci">${c.icon}</span><span>${c.name}${locked ? ' 🔒' : ''}</span>`;
    btn.addEventListener('click', () => { creation.classKey = c.key; renderClassList(); renderClassDetail(); });
    list.appendChild(btn);
  });
}
function renderClassDetail(){
  const c = CLASSES[creation.classKey];
  const el = $('#class-detail');
  el.innerHTML = `
    <h3>${c.icon} ${c.name}</h3>
    <div class="class-weapon">Equipamento inicial: ${c.weapon}</div>
    <p>${c.skill.name} — ${c.skill.desc}</p>
    <p class="class-perk">Vantagem: ${c.perk}</p>
    <div class="stat-grid">
      <div class="stat-chip">VIDA<strong>${c.base.hp}</strong></div>
      <div class="stat-chip">ENERGIA<strong>${c.base.energy}</strong></div>
      <div class="stat-chip">ATAQUE<strong>${c.base.atk}</strong></div>
      <div class="stat-chip">DEFESA<strong>${c.base.def}</strong></div>
      <div class="stat-chip">VELOC.<strong>${c.base.spd}</strong></div>
      <div class="stat-chip">INTEL.<strong>${c.base.int}</strong></div>
    </div>`;
}
function renderSwatches(){
  const armorWrap = $('#armor-swatches');
  armorWrap.innerHTML = '';
  ARMOR_COLORS.forEach(color => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'swatch' + (creation.color === color ? ' active' : '');
    sw.style.background = color;
    sw.addEventListener('click', () => { creation.color = color; renderSwatches(); });
    armorWrap.appendChild(sw);
  });
  const emblemWrap = $('#emblem-list');
  emblemWrap.innerHTML = '';
  EMBLEMS.forEach(em => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'emblem-opt' + (creation.emblem === em ? ' active' : '');
    b.textContent = em;
    b.addEventListener('click', () => { creation.emblem = em; renderSwatches(); });
    emblemWrap.appendChild(b);
  });
}

function createPlayer(name){
  const c = CLASSES[creation.classKey];
  player = {
    name, classKey: c.key, armorColor: creation.color, emblem: creation.emblem,
    level: 1, xp: 0, xpNext: xpNeeded(1),
    maxHp: c.base.hp, hp: c.base.hp,
    maxEnergy: c.base.energy, energy: c.base.energy,
    atk: c.base.atk, def: c.base.def, spd: c.base.spd, int: c.base.int,
    attributePoints: 0,
    credits: 80, resources: 0,
    echoesTotal: 0,
    sectorsCleared: [],
    inventory: [ {id:'reparo_basico', qty:2}, {id:'bateria_nexus', qty:1} ],
    weaponLevel: 1, armorLevel: 1,
    guildJoined: false,
    finalDefeated: false,
    unlockedTecnomante: false
  };
  claimedMissions = new Set();
  saveGame(true);
  goToBase();
}

/* ----------------------------------------------------------
   HUD
---------------------------------------------------------- */
function updateHud(){
  if(!player) return;
  $('#hud').hidden = false;
  $('#hud-emblem').textContent = player.emblem;
  $('#hud-emblem').style.color = player.armorColor;
  $('#hud-name').textContent = player.name;
  $('#hud-class').textContent = CLASSES[player.classKey].name;
  $('#hud-hp-fill').style.width = `${(player.hp/player.maxHp)*100}%`;
  $('#hud-hp-num').textContent = `${player.hp}/${player.maxHp}`;
  $('#hud-en-fill').style.width = `${(player.energy/player.maxEnergy)*100}%`;
  $('#hud-en-num').textContent = `${player.energy}/${player.maxEnergy}`;
  $('#hud-xp-fill').style.width = `${(player.xp/player.xpNext)*100}%`;
  $('#hud-xp-num').textContent = `${player.xp}/${player.xpNext}`;
  $('#hud-level').textContent = player.level;
  $('#hud-credits').textContent = player.credits;
  $('#hud-echoes').textContent = player.echoesTotal;
}

/* ----------------------------------------------------------
   BASE NEXUS
---------------------------------------------------------- */
function goToBase(){
  showScreen('screen-base');
  updateHud();
  $('#base-greeting').textContent = `Guardião ${player.name}, ${player.sectorsCleared.length} setor(es) estabilizado(s). Oblivion continua ativo.`;
  const guildBtn = $('[data-station="guild"]');
  guildBtn.disabled = player.level < 10;
  $('#guild-desc').textContent = player.level < 10 ? 'Desbloqueia no nível 10' : 'Guardiões Unidos — sua guilda';
  renderTecnomanteUnlock();
  checkMissionCompletion();
}

function renderTecnomanteUnlock(){
  const banner = $('#base-banner') || $('.base-banner');
  let existing = document.getElementById('tecnomante-unlock');
  if(existing) existing.remove();
  if(player.unlockedTecnomante && player.classKey !== 'tecnomante'){
    const wrap = document.createElement('div');
    wrap.id = 'tecnomante-unlock';
    wrap.style.marginTop = '0.8rem';
    wrap.innerHTML = `<button class="btn btn-primary" id="btn-ascend">🤖 Tornar-se Tecnomante (Classe Avançada)</button>`;
    banner.appendChild(wrap);
    $('#btn-ascend').addEventListener('click', () => {
      player.classKey = 'tecnomante';
      player.atk += 4; player.int += 4; player.maxEnergy += 10; player.energy = player.maxEnergy;
      toast('Você ascende a Tecnomante! Energia da Nexus flui através de você.');
      saveGame(true); updateHud(); renderTecnomanteUnlock();
    });
  }
}

function checkLevelUnlocks(){
  if(player.level >= 20) player.unlockedTecnomante = true;
}

/* ----------------------------------------------------------
   PORTAL / SECTOR SELECT
---------------------------------------------------------- */
function goToPortal(){
  showScreen('screen-portal');
  renderSectorList();
}
function allSectorsCleared(){
  return SECTORS.every(s => player.sectorsCleared.includes(s.id));
}
function renderSectorList(){
  const wrap = $('#sector-list');
  wrap.innerHTML = '';
  SECTORS.forEach(s => {
    const locked = player.level < s.unlockLevel;
    const cleared = player.sectorsCleared.includes(s.id);
    const card = document.createElement('div');
    card.className = 'sector-card' + (locked ? ' locked' : '') + (cleared ? ' cleared' : '');
    card.innerHTML = `
      <div class="sector-info">
        <span class="sector-tag">${locked ? `Bloqueado · Nível ${s.unlockLevel}` : (cleared ? 'Setor estabilizado' : `Chefe: ${s.boss.name}`)}</span>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
      </div>
      <button class="btn ${locked?'btn-ghost':'btn-primary'}" ${locked?'disabled':''} data-enter="${s.id}">${cleared ? 'Reexplorar' : 'Explorar'}</button>
    `;
    wrap.appendChild(card);
  });

  // Final sector card
  const finalLocked = player.level < FINAL_SECTOR.unlockLevel || !allSectorsCleared();
  const finalCard = document.createElement('div');
  finalCard.className = 'sector-card' + (finalLocked ? ' locked' : '') + (player.finalDefeated ? ' cleared' : '');
  finalCard.style.borderColor = 'var(--magenta)';
  finalCard.innerHTML = `
    <div class="sector-info">
      <span class="sector-tag" style="color:var(--magenta)">${finalLocked ? `Bloqueado · reúna todos os Ecos principais e alcance o nível ${FINAL_SECTOR.unlockLevel}` : (player.finalDefeated ? 'Oblivion contida' : 'A Batalha Final')}</span>
      <h3>${FINAL_SECTOR.name}</h3>
      <p>${FINAL_SECTOR.desc}</p>
    </div>
    <button class="btn ${finalLocked?'btn-ghost':'btn-primary'}" ${finalLocked?'disabled':''} id="btn-enter-final">Enfrentar Oblivion</button>
  `;
  wrap.appendChild(finalCard);

  $all('[data-enter]').forEach(b => b.addEventListener('click', () => enterSector(b.dataset.enter)));
  const finalBtn = $('#btn-enter-final');
  if(finalBtn) finalBtn.addEventListener('click', enterFinalBattle);
}

/* ----------------------------------------------------------
   EXPLORATION
---------------------------------------------------------- */
const GRID_SIZE = 5;

function enterSector(sectorId){
  const sector = SECTORS.find(s => s.id === sectorId);
  if(!sector) return;
  if(player.hp <= 0) player.hp = Math.ceil(player.maxHp*0.3);

  const tiles = [];
  const totalTiles = GRID_SIZE*GRID_SIZE;
  const types = [];
  for(let i=0;i<sector.echoesNeeded;i++) types.push('echo');
  const enemyCount = 5 + sector.enemyTier;
  for(let i=0;i<enemyCount;i++) types.push('enemy');
  const resourceCount = 5;
  for(let i=0;i<resourceCount;i++) types.push('resource');
  const secretCount = 2;
  for(let i=0;i<secretCount;i++) types.push('secret');
  while(types.length < totalTiles-1) types.push('empty');
  // shuffle
  for(let i=types.length-1;i>0;i--){ const j = rand(0,i); [types[i],types[j]] = [types[j],types[i]]; }

  const startIndex = rand(0, totalTiles-1);
  types.splice(startIndex, 0, 'start');
  types.length = totalTiles;

  for(let i=0;i<totalTiles;i++){
    tiles.push({ type: types[i] || 'empty', revealed: false, resolved: false });
  }
  const startIdx = tiles.findIndex(t => t.type === 'start');
  tiles[startIdx].type = 'empty';
  tiles[startIdx].revealed = true;
  tiles[startIdx].resolved = true;

  explore = {
    sectorId, tiles,
    pos: { x: startIdx % GRID_SIZE, y: Math.floor(startIdx / GRID_SIZE) },
    echoesFound: 0, gateOpen: false, logEntries: []
  };

  showScreen('screen-explore');
  $('#explore-sector-name').textContent = sector.name;
  exploreLog(`Você entra em ${sector.name}. ${sector.desc}`, 'sys');
  renderExploreGrid();
  updateHud();
}

function exploreLog(msg, kind){
  const log = $('#explore-log');
  const p = document.createElement('p');
  if(kind === 'good') p.className = 'log-good';
  if(kind === 'bad') p.className = 'log-bad';
  p.textContent = msg;
  log.prepend(p);
}

function tileIndex(x,y){ return y*GRID_SIZE + x; }

function renderExploreGrid(){
  const sector = SECTORS.find(s => s.id === explore.sectorId);
  const grid = $('#explore-grid');
  grid.innerHTML = '';
  for(let y=0;y<GRID_SIZE;y++){
    for(let x=0;x<GRID_SIZE;x++){
      const t = explore.tiles[tileIndex(x,y)];
      const div = document.createElement('div');
      div.className = 'tile';
      const isPlayer = explore.pos.x === x && explore.pos.y === y;
      if(isPlayer){
        div.classList.add('player');
        div.textContent = '🛡️';
      } else if(!t.revealed){
        div.classList.add('fog');
        div.textContent = '';
      } else if(t.resolved){
        div.textContent = '·';
      } else {
        if(t.type === 'echo'){ div.classList.add('revealed-echo'); div.textContent = '◈'; }
        else if(t.type === 'enemy'){ div.classList.add('revealed-enemy'); div.textContent = '⚠'; }
        else if(t.type === 'secret'){ div.classList.add('revealed-secret'); div.textContent = '?'; }
        else if(t.type === 'resource'){ div.textContent = '▣'; }
        else if(t.type === 'gate'){ div.classList.add('boss-gate'); div.textContent = '☣'; }
        else { div.textContent = '·'; }
      }
      grid.appendChild(div);
    }
  }
  $('#explore-progress').textContent = `Ecos: ${explore.echoesFound}/${sector.echoesNeeded}${explore.gateOpen ? ' · Portal do chefe ABERTO' : ''}`;
}

function revealAround(x,y){
  const radius = 1;
  for(let dy=-radius; dy<=radius; dy++){
    for(let dx=-radius; dx<=radius; dx++){
      const nx=x+dx, ny=y+dy;
      if(nx<0||ny<0||nx>=GRID_SIZE||ny>=GRID_SIZE) continue;
      explore.tiles[tileIndex(nx,ny)].revealed = true;
    }
  }
}

function moveExplore(dir){
  if(!explore || combat) return;
  let {x,y} = explore.pos;
  if(dir==='up') y--; if(dir==='down') y++;
  if(dir==='left') x--; if(dir==='right') x++;
  if(x<0||y<0||x>=GRID_SIZE||y>=GRID_SIZE) return;
  explore.pos = {x,y};
  revealAround(x,y);
  renderExploreGrid();
  resolveTile();
}

function resolveTile(){
  const sector = SECTORS.find(s => s.id === explore.sectorId);
  const t = explore.tiles[tileIndex(explore.pos.x, explore.pos.y)];
  if(t.resolved) return;
  t.resolved = true;

  const analystBonus = player.classKey === 'analista' ? 0.15 : 0;

  switch(t.type){
    case 'echo': {
      explore.echoesFound++;
      player.echoesTotal++;
      exploreLog(`Eco de dados recuperado! (${explore.echoesFound}/${sector.echoesNeeded})`, 'good');
      toast('◈ Eco recuperado!');
      if(explore.echoesFound >= sector.echoesNeeded && !explore.gateOpen){
        explore.gateOpen = true;
        let gateIdx = explore.tiles.findIndex(tt => tt.type === 'empty' && !tt.resolved);
        if(gateIdx === -1) gateIdx = explore.tiles.findIndex(tt => tt.type !== 'echo' && tt.type !== 'gate' && !tt.resolved);
        if(gateIdx === -1){
          // last resort: any non-player tile becomes the gate
          gateIdx = explore.tiles.findIndex((tt, idx) => idx !== tileIndex(explore.pos.x, explore.pos.y));
        }
        if(gateIdx !== -1){
          explore.tiles[gateIdx].type = 'gate';
          explore.tiles[gateIdx].resolved = false;
          explore.tiles[gateIdx].revealed = true;
        }
        exploreLog('O portal do chefe se abriu em algum lugar do setor!', 'good');
      }
      break;
    }
    case 'resource': {
      const amt = rand(1,3);
      player.resources += amt;
      exploreLog(`Componentes Nexus coletados: +${amt}.`, 'good');
      break;
    }
    case 'secret': {
      if(Math.random() < 0.5 + analystBonus){
        const itemId = pick(['reparo_avancado','bateria_avancada','nano_escudo']);
        addItem(itemId, 1);
        exploreLog(`Área secreta! Você encontrou: ${ITEMS[itemId].name}.`, 'good');
      } else {
        const credits = rand(20,45);
        player.credits += credits;
        exploreLog(`Área secreta! Você encontrou ${credits} créditos.`, 'good');
      }
      break;
    }
    case 'enemy': {
      exploreLog('Um inimigo bloqueia o caminho!', 'bad');
      const pool = ENEMY_NAMES_BY_TIER[sector.enemyTier];
      const base = pick(pool);
      const tier = sector.enemyTier;
      startCombat({
        name: base.name, icon: base.icon, isBoss:false,
        maxHp: 40 + tier*22, hp: 40 + tier*22,
        atk: 8 + tier*4, def: 3 + tier*2,
        xp: 18 + tier*10, credits: 10 + tier*8
      }, sector.id);
      break;
    }
    case 'gate': {
      exploreLog(`${sector.boss.name} desperta...`, 'bad');
      const b = sector.boss;
      startCombat({
        name: b.name, icon:'☣', isBoss:true,
        maxHp: b.hp, hp: b.hp, atk: b.atk, def: b.def,
        attacks: b.attacks, reward: b.reward, sectorId: sector.id
      }, sector.id);
      break;
    }
    default: break;
  }
  renderExploreGrid();
  updateHud();
}

function leaveSector(){
  explore = null;
  goToPortal();
}

/* ----------------------------------------------------------
   FINAL BATTLE ENTRY
---------------------------------------------------------- */
function enterFinalBattle(){
  showScreen('screen-explore');
  $('#explore-sector-name').textContent = FINAL_SECTOR.name;
  $('#explore-grid').innerHTML = '';
  $('#explore-progress').textContent = 'Confronto final';
  $('#dpad').style.visibility = 'hidden';
  exploreLog2Reset();
  exploreLog(FINAL_SECTOR.desc, 'sys');
  exploreLog('Oblivion: "Vocês trazem o caos de volta à minha rede. Eu vou apagar vocês também."', 'bad');
  setTimeout(() => startFinalPhase(0), 900);
}
function exploreLog2Reset(){ $('#explore-log').innerHTML = ''; }

function startFinalPhase(phaseIndex){
  const phase = FINAL_SECTOR.phases[phaseIndex];
  if(!phase){ finishFinalBattle(); return; }
  exploreLog(`Fase ${phaseIndex+1}: ${phase.name}`, 'sys');
  startCombat({
    name: phase.name, icon: phase.icon, isBoss:true, isFinal:true, finalPhaseIndex: phaseIndex,
    maxHp: phase.hp, hp: phase.hp, atk: phase.atk, def: phase.def, attacks: phase.attacks
  }, FINAL_SECTOR.id);
}

function finishFinalBattle(){
  player.finalDefeated = true;
  saveGame(true);
  $('#dpad').style.visibility = 'visible';
  showResult('VITÓRIA ABSOLUTA', `
    <p>O Núcleo da IA se fragmenta em uma última explosão de luz azul. A Nexus pulsa — viva.</p>
    <p>✅ A Nexus é restaurada.</p>
    <p>✅ O conhecimento da humanidade é salvo.</p>
    <p>✅ O servidor entra em modo pós-campanha: os setores podem ser reexplorados em dificuldade elevada por novas recompensas.</p>
  `, () => { goToPortal(); });
}

/* ----------------------------------------------------------
   COMBAT
---------------------------------------------------------- */
function startCombat(enemy, sectorId){
  combat = {
    enemy, sectorId,
    playerShield: 0,
    skillBuffNextDmg: 0,
    actionCounts: { attack:0, skill:0, defend:0, item:0 },
    adaptations: 0,
    enemyBuffs: [], // {label, pierce, defBonus, skillResist, drain}
    log: []
  };
  showScreen('screen-combat');
  const cls = CLASSES[player.classKey];
  $('#combat-player-icon').textContent = cls.icon;
  $('#combat-player-icon').style.color = player.armorColor;
  $('#combat-player-name').textContent = player.name;
  $('#enemy-icon').textContent = enemy.icon;
  $('#enemy-name').textContent = enemy.name;
  $('#combat-log').innerHTML = '';
  combatLog(`${enemy.isBoss ? 'CHEFE' : 'Inimigo'} encontrado: ${enemy.name}!`, 'system');
  updateCombatUI();
  setActionButtonsEnabled(true);
}

function combatLog(msg, kind){
  const log = $('#combat-log');
  const p = document.createElement('p');
  p.className = kind === 'player' ? 'log-player' : kind === 'enemy' ? 'log-enemy' : 'log-system';
  p.textContent = msg;
  log.prepend(p);
}

function updateCombatUI(){
  const e = combat.enemy;
  $('#enemy-hp-fill').style.width = `${Math.max(0,(e.hp/e.maxHp)*100)}%`;
  $('#enemy-hp-num').textContent = `${Math.max(0,e.hp)}/${e.maxHp}`;
  $('#combat-hp-fill').style.width = `${Math.max(0,(player.hp/player.maxHp)*100)}%`;
  $('#combat-hp-num').textContent = `${Math.max(0,player.hp)}/${player.maxHp}`;
  $('#combat-en-fill').style.width = `${Math.max(0,(player.energy/player.maxEnergy)*100)}%`;
  $('#combat-en-num').textContent = `${Math.max(0,player.energy)}/${player.maxEnergy}`;

  const buffWrap = $('#enemy-buffs');
  buffWrap.innerHTML = '';
  combat.enemyBuffs.forEach(b => {
    const chip = document.createElement('span');
    chip.className = 'buff-chip';
    chip.textContent = b.label;
    buffWrap.appendChild(chip);
  });

  const cls = CLASSES[player.classKey];
  $('#act-skill').disabled = player.energy < cls.skill.cost;
}

function setActionButtonsEnabled(enabled){
  $all('#combat-actions .action-btn').forEach(b => b.disabled = !enabled);
  if(enabled) updateCombatUI();
}

function effectiveAtk(){ return player.atk + (player.weaponLevel-1)*3; }
function effectiveDef(){ return player.def + (player.armorLevel-1)*2; }

function bossAdapt(){
  if(!combat.enemy.isBoss) return;
  if(combat.adaptations >= 2) return;
  const totalActions = Object.values(combat.actionCounts).reduce((a,b)=>a+b,0);
  if(totalActions === 0 || totalActions % 3 !== 0) return;

  const counts = combat.actionCounts;
  const top = Object.keys(counts).reduce((a,b) => counts[b] > counts[a] ? b : a);
  if(counts[top] < 3) return;

  let label = '';
  if(top === 'attack' && !combat.enemyBuffs.some(b=>b.kind==='attack')){
    combat.enemyBuffs.push({ kind:'attack', label:'Couraça Adaptativa (+def)', defBonus: 8 });
    combat.enemy.def += 8;
    label = 'percebe seus ataques diretos e reforça a blindagem';
  } else if(top === 'skill' && !combat.enemyBuffs.some(b=>b.kind==='skill')){
    combat.enemyBuffs.push({ kind:'skill', label:'Dissipador de Energia (-dano habilidade)', skillResist: 0.3 });
    label = 'aprende a dissipar suas habilidades digitais';
  } else if(top === 'defend' && !combat.enemyBuffs.some(b=>b.kind==='defend')){
    combat.enemyBuffs.push({ kind:'defend', label:'Perfurador (ignora defesa)', pierce: true });
    label = 'desenvolve um ataque perfurante contra sua postura defensiva';
  } else if(top === 'item' && !combat.enemyBuffs.some(b=>b.kind==='item')){
    combat.enemyBuffs.push({ kind:'item', label:'Dreno de Dados (autocura)', drain: true });
    label = 'aprende a drenar dados para se autocurar';
  } else {
    return;
  }
  combat.adaptations++;
  combatLog(`${combat.enemy.name} se adapta: ${label}!`, 'system');
}

function playerAttack(){
  const dmg = Math.max(2, Math.round(effectiveAtk()*rand(85,115)/100) - Math.round(combat.enemy.def*0.5));
  combat.enemy.hp -= dmg;
  combat.actionCounts.attack++;
  combatLog(`Você ataca e causa ${dmg} de dano.`, 'player');
  afterPlayerAction();
}

function playerSkill(){
  const cls = CLASSES[player.classKey];
  if(player.energy < cls.skill.cost){ toast('Energia insuficiente.'); return; }
  player.energy -= cls.skill.cost;
  combat.actionCounts.skill++;

  let skillResist = combat.enemyBuffs.find(b=>b.kind==='skill')?.skillResist || 0;

  if(player.classKey === 'hacker'){
    let dmg = Math.round((effectiveAtk()*1.6) * (1-skillResist));
    combat.enemy.hp -= dmg;
    combat.enemy.def = Math.max(0, combat.enemy.def - 4);
    combatLog(`Quebra de Firewall! ${dmg} de dano e a defesa inimiga cai.`, 'player');
  } else if(player.classKey === 'analista'){
    combat.skillBuffNextDmg = 0.35;
    let dmg = Math.round((effectiveAtk()*0.6) * (1-skillResist));
    combat.enemy.hp -= dmg;
    combatLog('Varredura Neural revela uma fraqueza! Seu próximo ataque causa mais dano.', 'player');
  } else if(player.classKey === 'engenheiro'){
    let dmg = Math.round((effectiveAtk()*1.8) * (1-skillResist));
    combat.enemy.hp -= dmg;
    combatLog(`Drone de Ataque dispara! ${dmg} de dano.`, 'player');
  } else if(player.classKey === 'defensor'){
    combat.playerShield = 0.6;
    let dmg = Math.round((effectiveAtk()*0.5) * (1-skillResist));
    combat.enemy.hp -= dmg;
    combatLog('Escudo Aegis ativado! Dano recebido reduzido na próxima rodada.', 'player');
  } else if(player.classKey === 'tecnomante'){
    let dmg = Math.round((effectiveAtk()*1.7) * (1-skillResist));
    combat.enemy.hp -= dmg;
    const heal = Math.round(player.maxHp*0.15);
    player.hp = Math.min(player.maxHp, player.hp+heal);
    combatLog(`Sobrecarga Nexus! ${dmg} de dano e você recupera ${heal} de vida.`, 'player');
  }
  afterPlayerAction();
}

function playerDefend(){
  combat.playerShield = Math.max(combat.playerShield, 0.5);
  combat.actionCounts.defend++;
  combatLog('Você assume postura defensiva.', 'player');
  afterPlayerAction();
}

function playerUseItem(){
  openModal('modal-inventory');
  renderInventoryModal(true);
}

function consumeItemInCombat(itemId){
  const item = ITEMS[itemId];
  if(item.type === 'heal'){ player.hp = Math.min(player.maxHp, player.hp+item.value); combatLog(`Você usa ${item.name} e recupera ${item.value} de vida.`, 'player'); }
  else if(item.type === 'energy'){ player.energy = Math.min(player.maxEnergy, player.energy+item.value); combatLog(`Você usa ${item.name} e recupera ${item.value} de energia.`, 'player'); }
  else if(item.type === 'shield'){ combat.playerShield = Math.max(combat.playerShield, item.value); combatLog(`Você ativa ${item.name}.`, 'player'); }
  removeItem(itemId, 1);
  combat.actionCounts.item++;
  closeModal('modal-inventory');
  afterPlayerAction();
}

function afterPlayerAction(){
  updateCombatUI();
  if(combat.enemy.hp <= 0){ winCombat(); return; }
  bossAdapt();
  updateCombatUI();
  setActionButtonsEnabled(false);
  setTimeout(enemyTurn, 700);
}

function enemyTurn(){
  const e = combat.enemy;
  const atkName = e.attacks ? pick(e.attacks) : 'Ataque';
  let dmg = Math.max(2, Math.round(e.atk*rand(85,120)/100) - Math.round(effectiveDef()*0.5));

  const pierce = combat.enemyBuffs.some(b=>b.kind==='defend' && b.pierce);

  if(!pierce && combat.playerShield > 0){
    const reduced = Math.round(dmg*combat.playerShield);
    dmg -= reduced;
  }
  const drain = combat.enemyBuffs.some(b=>b.kind==='item' && b.drain);
  if(drain){
    const healAmt = Math.round(e.maxHp*0.04);
    e.hp = Math.min(e.maxHp, e.hp+healAmt);
  }

  player.hp -= dmg;
  combatLog(`${e.name} usa ${atkName} e causa ${dmg} de dano${pierce ? ' (ignora defesa!)' : ''}.`, 'enemy');
  combat.playerShield = 0;

  updateCombatUI();
  if(player.hp <= 0){ loseCombat(); return; }
  setActionButtonsEnabled(true);
}

function winCombat(){
  const e = combat.enemy;
  combatLog(`${e.name} foi derrotado!`, 'system');
  setActionButtonsEnabled(false);

  if(e.isFinal){
    saveGame(true);
    setTimeout(() => {
      const next = (e.finalPhaseIndex ?? 0) + 1;
      showScreen('screen-explore');
      startFinalPhase(next);
    }, 1100);
    return;
  }

  let xp, credits;
  if(e.isBoss){
    xp = e.reward.xp; credits = e.reward.credits;
    player.resources += e.reward.resources;
    if(!player.sectorsCleared.includes(e.sectorId)) player.sectorsCleared.push(e.sectorId);
  } else {
    xp = e.xp; credits = e.credits;
  }
  player.xp += xp;
  player.credits += credits;

  let leveledUp = false;
  while(player.xp >= player.xpNext){
    player.xp -= player.xpNext;
    player.level++;
    player.xpNext = xpNeeded(player.level);
    player.maxHp += 10; player.maxEnergy += 4;
    player.atk += 2; player.def += 2; player.spd += 1; player.int += 1;
    player.attributePoints += 3;
    player.hp = player.maxHp; player.energy = player.maxEnergy;
    leveledUp = true;
  }
  checkLevelUnlocks();
  saveGame(true);

  let body = `<p>Recompensas: +${xp} XP, +${credits} créditos${e.isBoss ? `, +${e.reward.resources} componentes Nexus` : ''}.</p>`;
  if(leveledUp) body += `<p class="log-good" style="color:var(--gold)">Você subiu para o nível ${player.level}! Pontos de atributo disponíveis no Inventário.</p>`;
  if(e.isBoss) body += `<p>O setor foi estabilizado. Novos caminhos podem se abrir na Nexus.</p>`;

  showResult(e.isBoss ? `${e.name} DERROTADO` : 'Inimigo derrotado', body, () => {
    combat = null;
    if(explore){ showScreen('screen-explore'); renderExploreGrid(); updateHud(); }
    else { goToBase(); }
  });
}

function loseCombat(){
  combatLog('Sua conexão foi interrompida...', 'system');
  setActionButtonsEnabled(false);
  const energyLoss = Math.round(player.credits*0.15);
  player.credits = Math.max(0, player.credits-energyLoss);
  player.hp = Math.ceil(player.maxHp*0.4);
  saveGame(true);
  setTimeout(() => {
    showResult('Conexão Perdida', `
      <p>Você foi derrotado e perdeu ${energyLoss} créditos no processo de recuperação de emergência.</p>
      <p>Sua equipe te resgata e te retorna à Base Nexus para reparos.</p>
    `, () => { combat = null; explore = null; goToBase(); });
  }, 900);
}

function showResult(title, bodyHtml, onContinue){
  $('#result-title').textContent = title;
  $('#result-body').innerHTML = bodyHtml;
  openModal('modal-result');
  const btn = $('#result-continue');
  const handler = () => { closeModal('modal-result'); btn.removeEventListener('click', handler); onContinue && onContinue(); };
  btn.replaceWith(btn.cloneNode(true));
  $('#result-continue').addEventListener('click', handler);
}

/* ----------------------------------------------------------
   INVENTORY
---------------------------------------------------------- */
function addItem(id, qty){
  const existing = player.inventory.find(i => i.id === id);
  if(existing) existing.qty += qty;
  else player.inventory.push({ id, qty });
}
function removeItem(id, qty){
  const existing = player.inventory.find(i => i.id === id);
  if(!existing) return;
  existing.qty -= qty;
  if(existing.qty <= 0) player.inventory = player.inventory.filter(i => i.id !== id);
}

function renderInventoryModal(combatMode){
  const grid = $('#inv-grid');
  grid.innerHTML = '';
  if(player.inventory.length === 0){
    grid.innerHTML = '<p style="color:var(--grey)">Inventário vazio. Visite o Mercado de Dados na Base Nexus.</p>';
  }
  player.inventory.forEach(entry => {
    const item = ITEMS[entry.id];
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <strong>${item.icon} ${item.name} ${entry.qty > 1 ? `×${entry.qty}` : ''}</strong>
      <p>${item.desc}</p>
      ${combatMode && item.type !== 'trinket' ? `<button class="btn" data-use="${item.id}">Usar</button>` : ''}
    `;
    grid.appendChild(card);
  });
  $all('[data-use]').forEach(b => b.addEventListener('click', () => consumeItemInCombat(b.dataset.use)));

  const attrPanel = $('#attr-panel');
  if(combatMode){ attrPanel.innerHTML = ''; return; }
  attrPanel.innerHTML = `<h3>Atributos · ${player.attributePoints} ponto(s) disponível(is)</h3>`;
  const attrs = [ ['atk','Força Digital'], ['def','Defesa Digital'], ['spd','Velocidade'], ['int','Inteligência'] ];
  attrs.forEach(([key,label]) => {
    const row = document.createElement('div');
    row.className = 'attr-row';
    row.innerHTML = `<span>${label}: <strong>${player[key]}</strong></span>`;
    const btn = document.createElement('button');
    btn.textContent = '+';
    btn.disabled = player.attributePoints <= 0;
    btn.addEventListener('click', () => {
      player[key] += key === 'def' ? 2 : 1;
      player.attributePoints--;
      saveGame(true);
      updateHud();
      renderInventoryModal(false);
    });
    row.appendChild(btn);
    attrPanel.appendChild(row);
  });
  attrPanel.innerHTML += `<p style="color:var(--grey); font-size:0.7rem; margin-top:0.6rem;">Energia Nexus máxima e vida máxima aumentam automaticamente a cada nível.</p>`;
}

/* ----------------------------------------------------------
   WORKSHOP
---------------------------------------------------------- */
function renderWorkshop(){
  const body = $('#workshop-body');
  const discount = player.classKey === 'engenheiro' ? 0.8 : 1;
  const weaponCost = Math.round((40 + player.weaponLevel*35) * discount);
  const weaponRes = 4 + player.weaponLevel*2;
  const armorCost = Math.round((40 + player.armorLevel*35) * discount);
  const armorRes = 4 + player.armorLevel*2;

  body.innerHTML = `
    <p style="color:var(--grey); font-size:0.78rem;">Componentes Nexus: <strong style="color:var(--white)">${player.resources}</strong> · Créditos: <strong style="color:var(--white)">${player.credits}</strong>${player.classKey==='engenheiro' ? ' · <span style="color:var(--green-ok)">desconto de Engenheiro aplicado</span>' : ''}</p>
    <div class="shop-row">
      <div><strong>Arma — Nível ${player.weaponLevel}</strong><p>Melhora seu ataque base.</p></div>
      <button class="btn" id="upgrade-weapon">Melhorar (${weaponCost} créditos, ${weaponRes} comp.)</button>
    </div>
    <div class="shop-row">
      <div><strong>Equipamento — Nível ${player.armorLevel}</strong><p>Melhora sua defesa base.</p></div>
      <button class="btn" id="upgrade-armor">Melhorar (${armorCost} créditos, ${armorRes} comp.)</button>
    </div>
  `;
  $('#upgrade-weapon').addEventListener('click', () => {
    if(player.credits < weaponCost || player.resources < weaponRes){ toast('Recursos insuficientes.'); return; }
    player.credits -= weaponCost; player.resources -= weaponRes; player.weaponLevel++;
    toast('Arma aprimorada!'); saveGame(true); updateHud(); renderWorkshop();
  });
  $('#upgrade-armor').addEventListener('click', () => {
    if(player.credits < armorCost || player.resources < armorRes){ toast('Recursos insuficientes.'); return; }
    player.credits -= armorCost; player.resources -= armorRes; player.armorLevel++;
    toast('Equipamento aprimorado!'); saveGame(true); updateHud(); renderWorkshop();
  });
}

/* ----------------------------------------------------------
   MARKET
---------------------------------------------------------- */
function renderMarket(){
  const body = $('#market-body');
  body.innerHTML = `<p style="color:var(--grey); font-size:0.78rem; margin-bottom:0.8rem;">Créditos: <strong style="color:var(--white)">${player.credits}</strong></p>`;
  Object.values(ITEMS).filter(i => !i.notSellable).forEach(item => {
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = `
      <div><strong>${item.icon} ${item.name}</strong><p>${item.desc}</p></div>
      <button class="btn" data-buy="${item.id}">Comprar (${item.price} ⛁)</button>
    `;
    body.appendChild(row);
  });
  $all('[data-buy]').forEach(b => b.addEventListener('click', () => {
    const item = ITEMS[b.dataset.buy];
    if(player.credits < item.price){ toast('Créditos insuficientes.'); return; }
    player.credits -= item.price;
    addItem(item.id, 1);
    toast(`${item.name} adquirido.`);
    saveGame(true); updateHud(); renderMarket();
  }));
}

/* ----------------------------------------------------------
   MISSIONS
---------------------------------------------------------- */
function checkMissionCompletion(){
  // auto-detect newly completed (not yet claimed) missions, just for badge purposes; claiming happens in modal
}
function renderMissions(){
  const body = $('#missions-body');
  body.innerHTML = '';
  MISSIONS.forEach(m => {
    const done = m.check(player);
    const claimed = claimedMissions.has(m.id);
    const card = document.createElement('div');
    card.className = 'mission-card' + (done ? ' done' : '');
    card.innerHTML = `
      <div><strong>${m.name}</strong><p>${m.desc}</p>
      <p style="color:var(--gold)">Recompensa: +${m.reward.xp} XP, +${m.reward.credits} créditos${m.reward.item ? `, ${ITEMS[m.reward.item].name}` : ''}</p></div>
      ${claimed ? '<span style="color:var(--green-ok); font-size:0.75rem;">Concluída</span>' : (done ? `<button class="btn btn-primary" data-claim="${m.id}">Resgatar</button>` : '<span style="color:var(--grey); font-size:0.75rem;">Em andamento</span>')}
    `;
    body.appendChild(card);
  });
  $all('[data-claim]').forEach(b => b.addEventListener('click', () => {
    const m = MISSIONS.find(mm => mm.id === b.dataset.claim);
    player.xp += m.reward.xp;
    player.credits += m.reward.credits;
    if(m.reward.item) addItem(m.reward.item, 1);
    claimedMissions.add(m.id);
    let leveledUp = false;
    while(player.xp >= player.xpNext){
      player.xp -= player.xpNext; player.level++; player.xpNext = xpNeeded(player.level);
      player.maxHp += 10; player.maxEnergy += 4; player.atk += 2; player.def += 2; player.spd += 1; player.int += 1;
      player.attributePoints += 3; player.hp = player.maxHp; player.energy = player.maxEnergy;
      leveledUp = true;
    }
    checkLevelUnlocks();
    toast(`Missão concluída: ${m.name}${leveledUp ? ' — Nível aumentado!' : ''}`);
    saveGame(true); updateHud(); renderMissions(); goToBase();
  }));
}

/* ----------------------------------------------------------
   GUILD
---------------------------------------------------------- */
function renderGuild(){
  const body = $('#guild-body');
  if(player.level < 10){
    body.innerHTML = `<p>O Salão das Guildas se abre a Guardiões de nível 10 ou superior. Continue recuperando Ecos para desbloqueá-lo.</p>`;
    return;
  }
  if(!player.guildJoined){
    body.innerHTML = `
      <p>Guildas reúnem Guardiões para guerras, missões em grupo e — após o nível 25 — Raids contra chefes lendários.</p>
      <div class="guild-card">
        <div><strong>Guardiões Unidos</strong><p>Guilda recomendada para novos membros. Bônus: +5% de créditos em todas as recompensas.</p></div>
        <button class="btn btn-primary" id="join-guild">Entrar</button>
      </div>
    `;
    const joinBtn = $('#join-guild');
    if(joinBtn) joinBtn.addEventListener('click', () => {
      player.guildJoined = true; saveGame(true); toast('Você entrou em Guardiões Unidos!'); renderGuild();
    });
  } else {
    body.innerHTML = `
      <p>Você é membro de <strong style="color:var(--cyan)">Guardiões Unidos</strong>. Bônus de +5% créditos ativo.</p>
      ${player.level >= 25 ? `<p style="color:var(--gold)">Raids liberadas: reexplore o Núcleo Nexus em modo pós-campanha para enfrentar Oblivion novamente em dificuldade elevada.</p>` : `<p style="color:var(--grey)">Raids contra chefes lendários se abrem no nível 25.</p>`}
    `;
  }
}

/* ----------------------------------------------------------
   MAP
---------------------------------------------------------- */
function renderMap(){
  const body = $('#map-body');
  body.innerHTML = '';
  [...SECTORS, FINAL_SECTOR].forEach(s => {
    const cleared = s.id === 'nucleo-nexus' ? player.finalDefeated : player.sectorsCleared.includes(s.id);
    const locked = s.id === 'nucleo-nexus' ? (player.level < s.unlockLevel || !allSectorsCleared()) : player.level < s.unlockLevel;
    const row = document.createElement('div');
    row.className = 'guild-card';
    row.innerHTML = `<div><strong>${s.name}</strong><p>${cleared ? 'Estabilizado' : locked ? 'Bloqueado' : 'Disponível'}</p></div>`;
    body.appendChild(row);
  });
}

/* ----------------------------------------------------------
   EVENT WIRING
---------------------------------------------------------- */
function init(){
  renderClassList();
  renderClassDetail();
  renderSwatches();

  if(hasSave()){ $('#btn-continue').hidden = false; }

  $('#btn-new-game').addEventListener('click', () => {
    showScreen('screen-create');
  });
  $('#btn-continue').addEventListener('click', () => {
    if(loadGame()) goToBase();
  });
  $('#btn-how-to-play').addEventListener('click', () => openModal('modal-howto'));

  $('#create-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#input-name').value.trim();
    if(!name){ toast('Escolha um codinome.'); return; }
    createPlayer(name);
  });

  $all('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
  $all('.modal-backdrop').forEach(m => m.addEventListener('click', (e) => { if(e.target === m) m.hidden = true; }));

  // base stations
  $all('.station').forEach(st => st.addEventListener('click', () => {
    const station = st.dataset.station;
    if(station === 'missions'){ renderMissions(); openModal('modal-missions'); }
    if(station === 'workshop'){ renderWorkshop(); openModal('modal-workshop'); }
    if(station === 'market'){ renderMarket(); openModal('modal-market'); }
    if(station === 'guild'){ renderGuild(); openModal('modal-guild'); }
    if(station === 'portal'){ goToPortal(); }
  }));

  $all('[data-back="screen-base"]').forEach(b => b.addEventListener('click', goToBase));
  $('#btn-leave-sector').addEventListener('click', leaveSector);

  // HUD buttons
  $('#btn-open-inventory').addEventListener('click', () => { renderInventoryModal(false); openModal('modal-inventory'); });
  $('#btn-open-log').addEventListener('click', () => { renderMissions(); openModal('modal-missions'); });
  $('#btn-open-map').addEventListener('click', () => { renderMap(); openModal('modal-map'); });
  $('#btn-save').addEventListener('click', () => saveGame(false));

  // exploration dpad
  $all('#dpad button').forEach(b => b.addEventListener('click', () => {
    const dir = b.dataset.dir;
    if(dir === 'interact') return;
    moveExplore(dir);
  }));

  // combat actions
  $('#act-attack').addEventListener('click', playerAttack);
  $('#act-skill').addEventListener('click', playerSkill);
  $('#act-defend').addEventListener('click', playerDefend);
  $('#act-item').addEventListener('click', playerUseItem);

  // keyboard controls
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if(document.querySelector('.screen.active')?.id === 'screen-explore'){
      if(key === 'w' || key === 'arrowup') moveExplore('up');
      if(key === 's' || key === 'arrowdown') moveExplore('down');
      if(key === 'a' || key === 'arrowleft') moveExplore('left');
      if(key === 'd' || key === 'arrowright') moveExplore('right');
    }
    if(key === 'i' && player){ renderInventoryModal(false); openModal('modal-inventory'); }
    if(key === 'm' && player){ renderMap(); openModal('modal-map'); }
    if(key === 'tab' && player){ e.preventDefault(); renderMissions(); openModal('modal-missions'); }
    if(key === 'escape'){ $all('.modal-backdrop').forEach(m => m.hidden = true); }
  });

  window.addEventListener('beforeunload', () => { if(player) saveGame(true); });
}

document.addEventListener('DOMContentLoaded', init);
