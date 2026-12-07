const app=document.querySelector('#app');
const $=s=>document.querySelector(s);
const asset=n=>`assets/a${n}.webp`;
const adventurerName=()=>window.CountSagaSync?.identityName || (state.name==='Adventurer'?t('Adventurer'):state.name);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let page='home',area=0,battle=null,interval=null,locked=false,paused=false,token=0,modalOpen=false,toastTimer,lastTick=0;
const icons={home:'⌂',city:'♜',adventure:'✥',events:'✦',outskirts:'♧'};
const navnames={home:'Home',city:'City',adventure:'Adventure',events:'Festival',outskirts:'Outskirts'};

const glyphs={home:'<path d="M3 12 12 4l9 8M6 10v11h12V10M10 21v-7h4v7"/>',city:'<path d="M4 21V9h4V4h3v5h2V4h3v5h4v12M4 13h16M10 21v-5h4v5"/>',adventure:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4zM12 1v2m0 18v2M1 12h2m18 0h2"/>',events:'<path d="M3 10h18v11H3zM2 7h20v3H2zM12 7v14M12 7C6 8 4 3 8 3c3 0 4 4 4 4s1-4 4-4c4 0 2 5-4 4"/>',outskirts:'<path d="m4 15 5-9 5 9H4zm7 3 5-11 6 11H11zM9 15v6m7-3v3"/>',campaign:'<path d="M5 21V7a7 7 0 0 1 14 0v14M8 21V8a4 4 0 0 1 8 0v13M3 21h18M12 10v5m-2-2h4"/>',daily:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM8 11l2 2 4-4m-6 7h8"/>',shop:'<path d="M3 9 5 4h14l2 5-2 3-3-2-4 2-4-2-3 2zM5 12v9h14v-9M9 21v-6h6v6"/>',inventory:'<rect x="5" y="7" width="14" height="15" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M5 12h14M9 17h6"/>',journal:'<path d="M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3zM12 6v16M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',egg:'<path d="M12 3C7 3 4 12 4 16a8 8 0 0 0 16 0C20 12 17 3 12 3zM5 14l4-2 3 3 3-3 4 2"/>',treasure:'<path d="M3 9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v11H3zM3 10h18M10 10v5h4v-5"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',gold:'<circle cx="12" cy="12" r="9"/><path d="M12 6v12m3-9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9"/>',gem:'<path d="m3 8 4-4h10l4 4-9 13zM3 8h18M7 4l5 17 5-17"/>'};
function glyph(n){return `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[n]||glyphs.events}</svg>`}
function img(n,cls=''){return n===-1?`<span class="slime ${cls}"></span>`:`<img draggable="false" class="${cls}" src="${asset(n)}" alt="">`}
function stars(v=0){return `${'★'.repeat(v)}${'☆'.repeat(3-v)}`}
function level(){return 1+Math.floor(state.xp/100)}
function stageProgress(){return `${Object.keys(state.cleared).length}/25`}
function currentArea(){return AREAS[Math.floor((Math.max(1,state.unlocked)-1)/5)]}

function nav(active){
  return `<nav class="nav">${Object.keys(icons).map(n=>`<button class="${n===active?'active':''}" data-go="${n}"><span>${glyph(n)}</span>${t(navnames[n])}</button>`).join('')}</nav>`;
}
function hud(){
  return `<header class="hud">
    <button class="identity" data-go="profile">${img(state.hero*2,'avatar')}<span><span class="tiny">LV ${level()}</span><strong>${esc(adventurerName())}</strong></span></button>
    <div class="wallet">
      <span class="chip coin">● ${state.gold.toLocaleString()}</span>
      <span class="chip gem">◆ ${state.diamonds}</span>
      <button class="round" data-go="inventory" title="${t("Backpack")}" aria-label="${t("Backpack")}">${glyph('inventory')}</button>
      <button class="round" data-go="settings" title="${t("Settings")}" aria-label="${t("Settings")}">${glyph('settings')}</button>
    </div>
  </header>`;
}
function shell(body,active='home',extra=''){app.innerHTML=`<section class="screen ${extra}">${hud()}${body}${nav(active)}</section>`}
function back(target='home'){return `<button class="back" data-go="${target}">← ${t("Back")}</button>`}

const hubs={
  home:{
    bg:'home',
    title:'Skyport',tag:'THE WINDWARD GATE',desc:'Quick math, fast battles, tiny sessions. Jump in, answer fast, and keep your streak alive.',
    stats:()=>[
      ['Current Path','Arithmetic Campaign'],
      ['Next Stage',`${t("Stage {n}", {n:state.unlocked})}`],
      ['Best Combo',`×${state.best}`]
    ],
    primary:[['Continue Adventure',`${t("Stage {n}", {n:state.unlocked})} · ${currentArea().skill}`,'continue'],['Open Campaign Map','See all 25 stages','campaign']],
    cards:[
      ['✥','Campaign','25 stages · scroll map','campaign','big'],
      ['▤','Daily Quest',state.daily.claimed?'Claimed today':`${Math.min(state.daily.hits,5)}/5 hits • ${Math.min(state.daily.wins,1)}/1 stage`,'daily',''],
      ['✦','Events','Treasure, egg, and rewards','events',''],
      ['⚗','Shop','Buy potions and support items','shop',''],
      ['▣','Inventory',`${Object.values(state.items).reduce((a,b)=>a+b,0)} total items`,'inventory',''],
      ['◈','Journal','Track accuracy and mistakes','journal','wide']
    ]
  },
  city:{
    bg:'city',
    title:'Market District',tag:'CITY OF PREPARATION',desc:'Stock up, check your resources, and tune your loadout before the next run.',
    stats:()=>[['Gold',state.gold.toLocaleString()],['Potions',state.items.potion||0],['Streak',`${state.streak} days`]],
    primary:[['Visit Merchant','Potions, charms, and boosts','shop'],['Open Backpack','See what you already own','inventory']],
    cards:[
      ['⚗','Merchant','Spend gold on useful items','shop','big'],
      ['▣','Backpack','Items and quantities','inventory',''],
      ['◈','Journal','Check your learning stats','journal',''],
      ['⌂','Return Home','Back to Skyport','home',''],
      ['✦','Festival','Limited reward routes','events','wide']
    ]
  },
  events:{
    bg:'events',
    title:'Festival Grounds',tag:'LIMITED REWARDS',desc:'Short extra goals for players who want little surprises and extra progression.',
    stats:()=>[['Egg Energy',`${state.egg}/20`],['Treasure',`${state.treasure}/15`],['Diamonds',state.diamonds]],
    primary:[['Daily Quest','Claim chest after all tasks','daily'],['Treasure Expedition','Push correct answers to 15','treasure']],
    cards:[
      ['▤','Daily Quest',state.daily.claimed?'Chest already opened':'Finish 3 small goals','daily','big'],
      ['◉','Mystery Egg',state.hatched?t("Companion hatched!"):`${state.egg}/20 energy`,'egg',''],
      ['✦','Treasure',state.treasureClaimed?'Treasure already claimed':`${state.treasure}/15 progress`,'treasure',''],
      ['⌂','Return Home','Back to Skyport','home','wide']
    ]
  },
  outskirts:{
    bg:'outskirts',
    title:'Quiet Hills',tag:'REST AND REFLECT',desc:'Choose your hero, read your journal, and review your progress without the pressure.',
    stats:()=>[['Accuracy',`${state.history.length?Math.round(state.history.filter(x=>x.good).length/state.history.length*100):0}%`],['Questions',state.history.length],['Best Combo',`×${state.best}`]],
    primary:[['Choose Adventurer','Hero or heroine profile','profile'],['Open Journal','See mastery and mistakes','journal']],
    cards:[
      ['⌂','Profile','Name and hero selection','profile','big'],
      ['◈','Learning Journal','Stats and mistakes','journal',''],
      ['✥','Game Modes','Campaign and challenge modes','adventure',''],
      ['⌂','Skyport','Return to main hub','home','wide']
    ]
  }
};

function go(p){if(page==='battle') return; page=p; roll(); render()}

function hub(p){
 const h=hubs[p], spots={home:[['✥','Adventure Gate','campaign',64,39],['▤','Quest Board','daily',44,49],['✦','Airship Dock','events',86,24],['▣','Treasury','daily',86,55]],city:[['⚗','Merchant','shop',28,49],['▣','Backpack','inventory',63,56],['✧','Guild Hall','journal',79,31]],outskirts:[['⌂','Your House','profile',28,44],['❀','Companion Garden','egg',75,58],['▤','Library','journal',69,28]],events:[['◉','Mystery Egg','egg',30,49],['✦','Treasure Expedition','treasure',73,40],['▤','Daily Adventure','daily',82,67]]}[p];
 shell(`<div class="landscape ${p}"></div><div class="ambient"></div><div class="district-title"><span class="tiny">${t(h.tag)}</span><h1>${t(h.title)}</h1></div>${img(state.hero*2,'scenehero')}<div class="world-spots">${spots.map(([ic,n,to,x,y],i)=>`<button class="landmark lm${i}" style="--x:${x}%;--y:${y}%" data-go="${to}"><span class="landmark-icon">${glyph(to)}</span><strong>${t(n)}</strong></button>`).join('')}</div><div class="scene-switch"><button data-go="${['home','city','events','outskirts'][(['home','city','events','outskirts'].indexOf(p)+3)%4]}">‹</button><span>${t("EXPLORE DISTRICTS")}</span><button data-go="${['home','city','events','outskirts'][(['home','city','events','outskirts'].indexOf(p)+1)%4]}">›</button></div>${p==='home'?`<div class="journey"><span class="tiny">${t("CHAPTER I")} • ${currentArea().name}</span><button class="journey-button" data-stage="${state.unlocked}">${t("Continue")} <span>➜</span></button><small>${t("Stage {n}", {n:state.unlocked})} · ${t("{count} cleared", {count:stageProgress()})}</small></div>`:''}<button class="streak-flag" data-go="daily">♨ ${t("{n} day streak", {n:state.streak})}</button><div class="footer">© 2026 Timosha Learning. All Rights Reserved.</div>`,p,'world '+p+'-world')
}
function layout(title,sub,body,active='home',cls='',backTarget='home'){
  shell(`${back(backTarget)}<div class="page ${cls}"><h1>${t(title)}</h1><p class="sub">${t(sub)}</p>${body}</div>`,active)
}

function campaign(){
 page='campaign'; const ys=[70,51,66,47,61, 66,49,63,44,60, 67,49,65,46,60, 67,50,63,46,61, 67,50,64,44,58];
 const nodes=STAGES.map((s,i)=>`<button class="trail-node ${s.id>state.unlocked?'locked':''} ${s.id===state.unlocked?'current':''} ${s.step===4?'boss':''}" style="--x:${(i+.5)*4}%;--y:${ys[i]}%" data-stage="${s.id}" aria-label="${t("Stage {n}", {n:s.id})}: ${esc(s.name)}${s.id>state.unlocked?', '+t('locked'):''}" ${s.id>state.unlocked?'disabled':''}>${img(s.art,'trail-art')}<span class="trail-medal">${s.id>state.unlocked?'♙':s.id}</span><span class="trail-label">${t(s.name)}</span><span class="stars">${stars(state.cleared[s.id]||0)}</span></button>`).join('');
 const points=ys.map((y,i)=>`${(i+.5)*40},${y*5}`).join(' ');
 app.innerHTML=`<section class="screen campaign campaign-v3"><div class="mapbg"></div>${hud()}<div class="map-caption"><button data-go="home">‹</button><div><span class="tiny">${t("CHAPTER I")}</span><h1>${t("Arithmetic")}</h1></div><span class="chapter-count">${t("{count} cleared", {count:stageProgress()})}</span></div><div class="map-scroll" id="mapScroll"><div class="continuous-map">${AREAS.map((a,i)=>`<div class="region region${i}" id="zone-${i}"><div class="region-title"><span>${t("REGION {n}", {n:"0"+(i+1)})}</span><h2>${a.name}</h2><small>${t(a.skill)}</small></div></div>`).join('')}<svg class="trail-line" viewBox="0 0 1000 500" preserveAspectRatio="none"><polyline points="${points}" fill="none" stroke="#34483a" stroke-opacity=".55" stroke-width="4" vector-effect="non-scaling-stroke"/><polyline points="${points}" fill="none" stroke="#fff0ad" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${nodes}</div></div><div class="map-controls"><button data-pan="-1">‹</button><div class="region-jumps">${AREAS.map((a,i)=>`<button data-area="${i}" title="${a.name}">${['+','−','×','÷','✦'][i]}</button>`).join('')}</div><button data-pan="1">›</button><small>${t("DRAG TO EXPLORE")}</small></div>${nav('adventure')}</section>`;initMapScroller();
}
function adventure(){
 shell(`${back('home')}<div class="mode-world"><div class="mode-heading"><div class="tiny">${t("CHOOSE YOUR JOURNEY")}</div><h1>${t("Adventure Grounds")}</h1></div><div class="mode-gallery"><button class="mode-tile story" data-go="campaign"><div class="mode-copy"><span>${t("01 · STORY")}</span><h2>${t("Campaign")}</h2><p>${t("Five realms. 25 encounters.")}</p><strong>${t("Explore the map →")}</strong></div></button><button class="mode-tile gold-mode" data-mode="gold"><div class="mode-copy"><span>${t("02 · ENDLESS")}</span><h2>${t("Gold Rush")}</h2><p>${t("Personal best: {n}", {n:esc(String(state.records.gold))})}</p><strong>${t("Enter the mine →")}</strong></div></button><button class="mode-tile time-mode" data-mode="time"><div class="mode-copy"><span>${t("03 · 60 SECONDS")}</span><h2>${t("Time Rush")}</h2><p>${t("Personal best: {n}", {n:esc(String(state.records.time))})}</p><strong>${t("Start the trial →")}</strong></div></button></div></div>`,'adventure','mode-screen')
}
let selectedItem='potion';
function shop(inv=false){
 const i=ITEMS[selectedItem];
 shell(`<div class="landscape city"></div><div class="ambient"></div>${back('city')}<div class="shop-layout"><div class="shop-intro"><div class="tiny">${inv?t("YOUR EQUIPMENT"):t("SKYPORT MARKET")}</div><h1>${inv?t("Backpack"):t("Merchant")}</h1><p>${inv?t("Inspect your supplies. Use them in battle."):t("Choose supplies for your next adventure.")}</p><div class="item-shelves">${Object.entries(ITEMS).map(([k,x])=>`<button class="item-slot ${k===selectedItem?'chosen':''}" data-inspect="${k}" aria-label="${t(x.name)}"><span class="item-art ${k}">${x.icon}</span><b>×${esc(String(state.items[k]||0))}</b></button>`).join('')}${inv?Array.from({length:7},()=>'<span class="item-slot empty-slot"></span>').join(''):''}</div></div><div class="item-detail"><div class="item-art large ${selectedItem}">${i.icon}</div><div class="tiny">${t("CONSUMABLE")}</div><h2>${t(i.name)}</h2><p>${t(i.desc)}</p><p>${t("Owned: {n}", {n:esc(String(state.items[selectedItem]||0))})}</p>${inv?'':`<button class="cta" data-buy="${selectedItem}" ${state.gold<i.price?'disabled':''}>${t("Buy · {n} Gold", {n:i.price})}</button>`}</div></div>`,'city','shop-screen')
}
function daily(){
  const d=state.daily,done=d.hits>=5&&d.wins>=1&&d.combo>=3;
  layout('Daily Quest',`🔥 ${t('{n} day streak',{n:state.streak})} · ${t('Small goals for low-attention sessions.')}`,
  `<div class="paper stack">${[['Answer 5 questions correctly',d.hits,5],['Complete 1 campaign stage',d.wins,1],['Reach a combo of 3',d.combo,3]].map(([n,v,m])=>`<div><div class="row spread"><b>${t(n)}</b><span>${Math.min(v,m)}/${m}</span></div><div class="progress"><i style="width:${Math.min(100,v/m*100)}%"></i></div></div>`).join('')}<div class="row spread"><b>${t("Daily Chest · 100 Gold + Health Potion")}</b><button class="smallbtn" data-action="dailyClaim" ${!done||d.claimed?'disabled':''}>${d.claimed?t("Claimed"):t("Open Chest")}</button></div></div>`, 'events','', 'home')
}

function event(which){
  const egg=which==='egg',v=egg?state.egg:state.treasure,max=egg?20:15,claimed=egg?state.hatched:state.treasureClaimed;
  layout(egg?'Mystery Egg':'Treasure Expedition',egg?'Every correct answer charges the egg.':'Earn 15 correct answers to unlock the chest.',
  `<div class="paper" style="max-width:620px;margin:auto;text-align:center"><div style="font-size:76px">${egg?(claimed?'🐣':'🥚'):(claimed?'✨':'🧰')}</div><h2>${claimed?(egg?t("Companion hatched!"):t("Treasure discovered!")):t('{n} progress',{n:v+'/'+max})}</h2><div class="progress"><i style="width:${v/max*100}%"></i></div><p>${egg?t("Reward: companion collectible + 5 Diamonds"):t("Reward: 150 Gold + 3 Diamonds")}</p><button class="smallbtn" data-action="${egg?'hatch':'treasureClaim'}" ${v<max||claimed?'disabled':''}>${claimed?t("Collected"):egg?t("Hatch Egg"):t("Open Treasure")}</button></div>`, 'events','', 'events')
}

function profile(){
  layout('Your Adventurer','Choose who represents you in battle.',
  `<div class="paper">${window.CountSagaSync?.identityName ? `<p><strong>${esc(adventurerName())}</strong></p><p>${t('Name from your Timosha Learning profile.')}</p>` : `<label>${t('Adventurer name')} <input id="name" maxlength="24" value="${esc(adventurerName())}" style="padding:10px 12px;border:1px solid #aaa;width:190px;border-radius:12px"></label> <button class="smallbtn" data-action="saveName">${t('Save')}</button>`}<div class="cards" style="margin-top:14px">${[0,1].map(n=>`<button class="card ${state.hero===n?'selected':''}" data-hero="${n}">${img(n*2,'profile-img')}<h3>${n?t("Heroine"):t("Hero")}</h3></button>`).join('')}</div></div>`, 'outskirts','', 'home')
}

function journal(){
  const h=state.history,good=h.filter(x=>x.good).length,acc=h.length?Math.round(good/h.length*100):0;
  layout('Learning Journal','Simple stats so players can see growth without getting overwhelmed.',
  `<div class="cards"><div class="card"><div class="tiny">${t("Accuracy")}</div><h2>${acc}%</h2></div><div class="card"><div class="tiny">${t("Questions")}</div><h2>${h.length}</h2></div><div class="card"><div class="tiny">${t("Best Combo")}</div><h2>${state.best}</h2></div></div>
   <h2>${t("Skill mastery")}</h2><div class="cards">${AREAS.map(a=>{let l=h.filter(x=>x.skill===a.skill),g=l.filter(x=>x.good),p=l.length?Math.round(g.length/l.length*100):0;return `<div class="card"><b>${t(a.skill)}</b><p>${l.length?`${t("{p}% accuracy · {s}s avg", {p,s:(l.reduce((n,x)=>n+x.seconds,0)/l.length).toFixed(1)})}`:t("Not practiced yet")}</p><div class="progress"><i style="width:${p}%"></i></div><small>${t("{n} correct", {n:g.length+"/"+l.length})}</small></div>`}).join('')}</div>
   <h2>${t("Recent mistakes")}</h2><div class="paper" style="overflow:auto"><table class="table"><tr><th>${t("Question")}</th><th>${t("Your answer")}</th><th>${t("Correct")}</th><th>${t("Time")}</th></tr>${h.filter(x=>!x.good).slice(-15).reverse().map(x=>`<tr><td>${esc(x.q)}</td><td>${esc(String(x.answer??t("Timeout")))}</td><td>${esc(String(x.correct))}</td><td>${esc(String(x.seconds))}s</td></tr>`).join('')||`<tr><td colspan="4">${t("No mistakes recorded.")}</td></tr>`}</table></div>`, 'outskirts','journal-page', 'outskirts')
}

function languagePicker(){
  return `<label class="language-picker">${t('Language')} <select data-language><option value="en" ${countSagaLanguage==='en'?'selected':''}>English</option><option value="id" ${countSagaLanguage==='id'?'selected':''}>Indonesia</option></select></label>`;
}

function settings(){
  layout('Settings','Your progress is stored on this device.',`<div class="paper stack">${languagePicker()}<b>${t("Local save")} · ${save()?t("Available"):t("Storage unavailable")}</b><p id="sync-state">${esc(window.CountSagaSync?.label()||t('Guest · local progress'))}</p><button class="secondary" data-action="sync">${t("Retry cloud sync")}</button><button class="secondary" data-action="sound">${t("Sound")}: ${soundEnabled?t("On"):t("Off")}</button><button class="secondary" data-action="export">${t("Export learning data (JSON)")}</button><button class="secondary" data-action="reset">${t("Reset all progress")}</button></div>`, 'home','', 'home')
}

function render(){
  if(hubs[page]) hub(page);
  else if(page==='campaign') campaign();
  else if(page==='adventure') adventure();
  else if(page==='shop'||page==='inventory') shop(page==='inventory');
  else if(page==='daily') daily();
  else if(page==='egg'||page==='treasure') event(page);
  else if(page==='profile') profile();
  else if(page==='journal') journal();
  else if(page==='settings') settings();
}

function modal(html){
  modalOpen=true;
  document.querySelector('.modal')?.remove();
  app.insertAdjacentHTML('beforeend',`<div class="modal"><div class="paper">${html}</div></div>`);
}
function closeModal(){modalOpen=false;document.querySelector('.modal')?.remove()}
function toast(text){clearTimeout(toastTimer);document.querySelector('.toast')?.remove();app.insertAdjacentHTML('beforeend',`<div class="toast">${esc(text)}</div>`);toastTimer=setTimeout(()=>document.querySelector('.toast')?.remove(),1600)}

function preview(id){
  const s=STAGES[id-1]; if(!s||id>state.unlocked) return;
  modal(`<div class="tiny">${t(s.type)} · ${t("Stage {n}", {n:s.id})}</div>${img(s.art,'profile-img')}<h1>${t(s.name)}</h1><p>${t(AREAS[s.area].skill)} · ${t("{n}+ correct answers", {n:s.min})}</p><p>${s.ability==='shield'?t("Crystal Shield: combo 3 breaks its guard."):s.ability==='drain'?t("Life Drain: enemy heals when it hits."):s.ability==='rage'?t("Rage: stronger attacks below half HP."):t("A fast battle focused on quick mental math.")}</p><div class="row" style="justify-content:center"><button class="secondary" data-action="close">${t("Back")}</button><button class="smallbtn" data-start="${id}">${t("Enter Battle ›")}</button></div>`)
}
function modePreview(mode){
  modal(`<h1>${mode==='gold'?t("Gold Rush"):t("Time Rush")}</h1><p>${t("Choose a skill theme for this run.")}</p><select id="modeSkill" style="padding:10px 12px;margin:10px;border-radius:12px">${AREAS.map((a,i)=>`<option value="${i}">${t(a.skill)}</option>`).join('')}</select><div class="row" style="justify-content:center"><button class="secondary" data-action="close">${t("Back")}</button><button class="smallbtn" data-run="${mode}">${t("Start")}</button></div>`)
}

function start(s,mode='campaign'){
  closeModal();clearInterval(interval);token++;battle=new Combat(s,mode);page='battle';locked=false;paused=false;drawBattle();lastTick=performance.now();interval=setInterval(tick,50)
}
function drawBattle(){
  const b=battle,s=b.stage;
  app.innerHTML=`<section class="screen battle"><div class="arena a${s.area}"></div><div class="battle-top"><div><div class="hptext"><b>${esc(adventurerName())}</b><span id="playerText"></span></div><div class="hp"><i id="playerBar"></i></div></div><button class="timer" data-action="pause" title="${t("Pause")}">Ⅱ <span id="clock"></span></button><div><div class="hptext"><b>${b.mode==='campaign'?t(s.name):b.mode==='gold'?t("Gold Mine"):t("Time Trial")}</b><span id="enemyText"></span></div><div class="hp enemyhp"><i id="enemyBar"></i></div></div></div><div class="battlefield"><div class="fighter" id="fighter">${img(state.hero*2)}</div><div class="foe" id="foe">${img(b.mode==='gold'?25:b.mode==='time'?24:s.art)}</div></div><div class="combo" id="combo"></div><div class="ability" id="ability"></div><div class="battle-meta" id="meta"></div><div class="question-panel"><div class="timerline"><i id="timerFill"></i></div><div class="question" id="question"></div><div class="answers" id="answers"></div><div class="itemsbar" id="items"></div></div></section>`;
  paintQuestion();paintBattle();
}
function paintQuestion(){let b=battle;$('#question').textContent=b.question.q+' = ?';$('#answers').innerHTML=b.question.opts.map(v=>`<button data-answer="${v}">${v}</button>`).join('');paintItems()}
function paintItems(){if(!$('#items'))return;$('#items').innerHTML=Object.entries(ITEMS).map(([k,i])=>`<button data-item="${k}" title="${t(i.desc)}" ${!state.items[k]?'disabled':''}>${i.icon} <span>${t(i.name)}</span> <b>×${esc(String(state.items[k]||0))}</b></button>`).join('')}
function paintBattle(){
  const b=battle;if(!b||!$('#clock')) return;
  $('#playerText').textContent=b.hp+'/100';$('#playerBar').style.width=b.hp+'%';
  $('#enemyText').textContent=b.mode==='campaign'?b.enemy+'/'+b.stage.hp:t('{n} correct',{n:b.hits});
  $('#enemyBar').style.width=b.mode==='campaign'?(b.enemy/b.stage.hp*100)+'%':'100%';
  $('#clock').textContent=Math.ceil(b.mode==='time'?Math.min(b.left,b.seconds):b.left)+'s';
  $('#timerFill').style.width=Math.max(0,b.left/b.limit*100)+'%';
  $('#combo').textContent=b.combo>1?t('COMBO')+' ×'+b.combo:b.bad>1?t('ENEMY')+' ×'+b.bad:'';
  $('#ability').textContent=b.stage.ability==='shield'&&b.combo<3?t("⬡ Shield · combo 3 breaks"):b.stage.ability==='drain'?t("♥ Life Drain"):b.stage.ability==='rage'&&b.enemy<=b.stage.hp/2?t("⚡ Rage active"):b.effects.shield?t("⬡ Protected"):'';
  $('#meta').textContent=`${b.mode==='campaign'?t('STAGE {n}',{n:b.stage.id})+' · ':''}${t('{hits} correct / {total} attempts',{hits:b.hits,total:b.total})}${b.mode==='campaign'?' · min '+b.stage.min:''}`;
}
function tick(){let now=performance.now(),dt=Math.min(.25,(now-lastTick)/1000);lastTick=now;if(!battle||locked||paused)return;let b=battle;b.left-=dt;if(b.mode==='time')b.seconds-=dt;paintBattle();if(b.mode==='time'&&b.seconds<=0){finish(true);return}if(b.left<=0)resolve(null)}
function resolve(v){
  if(!battle||locked||paused)return;locked=true;
  let b=battle,t=token,res=b.answer(v),target=res.good?$('#foe'):$('#fighter'),actor=res.good?$('#fighter'):$('#foe');
  let selected=[...document.querySelectorAll('[data-answer]')].find(x=>Number(x.dataset.answer)===v);
  if(selected)selected.classList.add(res.good?'good':'bad');tone(res.good?'good':'bad');
  document.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);
  if(res.good) $('#fighter img').src=asset(state.hero*2+1);
  if(!res.good&&b.mode==='campaign'&&b.stage.art===5&&$('#foe img')) $('#foe img').src=asset(6);
  actor.classList.add('attack');target.classList.add('hurt');if(!res.good&&b.mode==='campaign'&&b.stage.art===5){actor.classList.add('cast');}else{actor.classList.add('strike');}
  target.insertAdjacentHTML('beforeend',`<span class="float">${res.blocked?t("BLOCK"):res.good?'−'+res.dmg:v===null?t('TIME!')+' −'+res.dmg:'−'+res.dmg}${res.heal?' +♥'+res.heal:''}</span>`);
  setTimeout(()=>{
    if(t!==token||!battle)return;paintBattle();
    if(b.hp<=0||(b.mode==='campaign'&&b.enemy<=0)){target.classList.add('dead');if(target.querySelector('.slime'))target.classList.add('slime-dead');setTimeout(()=>{if(t===token&&battle)finish(b.hp>0)},650);return}
    actor.classList.remove('attack','cast','strike');target.classList.remove('hurt');target.querySelector('.float')?.remove();$('#fighter img').src=asset(state.hero*2);if(b.mode==='campaign'&&b.stage.art===5&&$('#foe img'))$('#foe img').src=asset(5);b.next();paintQuestion();paintBattle();locked=false;lastTick=performance.now();
  },700)
}
function finish(win){
  let b=battle;if(!b)return;clearInterval(interval);token++;locked=true;let rewardData=b.finish(win);battle=null;tone(win?'win':'bad');
  modal(`<div class="tiny">${b.mode==='campaign'?t("CAMPAIGN"):t(b.mode==='gold'?'Gold Rush':'Time Rush')}</div><h1>${win?t("Victory!"):t("Adventure ended")}</h1><p>${win?t("Well fought, adventurer!"):t("Every try still counts — jump back in when you want.")}</p><div class="result-grid"><div><b>${b.hits}/${b.total}</b>${t("Correct")}</div><div><b>×${b.best}</b>${t("Combo")}</div><div><b>+${rewardData.gold}</b>${t("Gold")}</div></div><p>XP +${rewardData.xp}${rewardData.first?' · '+t('First clear!'):''}</p><div class="row" style="justify-content:center"><button class="secondary" data-result="home">${t("Home")}</button><button class="smallbtn" data-result="${b.mode==='campaign'?'campaign':'adventure'}">${b.mode==='campaign'?t("Campaign"):t("Modes")} ›</button>${b.mode==='campaign'&&win&&b.stage.id<25?`<button class="smallbtn" data-next="${b.stage.id+1}">${t("Next ›")}</button>`:''}</div>`)
}
function reward(title,desc){render();tone('win');modal(`<div class="reveal reward-chest">${glyph('treasure')}</div><h1>${t(title)}</h1><p>${t(desc)}</p><button class="smallbtn" data-action="close">${t("Collect")}</button>`)}

let suppressStageClick=0;
function initMapScroller(){const sc=$('#mapScroll');if(!sc)return;const node=sc.querySelector('.current');if(node)requestAnimationFrame(()=>{sc.scrollLeft=Math.max(0,node.offsetLeft-sc.clientWidth*.35)});let down=false,x=0,base=0,moved=false;sc.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;down=true;x=e.clientX;base=sc.scrollLeft;moved=false});sc.addEventListener('pointermove',e=>{if(!down)return;let dx=e.clientX-x;if(Math.abs(dx)>7){moved=true;sc.classList.add('dragging');sc.scrollLeft=base-dx}});const end=()=>{if(moved)suppressStageClick=Date.now()+250;down=false;moved=false;sc.classList.remove('dragging')};sc.addEventListener('pointerup',end);sc.addEventListener('pointerleave',end);sc.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){sc.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});}
app.addEventListener('click',e=>{
  const el=e.target.closest('button'); if(!el||el.disabled) return; const d=el.dataset;
  if(modalOpen&&!el.closest('.modal')) return;
  if(d.go){go(d.go);return}
  if(d.pan){$('#mapScroll')?.scrollBy({left:Number(d.pan)*$('#mapScroll').clientWidth*.75,behavior:'smooth'});return} if(d.area!==undefined){const zone=document.querySelector(`#zone-${+d.area}`); if(zone)$('#mapScroll').scrollTo({left:zone.offsetLeft,behavior:'smooth'});return}
  if(d.stage){if(Date.now()>suppressStageClick)preview(+d.stage);return}
  if(d.start){start(STAGES[+d.start-1]);return}
  if(d.mode){modePreview(d.mode);return}
  if(d.run){const a=+$('#modeSkill').value;start({...STAGES[a*5+2],id:0,step:2,ability:'none'},d.run);return}
  if(d.answer!==undefined){resolve(+d.answer);return}
  if(d.item&&!locked&&!paused&&battle){if(battle.item(d.item)){paintBattle();paintItems();toast(t('{item} used',{item:t(ITEMS[d.item].name)}))} else toast(t("Cannot use this item now"));return}
  if(d.inspect){selectedItem=d.inspect;render();return}
  if(d.buy){let k=d.buy,i=ITEMS[k];if(state.gold>=i.price){state.gold-=i.price;state.items[k]++;save();render();toast(t('{item} purchased',{item:t(i.name)}))}return}
  if(d.hero!==undefined){state.hero=+d.hero;save();render();return}
  if(d.result){closeModal();page=d.result;render();return}
  if(d.next){closeModal();campaign();preview(+d.next);return}
  switch(d.action){
    case 'close': closeModal(); break;
    case 'sound': soundEnabled=!soundEnabled;try{localStorage.setItem('countSaga.sound',String(soundEnabled))}catch{} render(); break;
    case 'sync': window.CountSagaSync?.flush().then(()=>toast(window.CountSagaSync.label())); break;
    case 'saveName': if(window.CountSagaSync?.identityName) break; state.name=$('#name').value.trim()||'Adventurer'; save(); render(); toast(t("Name saved")); break;
    case 'dailyClaim': if(!state.daily.claimed&&state.daily.hits>=5&&state.daily.wins>=1&&state.daily.combo>=3){state.daily.claimed=true;state.gold+=100;state.items.potion++;save();reward('Daily Chest','100 Gold + Health Potion')} break;
    case 'hatch': if(!state.hatched&&state.egg>=20){state.hatched=true;state.diamonds+=5;save();reward('Companion Hatched!','Mystery companion + 5 Diamonds')} break;
    case 'treasureClaim': if(!state.treasureClaimed&&state.treasure>=15){state.treasureClaimed=true;state.gold+=150;state.diamonds+=3;save();reward('Treasure Found!','150 Gold + 3 Diamonds')} break;
    case 'pause': if(!battle||locked)return; paused=true; modal(`<h1>${t("Paused")}</h1><p>${t("Take your time.")}</p><div class="row" style="justify-content:center"><button class="secondary" data-action="quit">${t("Leave battle")}</button><button class="smallbtn" data-action="resume">${t("Resume")}</button></div>`); break;
    case 'resume': closeModal(); paused=false; lastTick=performance.now(); break;
    case 'quit': clearInterval(interval); token++; battle=null; closeModal(); page='adventure'; render(); break;
    case 'export': {let a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})); a.download='count-saga-progress.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); break}
    case 'reset': if(window.CountSagaSync?.account){toast(t("Account progress reset is not available here."));break;} modal(`<h1>${t("Reset progress?")}</h1><p>${t("This deletes all local learning and game data.")}</p><button class="secondary" data-action="close">${t("Cancel")}</button> <button class="smallbtn" data-action="confirmReset">${t("Reset")}</button>`); break;
    case 'confirmReset': state=fresh(); roll(); save(); closeModal(); page='home'; render(); break;
    case 'begin': if(!window.CountSagaSync?.ready){toast(t("Preparing your save…"));break;} page='home'; render(); break;
  }
});

document.addEventListener('keydown',e=>{if(page==='battle'&&battle&&!modalOpen&&/^[1-4]$/.test(e.key))resolve(battle.question.opts[+e.key-1])});
let touch=null;app.addEventListener('touchstart',e=>{if(!battle&&!modalOpen)touch=e.touches[0].clientX},{passive:true});
app.addEventListener('touchend',e=>{if(touch===null)return;let dx=e.changedTouches[0].clientX-touch;touch=null;if(Math.abs(dx)>100&&!modalOpen&&hubs[page]){let p=['home','city','adventure','events','outskirts'],i=p.indexOf(page);go(p[(i+(dx<0?1:4))%5])}},{passive:true});

function splash(){
  const ready=window.CountSagaSync.ready;
  app.innerHTML=`<section class="screen splash"><div class="landscape home"></div><div class="splash-copy"><div class="tiny">TIMOSHA LEARNING</div><h1>Count<br>Saga</h1><p>${t("Every answer begins an adventure")}</p><button class="cta" data-action="begin" id="enter-world" ${ready?'':'disabled'}>${t(ready?'Enter World ›':'Preparing adventure…')}</button><p id="boot-status" class="tiny">${ready?esc(window.CountSagaSync.label()):t('Loading local save')}</p>${languagePicker()}</div></section>`;
}

app.addEventListener('change',event=>{
  if(!event.target.matches('[data-language]')) return;
  setCountSagaLanguage(event.target.value);
  if(page==='splash') splash(); else render();
  $('[data-language]')?.focus();
});
page='splash';
splash();

let soundEnabled=true;try{soundEnabled=localStorage.getItem('countSaga.sound')!=='false'}catch{}
let audioContext;function tone(kind){if(!soundEnabled)return;try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});const t=audioContext.currentTime;const notes=kind==='win'?[523,659,784,1047]:kind==='good'?[660,880]:[185,130];notes.forEach((hz,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain(),at=t+i*.08;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.055,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+.14);o.connect(g).connect(audioContext.destination);o.start(at);o.stop(at+.15)})}catch{}}
window.CountSagaSync.init().finally(()=>{
  if(page!=='splash') return;
  const enter=$('#enter-world');
  enter.disabled=false;
  enter.textContent=t('Enter World ›');
  $('#boot-status').textContent=window.CountSagaSync.label();
});
