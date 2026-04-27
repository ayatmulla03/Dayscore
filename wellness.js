// ── DayScore Women's Wellness Hub ─────────────────────────────────────────
const SESSION_KEY = 'fs_session';
let currentSession = null;
let cycleData = {};
let wellnessLog = {};
const TODAY = new Date().toLocaleDateString('en-CA');

async function initWellnessApp() {
  currentSession = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  if (!currentSession) { window.location.href = 'index.html'; return; }

  if (window.fbDb && window.fbGetDoc && window.fbDoc) {
    const uRef = `users/${currentSession.uid}`;
    const wRef = window.fbDoc(window.fbDb, uRef+'/global', 'wellness');
    const wSnap = await window.fbGetDoc(wRef);
    if(wSnap.exists()) {
      const data = wSnap.data();
      cycleData = data.cycle || {};
      wellnessLog = data.wellnessLog || {};
    }
  } else {
    cycleData   = JSON.parse(localStorage.getItem(sk('cycle'))       || '{}');
    wellnessLog = JSON.parse(localStorage.getItem(sk('wellnessLog')) || '{}');
  }

  document.getElementById('authLoader').style.display = 'none';
  document.getElementById('wellnessApp').style.display = 'block';
  init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWellnessApp);
} else {
  initWellnessApp();
}

window.handleLogout = function() { localStorage.removeItem(SESSION_KEY); window.location.href = 'index.html'; };
function sk(k) { return `fs_${currentSession.uid}_${k}`; }

function saveCycleStorage() { 
  if (window.fbDb) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}/global`, 'wellness'), { cycle: cycleData }, { merge: true });
  } else {
    localStorage.setItem(sk('cycle'), JSON.stringify(cycleData)); 
  }
}
function saveWellnessLog() { 
  if (window.fbDb) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}/global`, 'wellness'), { wellnessLog: wellnessLog }, { merge: true });
  } else {
    localStorage.setItem(sk('wellnessLog'), JSON.stringify(wellnessLog)); 
  }
}

// ── Phase Data (medically accurate) ───────────────────────────────────────
const PHASES = {
  menstrual:  { name:'Menstrual',  emoji:'🌑', color:'#ef4444', light:'#fef2f2', days:'Days 1–5',   energy:'Low',    focus:'Moderate', hormone:'Estrogen & Progesterone lowest' },
  follicular: { name:'Follicular', emoji:'🌒', color:'#f59e0b', light:'#fffbeb', days:'Days 6–13',  energy:'Rising', focus:'High',     hormone:'Estrogen rising, FSH active'    },
  ovulation:  { name:'Ovulation',  emoji:'🌕', color:'#10b981', light:'#f0fdf4', days:'Days 14–16', energy:'Peak',   focus:'Peak',     hormone:'LH surge, Estrogen peaks'       },
  luteal:     { name:'Luteal',     emoji:'🌘', color:'#8b5cf6', light:'#faf5ff', days:'Days 17–28', energy:'Varies', focus:'Moderate', hormone:'Progesterone dominant'          },
};

const PHASE_DESCRIPTIONS = {
  menstrual:  'Your uterine lining is shedding. Estrogen and progesterone are at their lowest levels. Your body is in a natural renewal state — honor this with rest and gentle care.',
  follicular: 'The pituitary gland releases FSH, stimulating follicle growth. Rising estrogen boosts serotonin and dopamine, improving mood, memory, and motivation. This is your growth phase.',
  ovulation:  'A surge in LH triggers egg release. Estrogen peaks and testosterone briefly rises, maximizing confidence, communication skills, and physical strength. This is your peak performance window.',
  luteal:     'The corpus luteum produces progesterone, creating a calming but sometimes heavy feeling. Your brain excels at detail-oriented tasks. Late luteal phase may bring PMS symptoms as hormones decline.',
};

const HORMONE_INFO = {
  menstrual:  { hormones: ['Estrogen: Very Low','Progesterone: Very Low','FSH: Beginning to Rise'], effect: 'Low hormone levels mean lower energy and mood. The brain is in a reflective, inward state. Pain sensitivity may be higher due to prostaglandins causing uterine contractions.' },
  follicular: { hormones: ['Estrogen: Rising','FSH: Active','LH: Low'], effect: 'Rising estrogen increases serotonin (mood), dopamine (motivation), and acetylcholine (memory). Verbal fluency and creative thinking improve. Physical recovery from exercise is faster.' },
  ovulation:  { hormones: ['LH: Surge (peak)','Estrogen: Peak','Testosterone: Brief Rise'], effect: 'Peak estrogen maximizes verbal communication, empathy, and social confidence. Brief testosterone rise boosts libido and assertiveness. Cortisol tolerance is highest — ideal for high-pressure situations.' },
  luteal:     { hormones: ['Progesterone: Dominant','Estrogen: Declining','Serotonin: Dropping'], effect: 'Progesterone has a calming, sedative effect. The brain shifts to right-hemisphere dominance — better for detail work, editing, and analysis. Declining serotonin in late luteal phase can cause mood changes.' },
};

const NUTRITION = {
  menstrual: {
    focus: 'Iron replenishment, anti-inflammatory foods, and comfort nutrients',
    foods: [
      { item:'🥩 Iron-rich foods', detail:'Red meat, lentils, spinach, tofu — replenish iron lost through bleeding' },
      { item:'🐟 Omega-3 fatty acids', detail:'Salmon, walnuts, flaxseed — reduce prostaglandins that cause cramps' },
      { item:'🍫 Dark chocolate (70%+)', detail:'Magnesium source that relaxes uterine muscles and boosts mood' },
      { item:'🫚 Turmeric & ginger', detail:'Powerful anti-inflammatories that reduce period pain naturally' },
      { item:'🥦 Vitamin C foods', detail:'Broccoli, bell peppers — enhance iron absorption significantly' },
    ],
    avoid: ['❌ Salty foods — worsen bloating and water retention','❌ Alcohol — increases inflammation and disrupts sleep','❌ Caffeine — constricts blood vessels, worsening cramps','❌ Processed sugars — cause energy crashes and mood swings'],
    hydration: 'Drink 2.5–3L of water daily. Warm water and herbal teas (ginger, chamomile, raspberry leaf) help relax uterine muscles and reduce cramping.',
  },
  follicular: {
    focus: 'Estrogen metabolism support, gut health, and sustained energy',
    foods: [
      { item:'🥗 Fermented foods', detail:'Yogurt, kimchi, kefir — support gut microbiome which metabolizes estrogen' },
      { item:'🌾 Cruciferous vegetables', detail:'Broccoli, cauliflower — contain DIM which helps metabolize excess estrogen' },
      { item:'🥚 Eggs & lean protein', detail:'Support follicle development and provide sustained energy' },
      { item:'🫐 Berries & citrus', detail:'Antioxidants protect developing follicles and support collagen production' },
      { item:'🌰 Seeds (flax, pumpkin)', detail:'Phytoestrogens support healthy estrogen levels during this phase' },
    ],
    avoid: ['❌ Excess alcohol — disrupts estrogen metabolism','❌ Refined carbs — cause blood sugar spikes that affect hormone balance','❌ Conventional dairy — may contain hormones that disrupt your cycle'],
    hydration: 'Aim for 2–2.5L daily. Green tea is excellent this phase — EGCG supports healthy estrogen metabolism and provides gentle, sustained energy.',
  },
  ovulation: {
    focus: 'Anti-inflammatory support, liver health, and peak performance fueling',
    foods: [
      { item:'🥑 Healthy fats', detail:'Avocado, olive oil — support hormone production and reduce inflammation' },
      { item:'🫘 Fiber-rich foods', detail:'Beans, lentils — help the liver clear excess estrogen efficiently' },
      { item:'🍓 Antioxidant-rich foods', detail:'Berries, pomegranate — protect eggs from oxidative stress' },
      { item:'🥜 Zinc-rich foods', detail:'Pumpkin seeds, chickpeas — support LH surge and ovulation' },
      { item:'🐟 Oily fish', detail:'Omega-3s reduce inflammation and support egg quality' },
    ],
    avoid: ['❌ Excess sugar — spikes insulin which can disrupt LH surge','❌ Trans fats — linked to ovulatory infertility in research','❌ Soy in large amounts — may interfere with LH surge timing'],
    hydration: 'Cervical mucus increases during ovulation — stay well hydrated with 2.5L+ daily. Coconut water provides electrolytes that support this phase.',
  },
  luteal: {
    focus: 'Progesterone support, serotonin boosting, and PMS prevention',
    foods: [
      { item:'🍌 Magnesium-rich foods', detail:'Bananas, dark leafy greens, nuts — reduce PMS symptoms by up to 40%' },
      { item:'🌾 Complex carbohydrates', detail:'Oats, sweet potato, quinoa — boost serotonin and stabilize mood' },
      { item:'🥩 B6-rich foods', detail:'Chicken, tuna, potatoes — B6 supports progesterone production and reduces PMS' },
      { item:'🫚 Evening primrose oil', detail:'GLA fatty acid shown to reduce breast tenderness and mood symptoms' },
      { item:'🍵 Chasteberry (Vitex)', detail:'Herbal supplement with clinical evidence for PMS symptom reduction' },
    ],
    avoid: ['❌ Caffeine — worsens breast tenderness and anxiety in luteal phase','❌ Alcohol — depletes B vitamins and worsens mood swings','❌ High-sodium foods — increase water retention and bloating','❌ Refined sugar — causes serotonin crashes and worsens cravings'],
    hydration: 'Progesterone causes water retention — paradoxically, drinking more water (2.5–3L) helps reduce bloating. Dandelion tea acts as a natural diuretic.',
  },
};

const FITNESS = {
  menstrual: {
    overview: 'Your body is working hard internally. Research shows light exercise can reduce period pain by releasing endorphins, but intense training may increase inflammation.',
    workouts: [
      { type:'🧘 Yin Yoga', intensity:'Low', benefit:'Releases hip flexors, reduces cramps, calms nervous system' },
      { type:'🚶 Gentle Walking', intensity:'Low', benefit:'Boosts circulation and endorphins without taxing the body' },
      { type:'🏊 Light Swimming', intensity:'Low-Moderate', benefit:'Warm water relaxes muscles; buoyancy reduces pelvic pressure' },
      { type:'🌬️ Breathwork', intensity:'None', benefit:'Diaphragmatic breathing activates parasympathetic nervous system' },
    ],
    recovery: 'Sleep 8–9 hours. Apply heat to lower abdomen. Avoid cold showers which can worsen cramping. Epsom salt baths reduce muscle tension.',
  },
  follicular: {
    overview: 'Rising estrogen improves muscle recovery, pain tolerance, and cardiovascular efficiency. This is the best time to increase workout intensity and try new activities.',
    workouts: [
      { type:'🏋️ Strength Training', intensity:'Moderate-High', benefit:'Estrogen supports muscle protein synthesis — gains are maximized' },
      { type:'🏃 Running / HIIT', intensity:'High', benefit:'Cardiovascular capacity is improving — push your limits' },
      { type:'🚴 Cycling', intensity:'Moderate-High', benefit:'Great for building aerobic base as energy rises' },
      { type:'🤸 Pilates / Barre', intensity:'Moderate', benefit:'Core strength and flexibility work well with rising energy' },
    ],
    recovery: 'Recovery is faster this phase due to estrogen. You can train on consecutive days. Focus on progressive overload — your body is primed for adaptation.',
  },
  ovulation: {
    overview: 'Peak estrogen and brief testosterone surge create your strongest, most powerful phase. Reaction time, coordination, and pain tolerance are all at their highest.',
    workouts: [
      { type:'🏋️ Heavy Lifting', intensity:'High', benefit:'Testosterone boost maximizes strength gains — PR week!' },
      { type:'⚡ Sprint Training', intensity:'Very High', benefit:'Peak power output and fast-twitch muscle recruitment' },
      { type:'🥊 Boxing / Martial Arts', intensity:'High', benefit:'Coordination and reaction time are at their best' },
      { type:'🏊 Competitive Sports', intensity:'High', benefit:'Social confidence and competitive drive are heightened' },
    ],
    recovery: 'Note: Estrogen peak slightly increases ACL injury risk — warm up thoroughly and focus on landing mechanics. Recovery is still fast but don\'t skip rest days.',
  },
  luteal: {
    overview: 'Progesterone raises body temperature and increases perceived exertion. Your body needs more recovery time. Shift toward moderate, consistent exercise rather than peak performance.',
    workouts: [
      { type:'🧘 Vinyasa Yoga', intensity:'Moderate', benefit:'Balances progesterone effects, reduces anxiety and bloating' },
      { type:'🚶 Power Walking', intensity:'Moderate', benefit:'Maintains fitness without overtaxing the body' },
      { type:'🏊 Swimming', intensity:'Moderate', benefit:'Reduces body temperature, alleviates PMS symptoms' },
      { type:'🤸 Pilates', intensity:'Low-Moderate', benefit:'Core work and stretching support the body\'s natural slowdown' },
    ],
    recovery: 'Sleep needs increase by 20–30 minutes. Body temperature is 0.5°C higher — stay cool during workouts. Magnesium supplementation supports muscle recovery and sleep quality.',
  },
};

const MINDSET = {
  menstrual: {
    overview: 'The veil between your conscious and subconscious is thinnest during menstruation. This is a powerful time for introspection, releasing what no longer serves you, and setting intentions.',
    practices: ['🧘 10-min body scan meditation — tune into physical sensations without judgment','📓 Stream-of-consciousness journaling — write without editing for 10 minutes','🌙 Visualization — imagine releasing old patterns with each breath','🕯️ Create a quiet, cozy environment — your nervous system craves calm','🎵 Listen to calming music — 432Hz frequencies are particularly soothing'],
    productivity: 'Your brain is in a reflective, analytical mode. Best for: reviewing past work, strategic planning, identifying what\'s not working, and deep thinking. Avoid: launching new projects, high-stakes presentations, or networking events.',
    affirmations: ['"I honor my body\'s need for rest."','"My sensitivity is a strength, not a weakness."','"I release what no longer serves me."','"Rest is productive. I am renewing."','"My body is wise and I trust its rhythms."'],
  },
  follicular: {
    overview: 'Rising estrogen increases serotonin and dopamine, creating natural optimism and motivation. Your brain is forming new neural connections more easily — ideal for learning and creativity.',
    practices: ['🌅 Morning exercise to amplify the natural energy surge','📚 Learn something new — neuroplasticity is enhanced','🎨 Creative projects — ideas flow more freely','🤝 Schedule social activities — extroversion increases','🎯 Set ambitious goals — motivation is at a seasonal high'],
    productivity: 'Peak time for: starting new projects, learning new skills, brainstorming, creative work, and social collaboration. Your verbal fluency and memory are improving — great for writing and communication.',
    affirmations: ['"I am full of creative energy and possibility."','"New beginnings excite and inspire me."','"I have the energy to pursue my goals."','"My mind is sharp and my ideas are valuable."','"I embrace growth and new challenges."'],
  },
  ovulation: {
    overview: 'Peak estrogen maximizes empathy, communication, and social intelligence. You\'re naturally more persuasive, charismatic, and confident. This is your leadership window.',
    practices: ['💬 Have important conversations — you\'re most articulate now','🎤 Public speaking or presentations — confidence is highest','🤝 Networking and relationship building','🌟 Take on visible, high-impact work','💃 Express yourself — creativity and confidence merge'],
    productivity: 'Optimal for: presentations, negotiations, job interviews, important meetings, creative collaboration, and any task requiring communication or leadership. Your brain processes social cues most accurately now.',
    affirmations: ['"I communicate with clarity and confidence."','"I am at my most powerful and capable."','"My voice matters and deserves to be heard."','"I lead with empathy and strength."','"I am magnetic, capable, and unstoppable."'],
  },
  luteal: {
    overview: 'Progesterone creates a more inward, detail-focused mental state. Your right brain is more active — you\'re better at seeing the big picture and noticing what\'s missing. This is your editing and refining phase.',
    practices: ['📋 Organize, declutter, and complete unfinished tasks','🧘 Longer meditation sessions — progesterone supports stillness','📓 Gratitude journaling — counteracts declining serotonin','🛁 Prioritize self-care rituals — they\'re not optional now','🌿 Spend time in nature — reduces cortisol and PMS symptoms'],
    productivity: 'Best for: editing and refining work, administrative tasks, detailed analysis, organizing systems, and completing projects. Avoid: starting major new initiatives or making big decisions in late luteal phase.',
    affirmations: ['"I complete what I start with care and attention."','"My sensitivity helps me notice what others miss."','"I deserve rest and nourishment."','"I am gentle with myself during this transition."','"Every phase of my cycle has purpose and value."'],
  },
};

const SELF_CARE = {
  menstrual:  ['🌡️ Apply heat to lower abdomen for 20 min','💊 Take iron-rich foods with vitamin C','🛁 Warm Epsom salt bath before bed','📵 Reduce screen time after 8pm','🧘 5-min diaphragmatic breathing','💧 Drink 8+ glasses of water','🛌 Sleep 8–9 hours tonight'],
  follicular: ['🥗 Eat a nutrient-dense breakfast','☀️ Get 15 min of morning sunlight','🏃 Try a new workout or activity','📖 Read or learn something new','🌿 Take a 20-min nature walk','💧 Drink 8 glasses of water','📓 Write down 3 goals for the week'],
  ovulation:  ['💃 Do something that brings you joy','🥑 Eat healthy fats with every meal','🤸 High-intensity workout session','📞 Connect meaningfully with someone','🎨 Express yourself creatively','💧 Drink 9+ glasses of water','🌟 Tackle your most important task'],
  luteal:     ['🍵 Swap coffee for herbal tea today','🛌 Sleep 8.5–9 hours tonight','🧴 Do a full skincare routine','📓 Journal your feelings for 10 min','🕯️ Create a calming evening ritual','💧 Drink 9 glasses of water','🧘 20-min yoga or stretching session'],
};

// ── Phase Detection ────────────────────────────────────────────────────────
function getCurrentPhase() {
  if (!cycleData.lastPeriod) return null;
  const start = new Date(cycleData.lastPeriod);
  const today = new Date();
  const elapsed = Math.floor((today - start) / (1000*60*60*24));
  const cycleLen = cycleData.cycleLen || 28;
  const periodLen = cycleData.periodLen || 5;
  const dayOfCycle = (elapsed % cycleLen) + 1;

  if (dayOfCycle <= periodLen)     return { phase:'menstrual',  day: dayOfCycle };
  if (dayOfCycle <= periodLen + 8) return { phase:'follicular', day: dayOfCycle };
  if (dayOfCycle <= periodLen + 11)return { phase:'ovulation',  day: dayOfCycle };
  return                                  { phase:'luteal',     day: dayOfCycle };
}

function getDaysUntilNextPeriod() {
  if (!cycleData.lastPeriod) return null;
  const start = new Date(cycleData.lastPeriod);
  const today = new Date();
  const elapsed = Math.floor((today - start) / (1000*60*60*24));
  const cycleLen = cycleData.cycleLen || 28;
  return cycleLen - (elapsed % cycleLen);
}

// ── Init ───────────────────────────────────────────────────────────────────
function init() {
  const name = currentSession.name?.split(' ')[0] || 'there';
  document.getElementById('wellnessGreeting').textContent = `Hello, ${name} 💕 Your Wellness Hub`;

  if (cycleData.lastPeriod) {
    document.getElementById('lastPeriodDate').value = cycleData.lastPeriod;
    document.getElementById('cycleLen').textContent  = cycleData.cycleLen  || 28;
    document.getElementById('periodLen').textContent = cycleData.periodLen || 5;
    document.getElementById('cycleSetup').style.display  = 'none';
    document.getElementById('cycleEditBtn').style.display = 'block';
    renderAll();
  }

  restoreLog();
}

function renderAll() {
  renderOverviewRing();
  renderPhaseCalendar();
  renderPhaseTodayCard();
  renderHormoneInfo();
  renderWellnessQuickStats();
  renderCyclePhaseDetail();
  renderWellnessScore();
  renderNutrition();
  renderFitness();
  renderMindset();
  renderSelfCare();
  renderLogHistory();
}

// ── Tab Navigation ─────────────────────────────────────────────────────────
window.switchWTab = function(tab, btn) {
  document.querySelectorAll('.wtab-content').forEach(e => e.classList.remove('active'));
  document.querySelectorAll('.wtab').forEach(e => e.classList.remove('active'));
  document.getElementById('wtab-' + tab).classList.add('active');
  if (btn) btn.classList.add('active');
};

// ── Cycle Setup ────────────────────────────────────────────────────────────
window.stepCycle  = function(d) { const el=document.getElementById('cycleLen');  el.textContent=Math.max(21,Math.min(40,parseInt(el.textContent)+d)); };
window.stepPeriod = function(d) { const el=document.getElementById('periodLen'); el.textContent=Math.max(2, Math.min(10,parseInt(el.textContent)+d)); };

window.saveCycleData = function() {
  const date = document.getElementById('lastPeriodDate').value;
  if (!date) { showToast('Please select your last period start date'); return; }
  cycleData = { lastPeriod:date, cycleLen:parseInt(document.getElementById('cycleLen').textContent), periodLen:parseInt(document.getElementById('periodLen').textContent) };
  saveCycleStorage();
  document.getElementById('cycleSetup').style.display   = 'none';
  document.getElementById('cycleEditBtn').style.display = 'block';
  renderAll();
  showToast('Cycle saved! Your insights are ready 🌸');
};

window.showCycleSetup = function() {
  document.getElementById('cycleSetup').style.display   = 'block';
  document.getElementById('cycleEditBtn').style.display = 'none';
};

// ── Render Functions ───────────────────────────────────────────────────────
function renderOverviewRing() {
  const result = getCurrentPhase();
  const setupEl = document.getElementById('overviewCycleSetup');
  const ringEl  = document.getElementById('overviewCycleRing');
  if (!result) { setupEl.style.display='block'; ringEl.style.display='none'; return; }
  setupEl.style.display='none'; ringEl.style.display='block';

  const { phase, day } = result;
  const p = PHASES[phase];
  const cycleLen = cycleData.cycleLen || 28;
  const periodLen = cycleData.periodLen || 5;
  const daysLeft = getDaysUntilNextPeriod();

  const svg = document.getElementById('cycleSvg');
  const cx=110, cy=110, r=85, stroke=20;
  const segs = [
    { phase:'menstrual',  start:0,              len:periodLen },
    { phase:'follicular', start:periodLen,       len:8 },
    { phase:'ovulation',  start:periodLen+8,     len:3 },
    { phase:'luteal',     start:periodLen+11,    len:cycleLen-(periodLen+11) },
  ];

  let html = '';
  segs.forEach(seg => {
    const sa = (seg.start/cycleLen)*360-90, ea = ((seg.start+seg.len)/cycleLen)*360-90;
    const sr=sa*Math.PI/180, er=ea*Math.PI/180;
    const x1=cx+r*Math.cos(sr), y1=cy+r*Math.sin(sr);
    const x2=cx+r*Math.cos(er), y2=cy+r*Math.sin(er);
    const large = seg.len/cycleLen>0.5?1:0;
    const op = seg.phase===phase?1:0.2;
    html += `<path d="M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}" fill="none" stroke="${PHASES[seg.phase].color}" stroke-width="${stroke}" stroke-linecap="round" opacity="${op}"/>`;
  });

  const da=(day/cycleLen)*360-90, dr=da*Math.PI/180;
  const dx=cx+r*Math.cos(dr), dy=cy+r*Math.sin(dr);
  html += `<circle cx="${dx}" cy="${dy}" r="10" fill="${p.color}" stroke="#fff" stroke-width="3" filter="drop-shadow(0 2px 4px rgba(0,0,0,.2))"/>`;
  svg.innerHTML = html;

  document.getElementById('cycleRingCenter').innerHTML = `
    <div class="cycle-day-num">${day}</div>
    <div class="cycle-phase-name">${p.emoji} ${p.name}</div>
    <div class="cycle-days-left">${daysLeft}d to next period</div>`;

  document.getElementById('phaseLegend').innerHTML = Object.entries(PHASES).map(([k,v])=>`
    <div class="legend-item ${k===phase?'active':''}">
      <div class="legend-dot" style="background:${v.color}"></div>
      <span>${v.emoji} ${v.name}</span>
    </div>`).join('');

  document.getElementById('phaseBadgeHero').innerHTML = `
    <div class="phase-hero-badge" style="background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.4)">
      <div class="phb-phase">${p.emoji} ${p.name} Phase</div>
      <div class="phb-day">Day ${day} of ${cycleLen} · ${daysLeft} days to next period</div>
      <div class="phb-hormone">${p.hormone}</div>
    </div>`;
}

function renderPhaseCalendar() {
  if (!cycleData.lastPeriod) return;
  const el = document.getElementById('phaseCalendar');
  const start = new Date(cycleData.lastPeriod);
  const cycleLen = cycleData.cycleLen||28, periodLen = cycleData.periodLen||5;
  const upcoming = [];
  for (let i=0;i<3;i++) {
    const cs = new Date(start); cs.setDate(cs.getDate()+i*cycleLen);
    upcoming.push({phase:'menstrual', date:new Date(cs), len:periodLen});
    const f=new Date(cs); f.setDate(f.getDate()+periodLen);
    upcoming.push({phase:'follicular',date:f,len:8});
    const o=new Date(cs); o.setDate(o.getDate()+periodLen+8);
    upcoming.push({phase:'ovulation', date:o,len:3});
    const l=new Date(cs); l.setDate(l.getDate()+periodLen+11);
    upcoming.push({phase:'luteal',    date:l,len:cycleLen-periodLen-11});
  }
  const future = upcoming.filter(u=>u.date>=new Date()).slice(0,8);
  el.innerHTML = future.map(u=>{
    const p=PHASES[u.phase];
    const isToday = getCurrentPhase()?.phase===u.phase;
    return `<div class="phase-cal-item ${isToday?'phase-cal-active':''}" style="border-left:3px solid ${p.color}">
      <div class="phase-cal-emoji">${p.emoji}</div>
      <div class="phase-cal-info">
        <div class="phase-cal-name">${p.name} ${isToday?'<span class="now-badge">NOW</span>':''}</div>
        <div class="phase-cal-date">${u.date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})} · ${u.len} days</div>
      </div>
    </div>`;
  }).join('');
}

function renderPhaseTodayCard() {
  const result = getCurrentPhase();
  const card = document.getElementById('phaseTodayCard');
  const content = document.getElementById('phaseTodayContent');
  if (!result) { content.innerHTML='<div class="wellness-empty">Set up your cycle tracker to see today\'s insights.</div>'; return; }
  const {phase} = result;
  const p = PHASES[phase];
  card.style.background = `linear-gradient(135deg,${p.light},#fff)`;
  card.style.borderColor = p.color;
  content.innerHTML = `
    <div class="phase-today-big">${p.emoji}</div>
    <div class="phase-today-name" style="color:${p.color}">${p.name} Phase</div>
    <div class="phase-today-desc">${PHASE_DESCRIPTIONS[phase]}</div>
    <div class="phase-today-stats">
      <div class="pts-stat"><div class="pts-stat-val">${p.energy}</div><div class="pts-stat-label">Energy</div></div>
      <div class="pts-stat"><div class="pts-stat-val">${p.focus}</div><div class="pts-stat-label">Focus</div></div>
      <div class="pts-stat"><div class="pts-stat-val">${p.days}</div><div class="pts-stat-label">Typical</div></div>
    </div>`;
}

function renderHormoneInfo() {
  const result = getCurrentPhase();
  const el = document.getElementById('hormoneInfo');
  if (!result) { el.innerHTML='<div class="wellness-empty">Set up your cycle to see hormonal insights.</div>'; return; }
  const h = HORMONE_INFO[result.phase];
  const p = PHASES[result.phase];
  el.innerHTML = `
    <div class="hormone-tags">${h.hormones.map(hm=>`<span class="hormone-tag" style="border-color:${p.color};color:${p.color}">${hm}</span>`).join('')}</div>
    <p class="hormone-effect">${h.effect}</p>`;
}

function renderWellnessQuickStats() {
  const result = getCurrentPhase();
  const el = document.getElementById('wellnessQuickStats');
  const todayLog = wellnessLog[TODAY]||{};
  const allLogs = Object.keys(wellnessLog).length;
  const selfCareDone = (todayLog.selfCare||[]).length;
  const moodCount = (todayLog.moods||[]).length;
  el.innerHTML = [
    {icon:'📅',val:allLogs,label:'Days Logged'},
    {icon:'✅',val:selfCareDone,label:'Self-Care Done'},
    {icon:'😊',val:moodCount,label:'Moods Logged'},
    {icon:'🌸',val:result?result.day:'—',label:'Cycle Day'},
  ].map(s=>`<div class="wqs-card"><div class="wqs-icon">${s.icon}</div><div class="wqs-val">${s.val}</div><div class="wqs-label">${s.label}</div></div>`).join('');
}

function renderCyclePhaseDetail() {
  const result = getCurrentPhase();
  const el = document.getElementById('cyclePhaseDetail');
  if (!result) { el.innerHTML='<div class="wellness-empty">Save your cycle settings to see phase details.</div>'; return; }
  const {phase,day} = result;
  const p = PHASES[phase];
  const daysLeft = getDaysUntilNextPeriod();
  el.innerHTML = `
    <div class="phase-detail-header" style="background:${p.light};border:1px solid ${p.color};border-radius:12px;padding:16px;margin-bottom:16px">
      <div style="font-size:2rem;margin-bottom:6px">${p.emoji}</div>
      <div style="font-size:1.1rem;font-weight:800;color:${p.color}">${p.name} Phase</div>
      <div style="font-size:.82rem;color:var(--text-muted);margin-top:4px">Day ${day} · ${daysLeft} days until next period</div>
    </div>
    ${[
      {label:'Cycle Day',val:`${day} of ${cycleData.cycleLen||28}`},
      {label:'Phase',val:`${p.name} (${p.days})`},
      {label:'Dominant Hormone',val:p.hormone},
      {label:'Energy Level',val:p.energy},
      {label:'Focus Level',val:p.focus},
      {label:'Next Period',val:`In ${daysLeft} days`},
    ].map(r=>`<div class="phase-info-row"><span class="phase-info-label">${r.label}</span><span class="phase-info-val" style="color:${p.color}">${r.val}</span></div>`).join('')}`;
}

function renderWellnessScore() {
  const result = getCurrentPhase();
  const el = document.getElementById('wellnessScoreInfo');
  if (!result) { el.innerHTML='<div class="wellness-empty">Set up your cycle to see your wellness bonus.</div>'; return; }
  const boosts = {
    menstrual:  {boost:5,  reason:'Your score is compassionately adjusted during your rest phase. Completing tasks during low-energy days earns extra recognition.'},
    follicular: {boost:10, reason:'Rising energy phase bonus. Your brain is primed for learning and creativity — tasks completed now earn extra points.'},
    ovulation:  {boost:15, reason:'Peak performance bonus! Maximum productivity potential — high-impact tasks completed this week earn the highest bonus.'},
    luteal:     {boost:8,  reason:'Completion phase bonus. Finishing existing tasks and detail work earns bonus points during this focused phase.'},
  };
  const b = boosts[result.phase];
  const p = PHASES[result.phase];
  el.innerHTML = `
    <div class="wellness-boost-badge" style="background:${p.light};border:1px solid ${p.color}">
      <div class="boost-val" style="color:${p.color}">+${b.boost}</div>
      <div><div class="boost-label">${p.name} Phase Bonus</div><div style="font-size:.72rem;color:var(--text-muted)">Added to your DayScore</div></div>
    </div>
    <p class="boost-reason">${b.reason}</p>
    <div class="boost-tip">💡 This bonus is automatically applied when you generate your AI Report on the main dashboard.</div>`;
}

function renderNutrition() {
  const result = getCurrentPhase();
  const phase = result?.phase || 'follicular';
  const n = NUTRITION[phase];
  const p = PHASES[phase];

  document.getElementById('nutritionGuide').innerHTML = `
    <div class="info-box" style="background:${p.light};border-color:${p.color};margin-bottom:16px">
      <strong>${p.emoji} ${p.name} Phase Focus:</strong> ${n.focus}
    </div>
    ${n.foods.map(f=>`<div class="nutrition-item"><div class="nutrition-item-name">${f.item}</div><div class="nutrition-item-detail">${f.detail}</div></div>`).join('')}`;

  document.getElementById('foodsToAvoid').innerHTML = n.avoid.map(a=>`<div class="avoid-item">${a}</div>`).join('');
  document.getElementById('hydrationGuide').innerHTML = `<div class="hydration-text">${n.hydration}</div>`;

  document.getElementById('nutrientInfo').innerHTML = `
    <div class="info-box info-blue">Based on your current ${p.name} phase, focus on these key nutrients for optimal hormonal health and productivity.</div>
    ${getNutrients(phase).map(n=>`<div class="nutrient-item"><div class="nutrient-name">${n.name}</div><div class="nutrient-why">${n.why}</div><div class="nutrient-sources">Sources: ${n.sources}</div></div>`).join('')}`;
}

function getNutrients(phase) {
  const map = {
    menstrual:  [{name:'Iron',why:'Replenishes iron lost through bleeding',sources:'Red meat, lentils, spinach, tofu'},{name:'Magnesium',why:'Reduces cramping and improves sleep',sources:'Dark chocolate, nuts, leafy greens'},{name:'Omega-3',why:'Reduces prostaglandins that cause pain',sources:'Salmon, walnuts, flaxseed'}],
    follicular: [{name:'B Vitamins',why:'Support estrogen metabolism and energy',sources:'Eggs, whole grains, leafy greens'},{name:'Zinc',why:'Supports follicle development',sources:'Pumpkin seeds, chickpeas, oysters'},{name:'Probiotics',why:'Support gut microbiome for estrogen metabolism',sources:'Yogurt, kefir, kimchi, sauerkraut'}],
    ovulation:  [{name:'Antioxidants',why:'Protect egg quality from oxidative stress',sources:'Berries, pomegranate, dark leafy greens'},{name:'Zinc',why:'Supports LH surge and ovulation',sources:'Pumpkin seeds, beef, chickpeas'},{name:'Fiber',why:'Helps liver clear excess estrogen',sources:'Beans, lentils, oats, vegetables'}],
    luteal:     [{name:'Magnesium',why:'Reduces PMS symptoms by up to 40%',sources:'Dark chocolate, avocado, nuts, seeds'},{name:'Vitamin B6',why:'Supports progesterone and reduces PMS',sources:'Chicken, tuna, potatoes, bananas'},{name:'Calcium',why:'Reduces mood-related PMS symptoms',sources:'Dairy, fortified plant milk, sardines'}],
  };
  return map[phase];
}

function renderFitness() {
  const result = getCurrentPhase();
  const phase = result?.phase || 'follicular';
  const f = FITNESS[phase];
  const p = PHASES[phase];

  document.getElementById('fitnessGuide').innerHTML = `
    <div class="info-box" style="background:${p.light};border-color:${p.color};margin-bottom:16px">
      <strong>${p.emoji} ${p.name} Phase:</strong> ${f.overview}
    </div>`;

  document.getElementById('workoutRecs').innerHTML = f.workouts.map(w=>`
    <div class="workout-item">
      <div class="workout-type">${w.type}</div>
      <div class="workout-intensity intensity-${w.intensity.toLowerCase().replace(/[^a-z]/g,'-')}">${w.intensity}</div>
      <div class="workout-benefit">${w.benefit}</div>
    </div>`).join('');

  document.getElementById('recoveryTips').innerHTML = `<div class="recovery-text">${f.recovery}</div>`;
}

function renderMindset() {
  const result = getCurrentPhase();
  const phase = result?.phase || 'follicular';
  const m = MINDSET[phase];
  const p = PHASES[phase];

  document.getElementById('mindsetGuide').innerHTML = `
    <div class="info-box" style="background:${p.light};border-color:${p.color};margin-bottom:16px">
      ${m.overview}
    </div>`;

  document.getElementById('mindsetPractices').innerHTML = m.practices.map(pr=>`<div class="wellness-tip">${pr}</div>`).join('');

  document.getElementById('productivityStrategy').innerHTML = `
    <div class="info-box info-blue">${m.productivity}</div>`;

  document.getElementById('affirmations').innerHTML = m.affirmations.map(a=>`
    <div class="affirmation-item">${a}</div>`).join('');
}

function renderSelfCare() {
  const result = getCurrentPhase();
  const el = document.getElementById('selfCareList');
  if (!result) { el.innerHTML='<div class="wellness-empty">Set up your cycle to see personalized self-care tasks.</div>'; return; }
  const items = SELF_CARE[result.phase];
  const todayLog = wellnessLog[TODAY]||{};
  const checked = todayLog.selfCare||[];
  el.innerHTML = items.map((item,i)=>`
    <div class="selfcare-item ${checked.includes(i)?'done':''}" onclick="toggleSelfCare(${i},this)">
      <div class="selfcare-check ${checked.includes(i)?'checked':''}"></div>
      <span>${item}</span>
    </div>`).join('');
}

function renderLogHistory() {
  const el = document.getElementById('logHistory');
  const entries = Object.entries(wellnessLog).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7);
  if (!entries.length) { el.innerHTML='<div class="wellness-empty">No logs yet. Start logging today!</div>'; return; }
  el.innerHTML = entries.map(([date,log])=>{
    const d = new Date(date+'T00:00:00');
    const moods = (log.moods||[]).slice(0,3).join(', ');
    const symptoms = (log.symptoms||[]).length;
    const selfCare = (log.selfCare||[]).length;
    return `<div class="log-history-item">
      <div class="log-history-date">${d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</div>
      <div class="log-history-detail">
        ${moods?`<span>😊 ${moods}</span>`:''}
        ${symptoms?`<span>📝 ${symptoms} symptoms</span>`:''}
        ${selfCare?`<span>✅ ${selfCare} self-care</span>`:''}
        ${!moods&&!symptoms&&!selfCare?'<span style="color:var(--text-light)">No details logged</span>':''}
      </div>
    </div>`;
  }).join('');
}

// ── Mood & Symptoms ────────────────────────────────────────────────────────
window.logMood = function(el) {
  el.classList.toggle('active');
  const moods = [...document.querySelectorAll('.mood-log-item.active')].map(e=>e.dataset.mood);
  const log = wellnessLog[TODAY]||{};
  log.moods = moods;
  wellnessLog[TODAY] = log;
  saveWellnessLog();
  const note = document.getElementById('moodLogNote');
  note.textContent = moods.length ? `✓ Logged: ${moods.join(', ')}` : '';
  note.style.display = moods.length ? 'block' : 'none';
  renderWellnessQuickStats();
};

window.toggleSymptom = function(el) { el.classList.toggle('active'); };

window.saveSymptoms = function() {
  const symptoms = [...document.querySelectorAll('.sym-tag.active')].map(e=>e.textContent.trim().replace(/^\S+\s/,''));
  const log = wellnessLog[TODAY]||{};
  log.symptoms = symptoms;
  wellnessLog[TODAY] = log;
  saveWellnessLog();
  showToast('Daily log saved 💕');
  renderLogHistory();
};

window.toggleSelfCare = function(idx, el) {
  const log = wellnessLog[TODAY]||{};
  log.selfCare = log.selfCare||[];
  const pos = log.selfCare.indexOf(idx);
  if (pos===-1) log.selfCare.push(idx); else log.selfCare.splice(pos,1);
  wellnessLog[TODAY] = log;
  saveWellnessLog();
  el.classList.toggle('done');
  el.querySelector('.selfcare-check').classList.toggle('checked');
  renderWellnessQuickStats();
};

function restoreLog() {
  const todayLog = wellnessLog[TODAY]||{};
  (todayLog.moods||[]).forEach(m=>{
    const el=document.querySelector(`.mood-log-item[data-mood="${m}"]`);
    if(el) el.classList.add('active');
  });
  (todayLog.symptoms||[]).forEach(s=>{
    document.querySelectorAll('.sym-tag').forEach(t=>{if(t.textContent.includes(s))t.classList.add('active');});
  });
  const note = document.getElementById('moodLogNote');
  if (todayLog.moods?.length) { note.textContent=`✓ Logged: ${todayLog.moods.join(', ')}`; note.style.display='block'; }
}

function showToast(msg) {
  let t=document.getElementById('wellnessToast');
  if(!t){t=document.createElement('div');t.id='wellnessToast';t.className='toast';document.body.appendChild(t);}
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2500);
}
