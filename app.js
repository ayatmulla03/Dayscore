// ── DayScore App ──────────────────────────────────────────────────────────
const SESSION_KEY = 'fs_session';

async function initDayScoreApp() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  if (!session) { window.location.href = 'index.html'; return; }

  document.getElementById('authLoader').style.display = 'none';
  document.getElementById('mainApp').style.display    = 'block';

  const name = session.name || session.email.split('@')[0];
  document.getElementById('userName').textContent = name;
  document.getElementById('userInitial').textContent = name.charAt(0).toUpperCase();

  // Show Wellness tab for female users
  if (session.gender === 'female') {
    const wt = document.getElementById('wellnessTab');
    if (wt) wt.style.display = '';
  }

  currentUid = session.uid;
  await loadUserData();
  init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDayScoreApp);
} else {
  initDayScoreApp();
}

window.handleLogout = function() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
};

// ── Gender Theme Engine ────────────────────────────────────────────────────
const GENDER_THEMES = {
  female: {
    bodyClass: 'theme-female',
    greeting: (name) => `Good ${timeOfDay()}, ${name} 🌸`,
    scoreLabel: 'Your Wellness Score',
    aiBtn: '✨ AI Report',
    insightBtn: '🌸 AI Insights',
    chatGreeting: `Hi! I'm DayBot 💕 I'm here to support your productivity, wellness, and daily goals. What's on your mind today?`,
    chatSuggestions: ['How to boost energy?', 'Best self-care routine?', 'How to reduce stress?', 'Tips for better sleep?'],
    qcardLabels: { tasks:'My Tasks', physical:'Exercise', water:'Hydration', sleep:'Rest', mood:'Mood & Energy', screen:'Screen Time' },
    emptyTask: '🌸 No tasks yet — add your first one above',
    tabToday: '🌸 Today',
    tabDash:  '📊 Dashboard',
    tabHabits:'🌿 Habits',
    accentColor: '#be185d',
    accentGrad: 'linear-gradient(135deg,#be185d,#9333ea)',
    heroGrad: 'linear-gradient(135deg,#fdf2f8 0%,#faf5ff 50%,#eff6ff 100%)',
    heroTextColor: '#9d174d',
  },
  male: {
    bodyClass: 'theme-male',
    greeting: (name) => `${timeOfDay()}, ${name} 💪`,
    scoreLabel: 'Performance Score',
    aiBtn: '⚡ AI Report',
    insightBtn: '🎯 AI Insights',
    chatGreeting: `Hey! I'm DayBot 🤖 Your AI performance coach. Ask me about productivity, fitness, focus, or anything else. Let's get it!`,
    chatSuggestions: ['How to stay focused?', 'Best workout routine?', 'How to build discipline?', 'Tips to sleep better?'],
    qcardLabels: { tasks:'Tasks', physical:'Training', water:'Hydration', sleep:'Recovery', mood:'Energy & Focus', screen:'Screen Time' },
    emptyTask: '💪 No tasks yet — add your first one above',
    tabToday: '⚡ Today',
    tabDash:  '📈 Performance',
    tabHabits:'🔁 Habits',
    accentColor: '#1d4ed8',
    accentGrad: 'linear-gradient(135deg,#1d4ed8,#0891b2)',
    heroGrad: 'linear-gradient(135deg,#eff6ff 0%,#f0f9ff 50%,#ecfdf5 100%)',
    heroTextColor: '#1e40af',
  },
  other: {
    bodyClass: 'theme-other',
    greeting: (name) => `${timeOfDay()}, ${name} ✨`,
    scoreLabel: 'Daily Score',
    aiBtn: '✨ AI Report',
    insightBtn: '🧠 AI Insights',
    chatGreeting: `Hi! I'm DayBot 👋 I can help with productivity tips, daily life questions, health advice, and more. What's on your mind?`,
    chatSuggestions: ['How to stay focused?', 'Best morning routine?', 'How much water daily?', 'Tips to sleep better?'],
    qcardLabels: { tasks:'Tasks', physical:'Exercise', water:'Water Intake', sleep:'Sleep', mood:'Mood & Energy', screen:'Screen Time' },
    emptyTask: '📋 No tasks yet — add your first one above',
    tabToday: '📋 Today',
    tabDash:  '📈 Dashboard',
    tabHabits:'🔁 Habits',
    accentColor: '#6366f1',
    accentGrad: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    heroGrad: 'linear-gradient(135deg,#f0f4ff 0%,#faf5ff 50%,#f0fdf4 100%)',
    heroTextColor: '#4338ca',
  },
};

function timeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function applyGenderTheme(gender, name) {
  const t = GENDER_THEMES[gender] || GENDER_THEMES.other;

  // Body class for CSS theming
  document.body.classList.add(t.bodyClass);

  // Score hero gradient & text
  const hero = document.querySelector('.score-hero');
  if (hero) {
    hero.style.background = t.heroGrad;
    hero.style.color = t.heroTextColor;
  }

  // Score ring color override via CSS var
  document.documentElement.style.setProperty('--gender-accent', t.accentColor);
  document.documentElement.style.setProperty('--gender-grad', t.accentGrad);

  // Greeting in score grade
  const gradeEl = document.getElementById('scoreGrade');
  if (gradeEl) gradeEl.textContent = t.greeting(name);

  // Button labels
  const aiBtn = document.querySelector('.btn-primary.mt16');
  if (aiBtn) aiBtn.textContent = t.aiBtn;
  const insightBtn = document.querySelector('.btn-secondary.mt16');
  if (insightBtn) insightBtn.textContent = t.insightBtn;

  // Tab labels
  const tabToday = document.querySelector('.tab[data-tab="today"]');
  if (tabToday) tabToday.textContent = t.tabToday;
  const tabDash = document.querySelector('.tab[data-tab="dashboard"]');
  if (tabDash) tabDash.textContent = t.tabDash;
  const tabHabits = document.querySelector('.tab[data-tab="habits"]');
  if (tabHabits) tabHabits.textContent = t.tabHabits;

  // Quick card labels
  const labelMap = {
    'qc-tasks': t.qcardLabels.tasks,
    'qc-physical': t.qcardLabels.physical,
    'qc-water': t.qcardLabels.water,
    'qc-sleep': t.qcardLabels.sleep,
    'qc-mood': t.qcardLabels.mood,
    'qc-screen': t.qcardLabels.screen,
  };
  Object.entries(labelMap).forEach(([id, label]) => {
    const el = document.getElementById(id);
    if (el) {
      const labelEl = el.closest('.qcard')?.querySelector('.qcard-label');
      if (labelEl) labelEl.textContent = label;
    }
  });

  // Chat greeting & suggestions
  const firstBubble = document.querySelector('.chat-msg.bot .chat-bubble');
  if (firstBubble) firstBubble.textContent = t.chatGreeting;
  const suggestions = document.querySelectorAll('.chat-suggestions button');
  t.chatSuggestions.forEach((s, i) => { if (suggestions[i]) suggestions[i].textContent = s; });

  // Store theme for use in other functions
  window._genderTheme = t;
  window._userGender  = gender;
}


// ── State ──────────────────────────────────────────────────────────────────
let currentUid = null;
let tasks   = [];
let metrics = { breaks:0, studyhours:0, physical:0, sleep:0, screen:0, energy:5, mood:0,
                distractions:[], water:0, waterGoal:8, exercises:[], intensity:'moderate',
                sleepQuality:'okay', screenType:'mixed' };
let habits  = [];
let history = {};
const TODAY = new Date().toLocaleDateString('en-CA');

function sk(k) { return `fs_${currentUid}_${k}`; }
async function loadUserData() {
  if (window.fbDb && window.fbGetDoc && window.fbDoc) {
    const dataRef = window.fbDoc(window.fbDb, `users/${currentUid}/daily`, TODAY);
    const docSnap = await window.fbGetDoc(dataRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      tasks = data.tasks || [];
      metrics = Object.assign(metrics, data.metrics || {});
    } else {
      tasks = [];
    }

    const habitsRef = window.fbDoc(window.fbDb, `users/${currentUid}/global`, 'habits');
    const habitsSnap = await window.fbGetDoc(habitsRef);
    if (habitsSnap.exists()) {
      habits = habitsSnap.data().habits || [];
    } else {
      habits = [];
    }

    const historyRef = window.fbDoc(window.fbDb, `users/${currentUid}/global`, 'history');
    const historySnap = await window.fbGetDoc(historyRef);
    if (historySnap.exists()) {
      history = historySnap.data().history || {};
    } else {
      history = {};
    }
  } else {
    // Fallback to localStorage
    tasks   = JSON.parse(localStorage.getItem(sk('tasks_'+TODAY))   || '[]');
    metrics = Object.assign(metrics, JSON.parse(localStorage.getItem(sk('metrics_'+TODAY)) || '{}'));
    habits  = JSON.parse(localStorage.getItem(sk('habits'))          || '[]');
    history = JSON.parse(localStorage.getItem(sk('history'))         || '{}');
  }
}

function saveTasks() {
  if (window.fbDb && window.fbSetDoc && window.fbDoc) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentUid}/daily`, TODAY), { tasks }, { merge: true });
  } else {
    localStorage.setItem(sk('tasks_'+TODAY), JSON.stringify(tasks));
  }
}

function saveMetrics() {
  if (window.fbDb && window.fbSetDoc && window.fbDoc) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentUid}/daily`, TODAY), { metrics }, { merge: true });
  } else {
    localStorage.setItem(sk('metrics_'+TODAY), JSON.stringify(metrics));
  }
  renderScore(); updateQuickCards();
}

function saveHabits() {
  if (window.fbDb && window.fbSetDoc && window.fbDoc) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentUid}/global`, 'habits'), { habits }, { merge: true });
  } else {
    localStorage.setItem(sk('habits'), JSON.stringify(habits));
  }
}

function saveHistory() {
  if (window.fbDb && window.fbSetDoc && window.fbDoc) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentUid}/global`, 'history'), { history }, { merge: true });
  } else {
    localStorage.setItem(sk('history'), JSON.stringify(history));
  }
}

// ── Init ───────────────────────────────────────────────────────────────────
function init() {
  const now = new Date();
  document.getElementById('headerDate').textContent =
    now.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

  // Today header strip
  const dayEl = document.getElementById('todayDayName');
  const dateEl = document.getElementById('todayFullDate');
  if (dayEl) dayEl.textContent = now.toLocaleDateString('en-US',{weekday:'long'});
  if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});

  // Daily quote
  const QUOTES = [
    {text:'The secret of getting ahead is getting started.',author:'Mark Twain'},
    {text:'Small daily improvements are the key to staggering long-term results.',author:'Robin Sharma'},
    {text:'Discipline is choosing between what you want now and what you want most.',author:'Abraham Lincoln'},
    {text:'Focus on being productive instead of busy.',author:'Tim Ferriss'},
    {text:'Success is the sum of small efforts repeated day in and day out.',author:'Robert Collier'},
    {text:'You don\'t have to be great to start, but you have to start to be great.',author:'Zig Ziglar'},
    {text:'The way to get started is to quit talking and begin doing.',author:'Walt Disney'},
  ];
  const q = QUOTES[now.getDate() % QUOTES.length];
  const quoteEl = document.getElementById('todayQuote');
  if (quoteEl) quoteEl.innerHTML = `<span class="tq-text">"${q.text}"</span><span class="tq-author">— ${q.author}</span>`;

  document.getElementById('taskName').addEventListener('keydown', e => { if(e.key==='Enter') addTask(); });
  document.getElementById('chatInput').addEventListener('keydown', e => { if(e.key==='Enter') sendChat(); });

  // Restore UI state
  document.getElementById('val-breaks').textContent     = metrics.breaks;
  document.getElementById('val-studyhours').textContent = metrics.studyhours;
  document.getElementById('val-physical').textContent   = metrics.physical;
  document.getElementById('val-sleep').textContent      = metrics.sleep;
  document.getElementById('val-screen').textContent     = metrics.screen;
  document.getElementById('val-energy').value           = metrics.energy;
  document.getElementById('waterGoalVal').textContent   = metrics.waterGoal;
  updateEnergyLabel();
  if (metrics.mood) highlightMood(metrics.mood);
  metrics.distractions.forEach(v => {
    const el = document.querySelector(`.dtag[data-val="${v}"]`);
    if (el) el.classList.add('active');
  });
  metrics.exercises.forEach(ex => {
    const el = document.querySelector(`.ex-card[data-ex="${ex}"]`);
    if (el) el.classList.add('active');
  });
  if (metrics.intensity) {
    const btn = document.querySelector(`.int-btn[data-val="${metrics.intensity}"]`);
    if (btn) btn.classList.add('active');
  }
  if (metrics.sleepQuality) {
    const btn = document.querySelector(`#sleepQualityBtns .int-btn[data-val="${metrics.sleepQuality}"]`);
    if (btn) btn.classList.add('active');
  }
  updateSleepArc();
  updateWaterVisual();
  updateScreenVisual();

  // Restore sleep time inputs
  if (metrics.bedtime)  { const el=document.getElementById('sleepBedtime');  if(el) el.value=metrics.bedtime; }
  if (metrics.wakeTime) { const el=document.getElementById('sleepWakeTime'); if(el) el.value=metrics.wakeTime; }

  // Restore screen categories
  if (metrics.screenCats) {
    Object.entries(metrics.screenCats).forEach(([cat,val]) => {
      const el = document.getElementById('scat-'+cat);
      if (el) el.textContent = val;
    });
  }

  // Restore mood factors
  if (metrics.moodFactors) {
    Object.entries(metrics.moodFactors).forEach(([factor,val]) => {
      if (val>0) {
        Object.assign(moodFactors, {[factor]:val});
        const btn = document.querySelector(`#mf-${factor} .mf-btn[data-val="${val}"]`);
        if (btn) btn.classList.add('active');
      }
    });
    updateCompositeMood();
  }
  renderAll();
  startLiveTimers();
}

// ── Tabs ───────────────────────────────────────────────────────────────────
window.showTab = function(tab) {
  document.querySelectorAll('.tab-content').forEach(e => e.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(e => e.classList.remove('active'));
  document.getElementById('tab-'+tab).classList.add('active');
  const tabBtn = document.querySelector(`.tab[data-tab="${tab}"]`);
  if (tabBtn) tabBtn.classList.add('active');
  if (tab==='dashboard') renderDashboard();
  if (tab==='history')   renderHistory();
  if (tab==='habits')    renderHabits();
  if (tab==='community') renderCommunity();
};

// ── Popups ─────────────────────────────────────────────────────────────────
window.openPopup = function(id) {
  document.getElementById('popupOverlay').classList.add('active');
  document.getElementById('popup-'+id).classList.add('active');
  if (id==='tasks') renderTasks();
};
window.closePopup = function() {
  document.getElementById('popupOverlay').classList.remove('active');
  document.querySelectorAll('.popup').forEach(p => p.classList.remove('active'));
};
window.openInsightPanel = function() {
  renderInsightPanel();
  document.getElementById('popupOverlay').classList.add('active');
  document.getElementById('popup-insights').classList.add('active');
};

// ── Tasks ──────────────────────────────────────────────────────────────────
let taskTimerInterval = null;

window.addTask = function() {
  const name = document.getElementById('taskName').value.trim();
  if (!name) {
    document.getElementById('taskName').classList.add('input-error');
    setTimeout(()=>document.getElementById('taskName').classList.remove('input-error'),1000);
    return;
  }
  tasks.push({
    id: Date.now(),
    name,
    cat:      document.getElementById('taskCat').value,
    priority: document.getElementById('taskPri').value,
    duration: parseInt(document.getElementById('taskDur').value) || 30,
    completed: false,
    startedAt:   null,
    completedAt: null
  });
  saveTasks(); renderAll();
  document.getElementById('taskName').value = '';
  document.getElementById('taskDur').value  = '';
};

// Start the task timer
window.startTask = function(id) {
  const t = tasks.find(t => t.id === id);
  if (!t || t.startedAt || t.completed) return;
  t.startedAt = Date.now();
  saveTasks(); renderAll();
  startLiveTimers();
  showToast('⏱ Timer started for "' + t.name + '"');
};

// Mark complete — records completedAt and calculates result
window.toggleTask = function(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;

  if (!t.completed) {
    // Completing the task
    t.completed    = true;
    t.completedAt  = Date.now();
    if (!t.startedAt) t.startedAt = t.completedAt; // fallback if timer wasn't started

    const actualMins   = Math.round((t.completedAt - t.startedAt) / 60000);
    const estimatedMins = t.duration;

    if (actualMins <= estimatedMins) {
      showToast('✅ Task done on time! 🎉');
    } else {
      const over = actualMins - estimatedMins;
      showToast(`⚠️ Task done ${over} min over estimate`);
    }
  } else {
    // Uncompleting — reset timer data
    t.completed   = false;
    t.completedAt = null;
    t.startedAt   = null;
  }

  saveTasks(); renderAll();
  startLiveTimers();
};

window.deleteTask = function(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks(); renderAll();
};

// Live countdown ticker — updates every second for in-progress tasks
function startLiveTimers() {
  if (taskTimerInterval) clearInterval(taskTimerInterval);
  const hasActive = tasks.some(t => t.startedAt && !t.completed);
  if (!hasActive) return;
  taskTimerInterval = setInterval(() => {
    tasks.forEach(t => {
      if (!t.startedAt || t.completed) return;
      const el = document.getElementById('timer-' + t.id);
      if (el) el.textContent = getTimerLabel(t);
    });
  }, 1000);
}

function getTimerLabel(t) {
  if (!t.startedAt) return '';
  const ref  = t.completed ? t.completedAt : Date.now();
  const elapsed = Math.floor((ref - t.startedAt) / 1000); // seconds
  const mins    = Math.floor(elapsed / 60);
  const secs    = elapsed % 60;
  const estimated = t.duration * 60;
  const remaining = estimated - elapsed;

  if (t.completed) {
    const actualMins = Math.round(elapsed / 60);
    if (actualMins <= t.duration) return `✅ Done in ${actualMins}m (est. ${t.duration}m)`;
    return `⚠️ Done in ${actualMins}m (+${actualMins - t.duration}m over)`;
  }

  if (remaining > 0) {
    const rm = Math.floor(remaining / 60);
    const rs = remaining % 60;
    return `⏱ ${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')} · ${rm}m ${rs}s left`;
  } else {
    const over = Math.abs(remaining);
    const om = Math.floor(over / 60);
    const os = over % 60;
    return `🔴 ${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')} · ${om}m ${os}s over`;
  }
}

function getTimerBadgeClass(t) {
  if (!t.startedAt && !t.completed) return 'timer-badge-idle';
  if (t.completed) {
    const elapsed = Math.round((t.completedAt - t.startedAt) / 60000);
    return elapsed <= t.duration ? 'timer-badge-success' : 'timer-badge-over';
  }
  const elapsed = (Date.now() - t.startedAt) / 1000;
  return elapsed <= t.duration * 60 ? 'timer-badge-running' : 'timer-badge-over';
}

// ── Physical Activity — MET-based calorie calculator ──────────────────────
const MET_VALUES = { running:9.8, gym:6.0, yoga:3.0, cycling:8.0, swimming:8.3, walking:3.5, sports:7.0, hiit:12.0, dance:5.5 };
const INTENSITY_MULT = { light:0.7, moderate:1.0, intense:1.35 };

window.toggleExercise = function(el) {
  el.classList.toggle('active');
  metrics.exercises = [...document.querySelectorAll('.ex-card.active')].map(e=>e.dataset.ex);
  saveMetrics(); updatePhysicalScorePreview(); updateCalories();
};

window.setIntensity = function(btn) {
  document.querySelectorAll('#intensityBtns .int-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  metrics.intensity = btn.dataset.val;
  saveMetrics(); updatePhysicalScorePreview(); updateCalories();
};

window.updateCalories = function() {
  const exercises = metrics.exercises || [];
  const duration  = parseFloat(metrics.physical) || 0;
  const intensity = metrics.intensity || 'moderate';
  const mult      = INTENSITY_MULT[intensity] || 1;
  const weight    = parseFloat(document.getElementById('physBodyWeight')?.value) || 70;

  // Average MET of selected exercises
  const avgMet = exercises.length
    ? exercises.reduce((s,ex) => s + (MET_VALUES[ex]||5), 0) / exercises.length
    : 0;

  const adjustedMet = avgMet * mult;
  // Calories = MET × weight(kg) × duration(h)
  const calories = Math.round(adjustedMet * weight * (duration/60));

  // Update display
  const calVal = document.getElementById('calVal');
  if (calVal) calVal.textContent = calories;
  const calMet = document.getElementById('calMet');
  if (calMet) calMet.textContent = adjustedMet.toFixed(1);
  const calDur = document.getElementById('calDuration');
  if (calDur) calDur.textContent = duration + 'm';
  const calInt = document.getElementById('calIntensityLabel');
  if (calInt) calInt.textContent = intensity.charAt(0).toUpperCase()+intensity.slice(1);

  // Ring — goal 300 kcal
  const ring = document.getElementById('calRing');
  if (ring) ring.style.strokeDashoffset = 264 - Math.min(264, (calories/300)*264);

  // Store calories
  metrics.caloriesBurned = calories;
  saveMetrics();

  // WHO weekly goal (150 min moderate / 75 min vigorous per week)
  updateWHOGoal(duration, intensity);
};

function updateWHOGoal(todayMins, intensity) {
  const el = document.getElementById('whoGoalBar');
  if (!el) return;
  // Convert to moderate-equivalent minutes
  const modMins = intensity === 'intense' ? todayMins * 2 : todayMins;
  const weekGoal = 150; // WHO recommendation
  const pct = Math.min(100, Math.round((modMins/weekGoal)*100));
  const color = pct>=100?'#10b981':pct>=50?'#f59e0b':'#6366f1';
  el.innerHTML = `
    <div class="who-goal-label">🏥 WHO Weekly Goal Progress (today's contribution)</div>
    <div class="who-goal-track"><div class="who-goal-fill" style="width:${pct}%;background:${color}"></div></div>
    <div class="who-goal-note">${modMins} / ${weekGoal} moderate-equivalent mins · ${pct}% of weekly target</div>`;
}

function updatePhysicalScorePreview() {
  const s = calcPhysicalScore();
  const el = document.getElementById('physicalScorePreview');
  if (el) el.innerHTML = `<span class="psp-icon">💪</span> Exercise score: <strong>${s} / 20 pts</strong>`;
}


// ── Water ──────────────────────────────────────────────────────────────────
window.addWater = function(n) {
  metrics.water = Math.max(0, Math.min(20, (metrics.water||0)+n));
  saveMetrics(); updateWaterVisual();
};
window.changeWaterGoal = function(n) {
  metrics.waterGoal = Math.max(1, Math.min(20, (metrics.waterGoal||8)+n));
  document.getElementById('waterGoalVal').textContent = metrics.waterGoal;
  saveMetrics(); updateWaterVisual();
};
function updateWaterVisual() {
  const w = metrics.water||0, g = metrics.waterGoal||8;
  const el = document.getElementById('waterVisual');
  const gt = document.getElementById('waterGoalText');
  const wi = document.getElementById('waterInsight');
  if (!el) return;
  let html = '';
  for (let i=0;i<g;i++) html += `<div class="water-glass ${i<w?'filled':''}">💧</div>`;
  el.innerHTML = html;
  if (gt) gt.textContent = `${w} / ${g} glasses today`;
  if (wi) wi.textContent = w>=g ? '✅ Hydration goal reached! Great job.' : w>=g*0.75 ? '💧 Almost there — just a bit more!' : w>=g*0.5 ? '⚠️ Halfway — keep drinking water.' : '🚨 Low hydration — drink more water for better focus.';
  document.getElementById('qc-water').textContent = `${w} glasses`;
}

// ── Sleep — Smart Duration Calculator ─────────────────────────────────────
window.stepSleep = function(d) {
  metrics.sleep = Math.max(0, Math.min(24, parseFloat(metrics.sleep||0)+d));
  document.getElementById('val-sleep').textContent = metrics.sleep;
  saveMetrics(); updateSleepArc();
};

window.calcSleepDuration = function() {
  const bed  = document.getElementById('sleepBedtime')?.value;
  const wake = document.getElementById('sleepWakeTime')?.value;
  if (!bed || !wake) return;

  const [bh,bm] = bed.split(':').map(Number);
  const [wh,wm] = wake.split(':').map(Number);
  let bedMins  = bh*60+bm;
  let wakeMins = wh*60+wm;
  if (wakeMins <= bedMins) wakeMins += 24*60; // crosses midnight
  const totalMins = wakeMins - bedMins;
  const hours = totalMins/60;

  metrics.sleep    = Math.round(hours*10)/10;
  metrics.bedtime  = bed;
  metrics.wakeTime = wake;

  document.getElementById('val-sleep').textContent = metrics.sleep;

  // Display hours + minutes
  const h = Math.floor(hours), m = Math.round((hours-h)*60);
  const calcEl = document.getElementById('sleepCalcHours');
  if (calcEl) calcEl.textContent = `${h}h ${m}m`;

  // Sleep cycles (each ~90 min)
  const cycles = Math.floor(totalMins / 90);
  const cyclesEl = document.getElementById('sleepCyclesVal');
  if (cyclesEl) cyclesEl.textContent = cycles;

  // Optimal wake times from bedtime (multiples of 90 min + 15 min to fall asleep)
  const fallAsleepMins = 15;
  const optimalEl = document.getElementById('sleepOptimalTimes');
  if (optimalEl) {
    const optTimes = [4,5,6].map(c => {
      const wakeMin = (bedMins + fallAsleepMins + c*90) % (24*60);
      const wh2 = Math.floor(wakeMin/60);
      const wm2 = wakeMin%60;
      const ampm = wh2>=12?'PM':'AM';
      const h12  = wh2%12||12;
      return `<span class="opt-time">${h12}:${String(wm2).padStart(2,'0')} ${ampm} (${c} cycles)</span>`;
    });
    optimalEl.innerHTML = `<div class="opt-label">⏰ Optimal wake times from ${bed}</div><div class="opt-times-row">${optTimes.join('')}</div>`;
  }

  // Sleep debt
  const debt = 8 - hours;
  const debtEl = document.getElementById('sleepDebtBar');
  if (debtEl) {
    if (debt > 0) {
      debtEl.innerHTML = `<div class="sleep-debt-label">😴 Sleep debt: <strong>${Math.abs(debt).toFixed(1)}h</strong> below 8h target</div><div class="sleep-debt-track"><div class="sleep-debt-fill" style="width:${Math.min(100,(debt/4)*100)}%;background:#ef4444"></div></div>`;
    } else {
      debtEl.innerHTML = `<div class="sleep-debt-label">✅ <strong>${Math.abs(debt).toFixed(1)}h</strong> above 8h target — excellent!</div><div class="sleep-debt-track"><div class="sleep-debt-fill" style="width:100%;background:#10b981"></div></div>`;
    }
  }

  saveMetrics(); updateSleepArc();
};

window.setSleepQuality = function(btn) {
  document.querySelectorAll('#sleepQualityBtns .int-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  metrics.sleepQuality = btn.dataset.val;
  saveMetrics(); updateSleepInsight();
};

function updateSleepArc() {
  const h = parseFloat(metrics.sleep)||0;
  const pct = Math.min(1, h/10);
  const fill = document.getElementById('sleepArcFill');
  const val  = document.getElementById('sleepArcVal');
  if (fill) { fill.style.strokeDashoffset = 251-(pct*251); fill.style.stroke = h>=7?'#10b981':h>=5?'#f59e0b':'#ef4444'; }
  if (val)  val.textContent = h+'h';
  document.getElementById('qc-sleep').textContent = h ? h+'h' : '— hrs';
  updateSleepInsight();
}

function updateSleepInsight() {
  const h = parseFloat(metrics.sleep)||0;
  const el = document.getElementById('sleepInsight');
  if (!el) return;
  if (h>=8) el.textContent = '🌟 Excellent sleep! You\'re set for peak performance.';
  else if (h>=7) el.textContent = '✅ Good sleep. 7–9 hours is the sweet spot.';
  else if (h>=5) el.textContent = '⚠️ Slightly low. Try to get 7+ hours tonight.';
  else if (h>0)  el.textContent = '🚨 Sleep deprivation hurts focus and mood. Prioritize rest.';
  else el.textContent = 'Log your sleep to get insights.';
}

// ── Water — ml tracking with glass sizes ──────────────────────────────────
let selectedGlassMl = 250; // default medium glass

window.selectGlassSize = function(el) {
  document.querySelectorAll('.glass-size-card').forEach(c=>c.classList.remove('active'));
  el.classList.add('active');
  selectedGlassMl = parseInt(el.dataset.ml);
};

window.addWaterMl = function(glasses) {
  const mlToAdd = glasses * selectedGlassMl;
  metrics.waterMl = Math.max(0, (metrics.waterMl||0) + mlToAdd);
  metrics.water   = Math.round(metrics.waterMl / selectedGlassMl);
  saveMetrics(); updateWaterVisual();
};

window.addCustomMl = function() {
  const input = document.getElementById('customMlInput');
  const ml = parseInt(input.value);
  if (!ml || ml<=0) return;
  metrics.waterMl = (metrics.waterMl||0) + ml;
  metrics.water   = Math.round(metrics.waterMl / selectedGlassMl);
  input.value = '';
  saveMetrics(); updateWaterVisual();
};

window.addWater = function(n) { addWaterMl(n); }; // backward compat

window.changeWaterGoal = function(n) {
  metrics.waterGoal = Math.max(1, Math.min(20, (metrics.waterGoal||8)+n));
  document.getElementById('waterGoalVal').textContent = metrics.waterGoal;
  const goalMlEl = document.getElementById('waterGoalMl');
  if (goalMlEl) goalMlEl.textContent = metrics.waterGoal * selectedGlassMl;
  saveMetrics(); updateWaterVisual();
};

// Body-weight based water goal (35 ml per kg)
window.calcWaterByWeight = function() {
  const kg = parseFloat(document.getElementById('bodyWeightInput')?.value);
  if (!kg || kg < 30) { showToast('Enter a valid weight (30–200 kg)'); return; }
  const recommendedMl = Math.round(kg * 35);
  const glasses = Math.round(recommendedMl / selectedGlassMl);
  metrics.waterGoal = glasses;
  metrics.waterGoalMl = recommendedMl;
  const gv = document.getElementById('waterGoalVal');
  if (gv) gv.textContent = glasses;
  const gml = document.getElementById('waterGoalMl');
  if (gml) gml.textContent = recommendedMl;
  saveMetrics(); updateWaterVisual();
  showToast(`Goal set: ${recommendedMl}ml (${glasses} glasses) for ${kg}kg 💧`);
};

function updateWaterVisual() {
  const ml   = metrics.waterMl || (metrics.water||0)*selectedGlassMl;
  const goalMl = metrics.waterGoalMl || (metrics.waterGoal||8) * selectedGlassMl;
  const pct  = Math.min(100, Math.round((ml/goalMl)*100));
  const glasses = Math.round(ml/selectedGlassMl);
  const remaining = Math.max(0, goalMl - ml);

  // ml ring
  const ring = document.getElementById('waterMlRing');
  if (ring) ring.style.strokeDashoffset = 314 - (pct/100)*314;
  const mlVal = document.getElementById('waterMlVal');
  if (mlVal) mlVal.textContent = ml;
  const mlGoal = document.getElementById('waterMlGoal');
  if (mlGoal) mlGoal.textContent = `Goal: ${goalMl} ml`;
  const mlPct = document.getElementById('waterMlPct');
  if (mlPct) mlPct.textContent = `${pct}% of daily goal`;
  const mlGlasses = document.getElementById('waterMlGlasses');
  if (mlGlasses) mlGlasses.textContent = `${glasses} glasses`;
  const mlRemain = document.getElementById('waterMlRemain');
  if (mlRemain && remaining > 0) mlRemain.textContent = `${remaining}ml remaining`;
  else if (mlRemain) mlRemain.textContent = '✅ Goal reached!';

  // Hourly guide
  const hourlyEl = document.getElementById('waterHourlyGuide');
  if (hourlyEl && goalMl > 0) {
    const now = new Date();
    const hoursLeft = Math.max(1, 22 - now.getHours()); // assume day ends at 10pm
    const mlPerHour = remaining > 0 ? Math.round(remaining / hoursLeft) : 0;
    if (remaining > 0) {
      hourlyEl.innerHTML = `<div class="hourly-guide-text">⏰ Drink ~<strong>${mlPerHour}ml</strong> per hour for the next ${hoursLeft}h to reach your goal</div>`;
    } else {
      hourlyEl.innerHTML = `<div class="hourly-guide-text" style="color:#065f46">🎉 Daily goal achieved! Great hydration today.</div>`;
    }
  }

  // Quick card
  document.getElementById('qc-water').textContent = `${glasses} glasses`;

  // Insight
  const wi = document.getElementById('waterInsight');
  if (wi) {
    if (pct>=100) wi.textContent = '✅ Hydration goal reached! Proper hydration boosts focus by up to 14%.';
    else if (pct>=75) wi.textContent = `💧 Almost there — just ${remaining}ml more to hit your goal!`;
    else if (pct>=50) wi.textContent = '⚠️ Halfway — keep drinking. Dehydration reduces cognitive performance.';
    else wi.textContent = '🚨 Low hydration — drink a glass now to improve focus and energy.';
  }
}

// ── Screen Time — Category breakdown ──────────────────────────────────────
window.stepScreenCat = function(cat, delta) {
  if (!metrics.screenCats) metrics.screenCats = {};
  metrics.screenCats[cat] = Math.max(0, Math.min(16, (metrics.screenCats[cat]||0)+delta));
  const el = document.getElementById('scat-'+cat);
  if (el) el.textContent = metrics.screenCats[cat];
  // Recalculate total
  metrics.screen = Object.values(metrics.screenCats).reduce((s,v)=>s+v,0);
  saveMetrics(); updateScreenVisual();
};

window.stepScreen = function(d) {
  metrics.screen = Math.max(0, Math.min(24, parseFloat(metrics.screen||0)+d));
  saveMetrics(); updateScreenVisual();
};

window.setScreenType = function(btn) {
  btn.closest('.intensity-btns').querySelectorAll('.int-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  metrics.screenType = btn.dataset.val;
  saveMetrics(); updateScreenVisual();
};

function updateScreenVisual() {
  const cats = metrics.screenCats || {};
  const total = parseFloat(metrics.screen)||0;
  const productive = (cats.work||0) + (cats.reading||0);
  const leisure    = (cats.social||0) + (cats.entertainment||0) + (cats.messaging||0);
  const prodPct    = total > 0 ? Math.round((productive/total)*100) : 0;

  // Total display
  const td = document.getElementById('screenTotalDisplay');
  if (td) {
    const color = total<=4?'#10b981':total<=7?'#f59e0b':'#ef4444';
    td.innerHTML = `
      <div class="screen-total-row">
        <div class="screen-total-val" style="color:${color}">${total}h</div>
        <div class="screen-total-info">
          <div class="screen-total-label">Total Screen Time</div>
          <div class="screen-prod-pct">${prodPct}% productive · ${100-prodPct}% leisure</div>
        </div>
      </div>
      <div class="screen-total-bar-wrap">
        <div class="screen-prod-bar" style="width:${prodPct}%"></div>
      </div>`;
  }

  // Category bars
  const maxCat = Math.max(...Object.values(cats), 1);
  Object.keys(cats).forEach(cat => {
    const bar = document.getElementById('scbar-'+cat);
    if (bar) bar.style.width = Math.round((cats[cat]/maxCat)*100)+'%';
  });

  // Insight
  const si = document.getElementById('screenInsight');
  if (si) {
    if (total<=3) si.textContent = '✅ Low screen time — great for mental health and sleep quality.';
    else if (total<=6) si.textContent = `👍 Moderate use. ${prodPct}% productive. Take regular eye breaks (20-20-20 rule).`;
    else if (total<=9) si.textContent = '⚠️ High screen time. Consider a 30-min screen-free break.';
    else si.textContent = '🚨 Very high screen time. This significantly impacts sleep and focus.';
  }

  document.getElementById('qc-screen').textContent = total ? total+'h' : '— hrs';
}

// ── Mood — Multi-factor composite detection ────────────────────────────────
const moodFactors = { energy:0, stress:0, focus:0, emotion:0 };

window.setMoodFactor = function(factor, val, btn) {
  moodFactors[factor] = val;
  // Highlight button
  btn.closest('.mf-scale').querySelectorAll('.mf-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  updateCompositeMood();
};

function updateCompositeMood() {
  const filled = Object.values(moodFactors).filter(v=>v>0).length;
  if (filled === 0) return;

  const avg = Object.values(moodFactors).filter(v=>v>0).reduce((a,b)=>a+b,0) / filled;
  const score = Math.round(avg*20); // 0–100

  const scoreEl = document.getElementById('mcdScore');
  const labelEl = document.getElementById('mcdLabel');
  const emojiEl = document.getElementById('mcdEmoji');

  if (scoreEl) scoreEl.textContent = score;

  let label='', emoji='', color='';
  if (score>=80) { label='Excellent'; emoji='🤩'; color='#10b981'; }
  else if (score>=65) { label='Good'; emoji='😄'; color='#6366f1'; }
  else if (score>=50) { label='Okay'; emoji='🙂'; color='#f59e0b'; }
  else if (score>=35) { label='Low'; emoji='😐'; color='#f97316'; }
  else { label='Poor'; emoji='😞'; color='#ef4444'; }

  if (labelEl) { labelEl.textContent = label+' Mood'; labelEl.style.color = color; }
  if (emojiEl) emojiEl.textContent = emoji;
  if (scoreEl) scoreEl.style.color = color;

  // Auto-set overall mood based on composite
  const moodVal = score>=80?5:score>=65?4:score>=50?3:score>=35?2:1;
  metrics.mood = moodVal;
  metrics.moodFactors = {...moodFactors};
  metrics.moodScore = score;
  highlightMood(moodVal);
  const labels = ['','Terrible','Bad','Okay','Good','Amazing'];
  document.getElementById('qc-mood').textContent = labels[moodVal]||'—';
  saveMetrics();
}

window.pickMood = function(val) {
  metrics.mood = val;
  highlightMood(val);
  saveMetrics();
  const labels = ['','Terrible','Bad','Okay','Good','Amazing'];
  document.getElementById('qc-mood').textContent = labels[val]||'—';
};

function highlightMood(val) {
  document.querySelectorAll('#moodBigPicker .mood-opt').forEach(el => el.classList.toggle('active', parseInt(el.dataset.val)===val));
}

window.updateEnergyLabel = function() {
  const v = document.getElementById('val-energy').value;
  document.getElementById('energyLabel').textContent = v+'/10';
  metrics.energy = parseInt(v);
};

window.stepStudy = function(d) {
  metrics.studyhours = Math.max(0, Math.min(24, parseFloat(metrics.studyhours||0)+d));
  document.getElementById('val-studyhours').textContent = metrics.studyhours;
  saveMetrics();
};
window.stepMetric = function(key, delta) {
  metrics[key] = Math.max(0, (parseFloat(metrics[key])||0)+delta);
  const el = document.getElementById('val-'+key);
  if (el) el.textContent = metrics[key];
  saveMetrics();
};
window.toggleDistraction = function(el) {
  el.classList.toggle('active');
  metrics.distractions = [...document.querySelectorAll('.dtag.active')].map(e=>e.dataset.val);
  saveMetrics();
};
window.saveMetrics = saveMetrics;

// ── Scoring Engine ─────────────────────────────────────────────────────────
const WEIGHTS = { high:15, medium:10, low:5 };
const CAT_COLORS = { work:'#6366f1',study:'#8b5cf6',health:'#10b981',personal:'#f59e0b',creative:'#ec4899',social:'#06b6d4' };
const EXERCISE_PTS = { running:8,gym:9,yoga:7,cycling:8,swimming:9,walking:5,sports:8,hiit:10,dance:7 };
const GRADES = [
  {min:90,label:'🚀 Outstanding',color:'#10b981'},
  {min:75,label:'⚡ Excellent',  color:'#6366f1'},
  {min:60,label:'✅ Good',       color:'#3b82f6'},
  {min:40,label:'📈 Average',    color:'#f59e0b'},
  {min:20,label:'💪 Keep Going', color:'#f97316'},
  {min:0, label:'🌱 Just Started',color:'#94a3b8'},
];

function calcPhysicalScore() {
  const exPts = (metrics.exercises||[]).reduce((s,ex)=>s+(EXERCISE_PTS[ex]||5),0);
  const durPts = Math.min(10, Math.round((parseFloat(metrics.physical)||0)/30)*3);
  const intMult = {light:0.7,moderate:1,intense:1.3}[metrics.intensity||'moderate'];
  return Math.min(20, Math.round((exPts * 0.5 + durPts) * intMult));
}

function calcScore() {
  const done = tasks.filter(t=>t.completed);
  if (!done.length) return {total:0,factors:{},breakdown:{}};

  const completionScore = Math.round((done.length/Math.max(tasks.length,1))*25);
  const maxPri  = tasks.reduce((s,t)=>s+WEIGHTS[t.priority],0);
  const earnPri = done.reduce((s,t)=>s+WEIGHTS[t.priority],0);
  const priorityScore = maxPri>0 ? Math.round((earnPri/maxPri)*20) : 0;

  const studyHrs = parseFloat(metrics.studyhours)||0;
  const taskMins = done.reduce((s,t)=>s+t.duration,0);
  const focusScore = Math.min(20, Math.round(((studyHrs+taskMins/60)/6)*20));

  const sleep = parseFloat(metrics.sleep)||0;
  const sleepScore = sleep>=7?10:Math.round((sleep/7)*10);
  const physicalScore = calcPhysicalScore();
  const healthScore = Math.min(20, sleepScore + Math.round(physicalScore/2));

  const uniqueCats = new Set(done.map(t=>t.cat)).size;
  const diversityScore = Math.min(10, uniqueCats*3);

  // Water score (5 pts)
  const waterPct = Math.min(1,(metrics.water||0)/(metrics.waterGoal||8));
  const waterScore = Math.round(waterPct*5);

  // Distraction penalty
  const distractionPenalty = Math.min(10, (metrics.distractions||[]).length*2);

  // Screen penalty
  const screenH = parseFloat(metrics.screen)||0;
  const screenPenalty = screenH>8 ? Math.round((screenH-8)*1.5) : 0;

  const total = Math.min(100,Math.max(0,
    completionScore+priorityScore+focusScore+healthScore+diversityScore+waterScore-distractionPenalty-screenPenalty
  ));

  const breakdown = {};
  [...new Set(tasks.map(t=>t.cat))].forEach(cat=>{
    const catDone=tasks.filter(t=>t.cat===cat&&t.completed).length;
    const catAll=tasks.filter(t=>t.cat===cat).length;
    breakdown[cat]=Math.round((catDone/catAll)*100);
  });

  return {total,factors:{completionScore,priorityScore,focusScore,healthScore,diversityScore,waterScore,distractionPenalty,screenPenalty},breakdown,totalMins:taskMins};
}

// ── AI Report ──────────────────────────────────────────────────────────────
window.runAI = function() {
  const {total,factors,breakdown} = calcScore();
  const done    = tasks.filter(t=>t.completed);
  const pending = tasks.filter(t=>!t.completed);
  const grade   = GRADES.find(g=>total>=g.min);

  history[TODAY] = {score:total,taskCount:tasks.length,doneCount:done.length,metrics:{...metrics}};
  saveHistory();

  const report  = document.getElementById('aiReport');
  const content = document.getElementById('aiContent');
  report.style.display = 'block';

  const insights = [
    {icon:'🎯',title:`Day Score: ${total}/100 — ${grade.label}`,text:overallText(total)},
    {icon:'📋',title:`Productivity: ${factors.completionScore||0}/25`,text:`${done.length} of ${tasks.length} tasks done. ${pending.length?pending.length+' still pending.':'All done!'}`},
    {icon:'⏱',title:`Focus: ${factors.focusScore||0}/20`,text:focusText(parseFloat(metrics.studyhours)||0,done.reduce((s,t)=>s+t.duration,0))},
    {icon:'💚',title:`Health: ${factors.healthScore||0}/20`,text:healthText(parseFloat(metrics.sleep)||0,parseFloat(metrics.physical)||0,metrics.exercises||[])},
    {icon:'💧',title:`Hydration: ${factors.waterScore||0}/5`,text:waterText(metrics.water||0,metrics.waterGoal||8)},
    {icon:'💡',title:'AI Recommendation',text:getRecommendation(total,factors,pending,metrics)},
    {icon:'🌟',title:'Counseling Note',text:counselingNote(total,metrics)},
  ];

  if ((metrics.distractions||[]).length) {
    insights.splice(5,0,{icon:'⚠️',title:`Distractions: −${factors.distractionPenalty} pts`,text:`Flagged: ${metrics.distractions.join(', ')}. Try blocking these tomorrow.`});
  }

  let html = insights.map(i=>`
    <div class="ai-insight">
      <div class="ai-insight-icon">${i.icon}</div>
      <div><div class="ai-insight-title">${i.title}</div><div class="ai-insight-text">${i.text}</div></div>
    </div>`).join('');

  if (Object.keys(breakdown).length) {
    html += `<div class="ai-cat-section"><div class="ai-insight-title" style="margin-bottom:12px">📂 Category Performance</div>`;
    html += Object.entries(breakdown).map(([cat,pct])=>`
      <div class="cat-bar-row">
        <span class="cat-bar-label">${cat}</span>
        <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%;background:${CAT_COLORS[cat]||'#6366f1'}"></div></div>
        <span class="cat-bar-val">${pct}%</span>
      </div>`).join('');
    html += '</div>';
  }
  content.innerHTML = html;
};

// ── AI Insights Panel ──────────────────────────────────────────────────────
function renderInsightPanel() {
  const {total,factors} = calcScore();
  const grade = GRADES.find(g=>total>=g.min);
  const session = JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
  const name = session?.name?.split(' ')[0] || 'there';

  const weekScores = getLast7Days().map(d=>d.score).filter(s=>s>0);
  const avg = weekScores.length ? Math.round(weekScores.reduce((a,b)=>a+b,0)/weekScores.length) : 0;
  const trend = weekScores.length>=2 ? (weekScores[weekScores.length-1]>weekScores[0]?'📈 improving':'📉 declining') : '—';

  document.getElementById('insightPanelContent').innerHTML = `
    <div class="insight-greeting">Hey ${name}! Here's your personalized AI analysis 🧠</div>

    <div class="insight-block">
      <div class="insight-block-title">📊 Today's Performance</div>
      <div class="insight-score-big" style="color:${grade.color}">${total}<span>/100</span></div>
      <div class="insight-grade">${grade.label}</div>
      <p class="insight-text">${overallText(total)}</p>
    </div>

    <div class="insight-block">
      <div class="insight-block-title">📈 Weekly Trend</div>
      <p class="insight-text">7-day average: <strong>${avg}</strong> · Trend: <strong>${trend}</strong></p>
      <p class="insight-text">${weeklyInsight(avg,trend)}</p>
    </div>

    <div class="insight-block">
      <div class="insight-block-title">💪 Strength Areas</div>
      <p class="insight-text">${strengthInsight(factors)}</p>
    </div>

    <div class="insight-block">
      <div class="insight-block-title">🎯 Areas to Improve</div>
      <p class="insight-text">${weakInsight(factors)}</p>
    </div>

    <div class="insight-block counseling">
      <div class="insight-block-title">💬 Personal Counseling</div>
      <p class="insight-text">${counselingNote(total,metrics)}</p>
    </div>

    <div class="insight-block">
      <div class="insight-block-title">🗓️ Tomorrow's Action Plan</div>
      <ul class="insight-list">${actionPlan(total,factors,metrics).map(a=>`<li>${a}</li>`).join('')}</ul>
    </div>
  `;
}

function weeklyInsight(avg,trend) {
  if (avg>=80) return "You're consistently performing at a high level. Keep the momentum going!";
  if (avg>=60) return "Solid week overall. A few tweaks to your routine could push you into the excellent range.";
  if (avg>=40) return "You're building consistency. Focus on completing high-priority tasks first each day.";
  return "Every day is a fresh start. Small improvements compound into big results over time.";
}
function strengthInsight(f) {
  if (!f||!Object.keys(f).length) return "Complete tasks and log activities to see your strengths.";
  const sorted = Object.entries(f).filter(([k])=>!k.includes('Penalty')&&!k.includes('penalty')).sort((a,b)=>b[1]-a[1]);
  const top = sorted.slice(0,2).map(([k,v])=>`${k.replace('Score','').replace(/([A-Z])/g,' $1').trim()} (${v} pts)`);
  return `Your strongest areas today: ${top.join(' and ')}. These are your productivity pillars — keep building on them.`;
}
function weakInsight(f) {
  if (!f||!Object.keys(f).length) return "Log your daily activities to identify weak areas.";
  const sorted = Object.entries(f).filter(([k])=>!k.includes('Penalty')&&!k.includes('penalty')).sort((a,b)=>a[1]-b[1]);
  const weak = sorted[0];
  return `Your lowest area is ${weak[0].replace('Score','').replace(/([A-Z])/g,' $1').trim()} with ${weak[1]} points. Focus here tomorrow for the biggest score improvement.`;
}
function actionPlan(score,f,m) {
  const plan = [];
  const pending = tasks.filter(t=>!t.completed&&t.priority==='high');
  if (pending.length) plan.push(`✅ Complete ${pending.length} high-priority pending task(s) first thing.`);
  if ((parseFloat(m.sleep)||0)<7) plan.push('😴 Sleep 7-8 hours tonight for better cognitive performance.');
  if ((m.water||0)<(m.waterGoal||8)) plan.push(`💧 Drink ${(m.waterGoal||8)-(m.water||0)} more glasses of water.`);
  if (!(m.exercises||[]).length) plan.push('🏃 Add at least 20-30 mins of physical activity.');
  if ((m.distractions||[]).length>1) plan.push('📵 Reduce distractions — try a focus timer or app blocker.');
  if (score>=85) plan.push('🚀 You\'re at peak level — consider increasing your daily task targets.');
  if (!plan.length) plan.push('🌟 You\'re doing great! Keep your current routine and stay consistent.');
  return plan;
}

// ── Text Generators ────────────────────────────────────────────────────────
function overallText(s) {
  if (s>=90) return "Exceptional day! You nailed priorities, stayed focused, and maintained great health habits. This is peak performance.";
  if (s>=75) return "Strong performance today. Well-balanced day with great task completion and focus time.";
  if (s>=60) return "Solid day. You made real progress. A bit more focus time or sleep could push you higher.";
  if (s>=40) return "Decent effort. Try tackling high-priority tasks first and reducing distractions tomorrow.";
  if (s>=20) return "You showed up, and that matters. Tomorrow, commit to just 3 tasks and finish them before adding more.";
  return "Every great streak starts with day one. Log your activities and complete tasks to see your score grow.";
}
function focusText(hrs,mins) {
  const t=hrs+mins/60;
  if (t>=6) return `${t.toFixed(1)}h of focused work. Excellent deep work session!`;
  if (t>=4) return `${t.toFixed(1)}h focused — the sweet spot for cognitive performance.`;
  if (t>=2) return `${t.toFixed(1)}h focused. Good start — aim for 4+ hours tomorrow.`;
  return `${t.toFixed(1)}h focused. Try 2-3 focused blocks of 50 minutes each.`;
}
function healthText(sleep,physical,exercises) {
  const parts=[];
  if (sleep>=8) parts.push("Great sleep (8+ hrs).");
  else if (sleep>=7) parts.push("Good sleep (7 hrs).");
  else if (sleep>0) parts.push(`Sleep: ${sleep}h — aim for 7-8 hrs.`);
  else parts.push("No sleep logged.");
  if (exercises&&exercises.length) parts.push(`Exercise: ${exercises.join(', ')}.`);
  else if (physical>=30) parts.push(`${physical} mins of activity.`);
  else parts.push("No exercise logged — even a 20-min walk helps.");
  return parts.join(' ');
}
function waterText(w,g) {
  const pct=Math.round((w/g)*100);
  if (w>=g) return `Hydration goal reached! ${w}/${g} glasses. Excellent — proper hydration boosts focus by up to 14%.`;
  if (pct>=75) return `${w}/${g} glasses — almost there! Just ${g-w} more to hit your goal.`;
  if (pct>=50) return `${w}/${g} glasses — halfway. Dehydration reduces cognitive performance. Keep drinking!`;
  return `${w}/${g} glasses — low hydration. Drink a glass now to improve focus and energy.`;
}
function counselingNote(score,m) {
  const mood = m.mood||0;
  const gender = window._userGender || 'other';

  if (gender === 'female') {
    if (score>=85&&mood>=4) return "You're absolutely thriving today 🌸 Your dedication, focus, and self-awareness are truly inspiring. Keep nurturing this beautiful momentum — you're building something extraordinary.";
    if (score>=70&&mood>=3) return "You're doing wonderfully 💕 Progress isn't always linear, and the fact that you're showing up, tracking, and growing every day shows incredible commitment to yourself.";
    if (score>=50&&mood<=2) return "You pushed through a challenging day and still made progress — that takes real inner strength 🌷 Be gentle with yourself. Rest, recharge, and know that tomorrow is a fresh, beautiful start.";
    if (score<40&&mood<=2) return "It's completely okay to have hard days 💙 What matters most is that you showed up. Take a deep breath, rest well tonight, and approach tomorrow with fresh, compassionate eyes. You've got this.";
    if (score<40) return "Don't let today's score define you 🌸 Every strong woman started somewhere. Focus on one small, meaningful win tomorrow — just one completed task can shift your entire energy and momentum.";
    return "You're on a beautiful path 🌿 Consistency and self-compassion beat perfection every time. Keep showing up, keep tracking, and trust your journey.";
  }

  if (gender === 'male') {
    if (score>=85&&mood>=4) return "Elite performance today 💪 You're locked in — high focus, strong execution, and real discipline. This is what separates the best from the rest. Keep that standard.";
    if (score>=70&&mood>=3) return "Solid work today, man ⚡ You're building real momentum. Stay consistent, keep pushing your limits, and the results will compound. You're on the right track.";
    if (score>=50&&mood<=2) return "Tough day, but you still showed up and got things done — that's mental toughness 🔥 Rest up, recover well, and come back stronger tomorrow. Champions are built on days like this.";
    if (score<40&&mood<=2) return "Every champion has bad days 💪 What defines you is how you respond. Rest tonight, reset your mindset, and attack tomorrow with full intensity. You've got what it takes.";
    if (score<40) return "Don't overthink the score — focus on the process 🎯 Pick your top 3 tasks tomorrow, execute them with full focus, and watch the momentum build. One day at a time.";
    return "Stay consistent, stay disciplined ⚡ The scoreboard doesn't lie over time. Keep tracking, keep improving, and trust the process.";
  }

  // Default / other
  if (score>=85&&mood>=4) return "You're in an incredible flow state today. Your discipline and consistency are truly inspiring. Keep nurturing this momentum — you're building something great.";
  if (score>=70&&mood>=3) return "You're doing really well. Remember that progress isn't always linear — the fact that you're tracking and improving shows real commitment to yourself.";
  if (score>=50&&mood<=2) return "You pushed through a tough day and still made progress — that takes real strength. Be kind to yourself. Rest, recharge, and know that tomorrow is a fresh start.";
  if (score<40&&mood<=2) return "It's okay to have hard days. What matters is that you showed up. Take a moment to breathe, rest well tonight, and approach tomorrow with fresh eyes. You've got this.";
  if (score<40) return "Don't be discouraged by today's score. Every expert was once a beginner. Focus on one small win tomorrow — just one completed task can shift your entire momentum.";
  return "You're on a good path. Consistency beats perfection every time. Keep showing up, keep tracking, and trust the process.";
}
function getRecommendation(score,f,pending,m) {
  const tips=[];
  const hp=pending.filter(t=>t.priority==='high');
  if (hp.length) tips.push(`Finish ${hp.length} high-priority task(s) first tomorrow.`);
  if ((parseFloat(m.sleep)||0)<7) tips.push("Aim for 7-8 hours of sleep tonight.");
  if ((m.water||0)<(m.waterGoal||8)) tips.push("Drink more water — hydration directly impacts focus.");
  if (!(m.exercises||[]).length) tips.push("Add 20-30 mins of physical activity.");
  if ((m.distractions||[]).length>2) tips.push("Reduce distractions — try app blockers or focus mode.");
  if (score>=85) tips.push("You're at peak performance. Consider raising your daily targets.");
  return tips.length ? tips.join(' ') : "Keep tracking daily — consistency reveals your best patterns.";
}

// ── Render ─────────────────────────────────────────────────────────────────
function renderAll() { renderTasks(); renderScore(); updateQuickCards(); updateTodayStreak(); }

function updateTodayStreak() {
  const el = document.getElementById('todayStreak');
  if (!el) return;
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toLocaleDateString('en-CA');
    if (history[key]?.score > 0 || key === TODAY) { streak++; d.setDate(d.getDate()-1); }
    else break;
  }
  el.innerHTML = streak > 1
    ? `<span class="streak-fire">🔥</span><span class="streak-num">${streak}</span><span class="streak-label">day streak</span>`
    : `<span class="streak-label">Start your streak today!</span>`;
}

function updateQuickCards() {
  const done = tasks.filter(t=>t.completed);
  const moodLabels = ['','Terrible','Bad','Okay','Good','Amazing'];

  document.getElementById('qc-tasks').textContent    = `${done.length}/${tasks.length}`;
  document.getElementById('qc-physical').textContent = (metrics.physical||0)+' min';
  document.getElementById('qc-water').textContent    = (metrics.water||0)+' glasses';
  document.getElementById('qc-sleep').textContent    = metrics.sleep ? metrics.sleep+'h' : '— hrs';
  document.getElementById('qc-screen').textContent   = metrics.screen ? metrics.screen+'h' : '— hrs';
  document.getElementById('qc-mood').textContent     = metrics.mood ? moodLabels[metrics.mood] : '—';

  // Progress rings on quick cards
  const taskPct    = tasks.length ? Math.round((done.length/tasks.length)*100) : 0;
  const physPct    = Math.min(100, Math.round((parseFloat(metrics.physical)||0)/30*100));
  const waterPct   = Math.min(100, Math.round(((metrics.water||0)/(metrics.waterGoal||8))*100));
  const sleepPct   = Math.min(100, Math.round(((parseFloat(metrics.sleep)||0)/8)*100));
  const moodPct    = metrics.mood ? Math.round((metrics.mood/5)*100) : 0;
  const screenPct  = metrics.screen ? Math.min(100, Math.round((parseFloat(metrics.screen)/6)*100)) : 0;

  setQCardRing('qcr-tasks',    taskPct);
  setQCardRing('qcr-physical', physPct);
  setQCardRing('qcr-water',    waterPct);
  setQCardRing('qcr-sleep',    sleepPct);
  setQCardRing('qcr-mood',     moodPct);
  setQCardRing('qcr-screen',   screenPct);

  // Score hero mini bars
  const {factors} = calcScore();
  const f = factors;
  setMiniBar('smb-tasks',  'smbv-tasks',  f.completionScore||0, 25);
  setMiniBar('smb-focus',  'smbv-focus',  f.focusScore||0,      20);
  setMiniBar('smb-health', 'smbv-health', f.healthScore||0,     20);
  setMiniBar('smb-water',  'smbv-water',  f.waterScore||0,       5);
}

function setQCardRing(id, pct) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.strokeDashoffset = 88 - (pct/100)*88;
}

function setMiniBar(barId, valId, score, max) {
  const bar = document.getElementById(barId);
  const val = document.getElementById(valId);
  if (bar) bar.style.width = Math.round((score/max)*100)+'%';
  if (val) val.textContent = score+'/'+max;
}

let taskFilter = 'all';

window.filterTasks = function(filter, btn) {
  taskFilter = filter;
  document.querySelectorAll('.task-filter-btn').forEach(b=>b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderTasks();
};

function renderTasks() {
  const list = document.getElementById('taskList');

  // Stats bar
  const statsEl = document.getElementById('taskStatsBar');
  if (statsEl && tasks.length) {
    const done     = tasks.filter(t=>t.completed).length;
    const high     = tasks.filter(t=>t.priority==='high'&&!t.completed).length;
    const totalMins= tasks.filter(t=>t.completed).reduce((s,t)=>s+t.duration,0);
    const onTime   = tasks.filter(t=>t.completed&&t.completedAt&&t.startedAt&&Math.round((t.completedAt-t.startedAt)/60000)<=t.duration).length;
    const pct      = Math.round((done/tasks.length)*100);
    statsEl.innerHTML = `
      <div class="tsb-item"><span class="tsb-val">${done}/${tasks.length}</span><span class="tsb-label">Done</span></div>
      <div class="tsb-item"><span class="tsb-val">${pct}%</span><span class="tsb-label">Complete</span></div>
      <div class="tsb-item"><span class="tsb-val">${Math.floor(totalMins/60)}h ${totalMins%60}m</span><span class="tsb-label">Focus Time</span></div>
      <div class="tsb-item"><span class="tsb-val" style="color:${high>0?'var(--danger)':'var(--success)'}">${high}</span><span class="tsb-label">High Pending</span></div>
      <div class="tsb-item"><span class="tsb-val">${onTime}</span><span class="tsb-label">On Time</span></div>
      <div class="tsb-progress"><div class="tsb-bar" style="width:${pct}%"></div></div>`;
  } else if (statsEl) {
    statsEl.innerHTML = '';
  }

  // Filter
  let filtered = tasks;
  if (taskFilter === 'high')    filtered = tasks.filter(t=>t.priority==='high');
  else if (taskFilter === 'medium') filtered = tasks.filter(t=>t.priority==='medium');
  else if (taskFilter === 'low')    filtered = tasks.filter(t=>t.priority==='low');
  else if (taskFilter === 'done')   filtered = tasks.filter(t=>t.completed);
  else if (taskFilter === 'pending')filtered = tasks.filter(t=>!t.completed);

  if (!filtered.length) {
    list.innerHTML = tasks.length
      ? `<div class="empty-state">No ${taskFilter} tasks found</div>`
      : '<div class="empty-state">📋 No tasks yet — add your first one above</div>';

    // Focus summary
    renderFocusSummary();
    return;
  }

  // Sort: high priority first, then incomplete before complete
  const sorted = [...filtered].sort((a,b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const pri = {high:0,medium:1,low:2};
    return pri[a.priority] - pri[b.priority];
  });

  list.innerHTML = sorted.map(t => {
    const badgeClass = getTimerBadgeClass(t);
    const timerLabel = getTimerLabel(t);
    const canStart   = !t.startedAt && !t.completed;
    const inProgress = t.startedAt && !t.completed;
    const efficiency = t.completed && t.completedAt && t.startedAt
      ? getEfficiencyBadge(t) : '';

    return `
    <div class="task-item ${t.completed?'completed':''} ${inProgress?'in-progress':''}">
      <div class="task-check ${t.completed?'checked':''}" onclick="toggleTask(${t.id})"></div>
      <div class="task-info">
        <div class="task-name">${esc(t.name)}</div>
        <div class="task-meta">
          <span class="task-tag tag-${t.cat}">${t.cat}</span>
          <span class="task-dur">⏱ ${t.duration}m est.</span>
          ${t.completed ? `<span class="task-pts">+${taskPts(t)} pts</span>` : ''}
          ${t.priority==='high' ? '<span class="task-urgent">🔴 High</span>' : ''}
          ${efficiency}
        </div>
        ${timerLabel ? `<div class="timer-badge ${badgeClass}" id="timer-${t.id}">${timerLabel}</div>` : `<div class="timer-badge timer-badge-idle" id="timer-${t.id}">Not started yet</div>`}
      </div>
      <div class="task-actions">
        ${canStart ? `<button class="btn-start-task" onclick="startTask(${t.id})">▶ Start</button>` : ''}
        ${inProgress ? `<button class="btn-stop-task" onclick="toggleTask(${t.id})">✓ Done</button>` : ''}
        <div class="priority-dot p-${t.priority}"></div>
        <button class="del-btn" onclick="deleteTask(${t.id})">✕</button>
      </div>
    </div>`;
  }).join('');

  renderFocusSummary();
  startLiveTimers();
}

function getEfficiencyBadge(t) {
  if (!t.completedAt || !t.startedAt) return '';
  const actual = Math.round((t.completedAt - t.startedAt) / 60000);
  const est    = t.duration;
  const diff   = actual - est;
  if (diff <= 0) return `<span class="eff-badge eff-good">⚡ ${Math.abs(diff)}m early</span>`;
  if (diff <= 5) return `<span class="eff-badge eff-ok">✅ On time</span>`;
  return `<span class="eff-badge eff-late">⏰ +${diff}m over</span>`;
}

function renderFocusSummary() {
  const el = document.getElementById('taskFocusSummary');
  if (!el || !tasks.length) return;
  const done = tasks.filter(t=>t.completed);
  const totalEst  = tasks.reduce((s,t)=>s+t.duration,0);
  const totalDone = done.reduce((s,t)=>s+t.duration,0);
  const highDone  = done.filter(t=>t.priority==='high').length;
  const highTotal = tasks.filter(t=>t.priority==='high').length;
  el.innerHTML = `
    <div class="tfs-row">
      <div class="tfs-item"><span>📊</span> Estimated total: <strong>${Math.floor(totalEst/60)}h ${totalEst%60}m</strong></div>
      <div class="tfs-item"><span>✅</span> Completed: <strong>${Math.floor(totalDone/60)}h ${totalDone%60}m</strong></div>
      <div class="tfs-item"><span>🔴</span> High priority: <strong>${highDone}/${highTotal} done</strong></div>
    </div>`;
}


function renderScore() {
  const {total,factors}=calcScore();
  const grade=GRADES.find(g=>total>=g.min);
  document.getElementById('scoreNum').textContent   = total;
  document.getElementById('scoreGrade').textContent = grade.label;
  const ring=document.getElementById('ringFill');
  ring.style.strokeDashoffset = 364-(total/100)*364;
  ring.style.stroke = grade.color;
  const fp=document.getElementById('scoreFactors');
  if (factors.completionScore!==undefined) {
    fp.innerHTML=`
      <span class="factor-pill">✅ ${factors.completionScore}/25</span>
      <span class="factor-pill">🎯 ${factors.priorityScore}/20</span>
      <span class="factor-pill">⏱ ${factors.focusScore}/20</span>
      <span class="factor-pill">💚 ${factors.healthScore}/20</span>
      <span class="factor-pill">💧 ${factors.waterScore}/5</span>`;
  }
}

// ── Dashboard ──────────────────────────────────────────────────────────────
const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Small daily improvements are the key to staggering long-term results.", author: "Robin Sharma" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
];

function renderDashboard() {
  const {total,breakdown,factors}=calcScore();
  const done=tasks.filter(t=>t.completed);
  const totalMins=done.reduce((s,t)=>s+t.duration,0);
  const grade=GRADES.find(g=>total>=g.min);

  // Quote
  const q = QUOTES[new Date().getDate() % QUOTES.length];
  document.getElementById('quoteBanner').innerHTML = `
    <div class="quote-text">"${q.text}"</div>
    <div class="quote-author">— ${q.author}</div>`;

  // Hero cards
  const last7 = getLast7Days();
  const scores7 = last7.map(d=>d.score).filter(s=>s>0);
  const avg7 = scores7.length ? Math.round(scores7.reduce((a,b)=>a+b,0)/scores7.length) : 0;
  const allScores = Object.values(history).map(d=>d.score).filter(s=>s>0);
  const best = allScores.length ? Math.max(...allScores) : 0;

  // Streak
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toLocaleDateString('en-CA');
    if (history[key]?.score > 0 || key === TODAY) { streak++; d.setDate(d.getDate()-1); }
    else break;
  }

  document.getElementById('dash-score').textContent  = total || '—';
  document.getElementById('dash-grade').textContent  = grade.label;
  document.getElementById('dash-streak').textContent = streak;
  document.getElementById('dash-avg').textContent    = avg7 || '—';
  document.getElementById('dash-best').textContent   = best || '—';

  // Progress rings
  const taskPct  = tasks.length ? Math.round((done.length/tasks.length)*100) : 0;
  const waterPct = Math.round(Math.min(100,((metrics.water||0)/(metrics.waterGoal||8))*100));
  const sleepPct = Math.round(Math.min(100,((parseFloat(metrics.sleep)||0)/8)*100));
  const exPct    = (metrics.exercises||[]).length > 0 ? Math.min(100, Math.round((parseFloat(metrics.physical)||0)/30*100)) : 0;
  const moodPct  = metrics.mood ? Math.round((metrics.mood/5)*100) : 0;

  setMiniRing('ring-tasks',    taskPct,  '#6366f1'); document.getElementById('ring-tasks-val').textContent    = taskPct+'%';
  setMiniRing('ring-water',    waterPct, '#06b6d4'); document.getElementById('ring-water-val').textContent    = waterPct+'%';
  setMiniRing('ring-sleep',    sleepPct, '#8b5cf6'); document.getElementById('ring-sleep-val').textContent    = sleepPct+'%';
  setMiniRing('ring-exercise', exPct,    '#10b981'); document.getElementById('ring-exercise-val').textContent = exPct+'%';
  setMiniRing('ring-mood',     moodPct,  '#f59e0b');
  const moodLabels=['','😞','😐','🙂','😄','🤩'];
  document.getElementById('ring-mood-val').textContent = metrics.mood ? moodLabels[metrics.mood] : '—';

  // Bar chart
  document.getElementById('barChart').innerHTML=last7.map(({score,label})=>`
    <div class="bar-col">
      <div class="bar-val">${score||''}</div>
      <div class="bar" style="height:${score?Math.max(6,score*1.4):6}px;background:${score>=75?'linear-gradient(180deg,#10b981,#059669)':score>=50?'linear-gradient(180deg,#6366f1,#4f46e5)':score>0?'linear-gradient(180deg,#f59e0b,#d97706)':'#e5e7eb'}"></div>
      <div class="bar-label">${label}</div>
    </div>`).join('');

  // Category breakdown
  const catEl=document.getElementById('catBreakdown');
  if (Object.keys(breakdown).length) {
    catEl.innerHTML=Object.entries(breakdown).map(([cat,pct])=>`
      <div class="cat-bar-row">
        <span class="cat-bar-label">${cat}</span>
        <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%;background:${CAT_COLORS[cat]||'#6366f1'}"></div></div>
        <span class="cat-bar-val">${pct}%</span>
      </div>`).join('');
  } else catEl.innerHTML='<div class="empty-state">Complete tasks to see breakdown</div>';

  // Detailed stats
  document.getElementById('dashStats').innerHTML=`
    <div class="stat-card"><div class="stat-val">${done.length}/${tasks.length}</div><div class="stat-label">Tasks Done</div></div>
    <div class="stat-card"><div class="stat-val">${Math.floor(totalMins/60)}h ${totalMins%60}m</div><div class="stat-label">Focus Time</div></div>
    <div class="stat-card"><div class="stat-val">${metrics.water||0}/${metrics.waterGoal||8}</div><div class="stat-label">Hydration</div></div>
    <div class="stat-card"><div class="stat-val">${metrics.sleep||'—'}</div><div class="stat-label">Sleep (hrs)</div></div>
    <div class="stat-card"><div class="stat-val">${(metrics.exercises||[]).join(', ')||'—'}</div><div class="stat-label">Exercises</div></div>
    <div class="stat-card"><div class="stat-val">${metrics.screen||'—'}</div><div class="stat-label">Screen (hrs)</div></div>`;
}

function setMiniRing(id, pct, color) {
  const el = document.getElementById(id);
  if (!el) return;
  const circumference = 201;
  el.style.strokeDashoffset = circumference - (pct/100)*circumference;
  el.style.stroke = color;
}

function getLast7Days() {
  const days=[];
  for (let i=6;i>=0;i--) {
    const d=new Date(); d.setDate(d.getDate()-i);
    const key=d.toLocaleDateString('en-CA');
    const score=key===TODAY?calcScore().total:(history[key]?.score||0);
    days.push({score,label:d.toLocaleDateString('en-US',{weekday:'short'})});
  }
  return days;
}

function renderHistory() {
  const grid=document.getElementById('compareGrid');
  const entries=Object.entries(history).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,14);
  if (!entries.length) { grid.innerHTML='<div class="empty-state">No history yet. Generate an AI report to save today\'s data.</div>'; return; }
  grid.innerHTML=entries.map(([date,data])=>{
    const grade=GRADES.find(g=>data.score>=g.min);
    const d=new Date(date+'T00:00:00');
    return `<div class="compare-card">
      <div class="compare-date">${d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</div>
      <div class="compare-score" style="color:${grade.color}">${data.score}</div>
      <div class="compare-grade">${grade.label}</div>
      <div class="compare-meta">${data.doneCount}/${data.taskCount} tasks · 💧${data.metrics?.water||0} · 😴${data.metrics?.sleep||'—'}h</div>
    </div>`;
  }).join('');
}

// ── Habits ─────────────────────────────────────────────────────────────────
window.addHabit=function(){
  const name=document.getElementById('habitName').value.trim();
  if(!name)return;
  habits.push({id:Date.now(),name,freq:document.getElementById('habitFreq').value,streak:0,completedDates:[]});
  saveHabits();renderHabits();
  document.getElementById('habitName').value='';
};
window.toggleHabit=function(id){
  const h=habits.find(h=>h.id===id);if(!h)return;
  const idx=h.completedDates.indexOf(TODAY);
  if(idx===-1){h.completedDates.push(TODAY);h.streak=calcStreak(h.completedDates);}
  else{h.completedDates.splice(idx,1);h.streak=calcStreak(h.completedDates);}
  saveHabits();renderHabits();
};
window.deleteHabit=function(id){habits=habits.filter(h=>h.id!==id);saveHabits();renderHabits();};
function calcStreak(dates){
  let s=0;const d=new Date();
  while(true){const k=d.toLocaleDateString('en-CA');if(dates.includes(k)){s++;d.setDate(d.getDate()-1);}else break;}
  return s;
}
function renderHabits(){
  const list=document.getElementById('habitList');
  if(!habits.length){list.innerHTML='<div class="empty-state">No habits yet — add one above</div>';return;}
  list.innerHTML=habits.map(h=>{
    const done=h.completedDates.includes(TODAY);
    const totalDone = h.completedDates.length;
    return `<div class="habit-item ${done?'done':''}">
      <div class="habit-check ${done?'checked':''}" onclick="toggleHabit(${h.id})"></div>
      <div class="habit-info">
        <div class="habit-name">${esc(h.name)}</div>
        <div class="habit-meta">
          <span class="habit-freq">${h.freq}</span>
          <span class="habit-streak">🔥 ${h.streak} day streak</span>
          <span class="habit-total">✅ ${totalDone} total</span>
        </div>
      </div>
      <button class="del-btn" onclick="deleteHabit(${h.id})">✕</button>
    </div>`;
  }).join('');

  // Habit stats
  const statsEl = document.getElementById('habitStats');
  if (statsEl) {
    const totalHabits = habits.length;
    const doneToday   = habits.filter(h=>h.completedDates.includes(TODAY)).length;
    const bestStreak  = habits.length ? Math.max(...habits.map(h=>h.streak||0)) : 0;
    const totalChecks = habits.reduce((s,h)=>s+h.completedDates.length,0);
    statsEl.innerHTML = [
      {icon:'🔁',val:totalHabits, label:'Total Habits'},
      {icon:'✅',val:doneToday,   label:'Done Today'},
      {icon:'🔥',val:bestStreak,  label:'Best Streak'},
      {icon:'📅',val:totalChecks, label:'Total Check-ins'},
    ].map(s=>`<div class="habit-stat-card"><div class="habit-stat-icon">${s.icon}</div><div class="habit-stat-val">${s.val}</div><div class="habit-stat-label">${s.label}</div></div>`).join('');
  }

  // Community habits
  const communityEl = document.getElementById('communityHabits');
  if (communityEl) {
    const communityList = [
      {name:'Morning Meditation',users:1284,icon:'🧘'},
      {name:'Daily Exercise',    users:2341,icon:'🏃'},
      {name:'Read 30 Minutes',   users:987, icon:'📚'},
      {name:'Drink 8 Glasses',   users:1876,icon:'💧'},
      {name:'No Phone Before 9am',users:654,icon:'📵'},
      {name:'Gratitude Journal', users:743, icon:'📓'},
      {name:'Sleep by 11pm',     users:1102,icon:'😴'},
      {name:'Cold Shower',       users:432, icon:'🚿'},
    ];
    communityEl.innerHTML = communityList.map(h=>`
      <div class="community-habit-item" onclick="addCommunityHabit('${h.name}')">
        <span class="ch-icon">${h.icon}</span>
        <div class="ch-info">
          <div class="ch-name">${h.name}</div>
          <div class="ch-users">${h.users.toLocaleString()} users tracking</div>
        </div>
        <button class="ch-add">+ Add</button>
      </div>`).join('');
  }

  // Habit tips
  const tipsEl = document.getElementById('habitTips');
  if (tipsEl) {
    const tips = [
      '🔗 Stack new habits onto existing ones (habit stacking)',
      '🎯 Start with 2-minute versions of habits',
      '📅 Track your streak — never break the chain',
      '🏆 Reward yourself after completing habits',
      '⏰ Set a specific time for each habit',
    ];
    tipsEl.innerHTML = tips.map(t=>`<div class="habit-tip">${t}</div>`).join('');
  }
}

window.addCommunityHabit = function(name) {
  if (habits.find(h=>h.name.toLowerCase()===name.toLowerCase())) {
    showToast('You already have this habit!'); return;
  }
  habits.push({id:Date.now(),name,freq:'daily',streak:0,completedDates:[]});
  saveHabits(); renderHabits();
  showToast(`"${name}" added to your habits ✓`);
};

// ── Community ──────────────────────────────────────────────────────────────
const MOCK_USERS = [
  {name:'Arjun Sharma',   score:94, streak:12, avatar:'A', color:'#6366f1'},
  {name:'Priya Patel',    score:91, streak:8,  avatar:'P', color:'#ec4899'},
  {name:'Rahul Verma',    score:88, streak:15, avatar:'R', color:'#10b981'},
  {name:'Sneha Gupta',    score:85, streak:6,  avatar:'S', color:'#f59e0b'},
  {name:'Amit Kumar',     score:82, streak:9,  avatar:'A', color:'#8b5cf6'},
  {name:'Neha Singh',     score:79, streak:4,  avatar:'N', color:'#06b6d4'},
  {name:'Vikram Joshi',   score:76, streak:11, avatar:'V', color:'#f97316'},
  {name:'Kavya Reddy',    score:73, streak:3,  avatar:'K', color:'#ef4444'},
  {name:'Rohan Mehta',    score:70, streak:7,  avatar:'R', color:'#14b8a6'},
  {name:'Ananya Iyer',    score:67, streak:2,  avatar:'A', color:'#a855f7'},
];

const FEED_ITEMS = [
  {user:'Arjun Sharma',   color:'#6366f1', action:'scored 94/100 today! 🚀',          time:'2m ago'},
  {user:'Priya Patel',    color:'#ec4899', action:'completed a 12-day streak 🔥',      time:'15m ago'},
  {user:'Rahul Verma',    color:'#10b981', action:'hit their hydration goal 💧',        time:'32m ago'},
  {user:'Sneha Gupta',    color:'#f59e0b', action:'unlocked "Perfect Day" badge 🏆',   time:'1h ago'},
  {user:'Amit Kumar',     color:'#8b5cf6', action:'completed all 8 tasks today ✅',    time:'2h ago'},
  {user:'Neha Singh',     color:'#06b6d4', action:'started a new habit: Cold Shower 🚿',time:'3h ago'},
];

let lbMode = 'today';

window.switchLeaderboard = function(mode, btn) {
  lbMode = mode;
  document.querySelectorAll('.lb-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderLeaderboard();
};

function renderCommunity() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
  const myName  = session?.name || 'You';
  const {total} = calcScore();

  // Build leaderboard with current user
  const allUsers = [...MOCK_USERS];
  const myScore  = total || Math.floor(Math.random()*30)+40;
  const myEntry  = {name:myName, score:myScore, streak:calcMyStreak(), avatar:myName.charAt(0).toUpperCase(), color:'#6366f1', isMe:true};
  allUsers.push(myEntry);
  allUsers.sort((a,b)=>b.score-a.score);

  const myRank = allUsers.findIndex(u=>u.isMe)+1;

  document.getElementById('communityCount').innerHTML = `
    <div class="community-count-val">${allUsers.length + 2847}</div>
    <div class="community-count-label">members worldwide</div>`;

  renderLeaderboard(allUsers);

  // Feed
  document.getElementById('communityFeed').innerHTML = FEED_ITEMS.map(f=>`
    <div class="feed-item">
      <div class="feed-avatar" style="background:${f.color}">${f.user.charAt(0)}</div>
      <div class="feed-content">
        <span class="feed-name">${f.user}</span> ${f.action}
        <div class="feed-time">${f.time}</div>
      </div>
    </div>`).join('');

  // Your rank
  const myData = allUsers[myRank-1];
  document.getElementById('yourRank').innerHTML = `
    <div class="your-rank-display">
      <div class="your-rank-num">#${myRank}</div>
      <div class="your-rank-info">
        <div class="your-rank-score">${myScore} pts today</div>
        <div class="your-rank-label">out of ${allUsers.length + 2847} users</div>
      </div>
    </div>
    <div class="rank-progress-wrap">
      ${myRank > 1 ? `<div class="rank-tip">🎯 ${allUsers[myRank-2].score - myScore} pts to reach #${myRank-1}</div>` : '<div class="rank-tip">🏆 You\'re at the top!</div>'}
    </div>`;

  // Trending habits
  const trending = [
    {name:'Morning Walk',    count:3241, icon:'🚶'},
    {name:'Daily Reading',   count:2876, icon:'📚'},
    {name:'Meditation',      count:2543, icon:'🧘'},
    {name:'No Sugar',        count:1987, icon:'🚫'},
    {name:'Journaling',      count:1654, icon:'📓'},
  ];
  document.getElementById('trendingHabits').innerHTML = trending.map((h,i)=>`
    <div class="trending-item">
      <div class="trending-rank">#${i+1}</div>
      <span>${h.icon}</span>
      <div class="trending-info">
        <div class="trending-name">${h.name}</div>
        <div class="trending-count">${h.count.toLocaleString()} users</div>
      </div>
    </div>`).join('');

  // Share preview
  document.getElementById('sharePreview').innerHTML = `
    <div class="share-card">
      <div class="share-logo">☀️ DayScore</div>
      <div class="share-score">${myScore}</div>
      <div class="share-label">Today's Score</div>
      <div class="share-name">${myName} · Rank #${myRank}</div>
    </div>`;
}

function renderLeaderboard(users) {
  const allUsers = users || buildLeaderboardUsers();
  const el = document.getElementById('leaderboard');
  if (!el) return;
  el.innerHTML = allUsers.slice(0,10).map((u,i)=>{
    const medal = i===0?'🥇':i===1?'🥈':i===2?'🥉':'';
    return `
    <div class="lb-row ${u.isMe?'lb-me':''}">
      <div class="lb-rank">${medal||'#'+(i+1)}</div>
      <div class="lb-avatar" style="background:${u.color}">${u.avatar}</div>
      <div class="lb-info">
        <div class="lb-name">${u.name}${u.isMe?' (You)':''}</div>
        <div class="lb-streak">🔥 ${u.streak} day streak</div>
      </div>
      <div class="lb-score">${u.score}</div>
    </div>`;
  }).join('');
}

function buildLeaderboardUsers() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
  const myName  = session?.name || 'You';
  const {total} = calcScore();
  const allUsers = [...MOCK_USERS];
  allUsers.push({name:myName,score:total||50,streak:calcMyStreak(),avatar:myName.charAt(0).toUpperCase(),color:'#6366f1',isMe:true});
  return allUsers.sort((a,b)=>b.score-a.score);
}

function calcMyStreak() {
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toLocaleDateString('en-CA');
    if (history[key]?.score > 0 || key === TODAY) { streak++; d.setDate(d.getDate()-1); }
    else break;
  }
  return streak;
}

window.shareScore = function() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
  const name = session?.name || 'DayScore User';
  const {total} = calcScore();
  const text = `⚡ DayScore Daily Report\n👤 ${name}\n🎯 Score: ${total}/100\n📅 ${new Date().toLocaleDateString()}\n\nTrack your productivity at DayScore!`;
  navigator.clipboard.writeText(text).then(()=>showToast('Score card copied to clipboard! 📋'));
};

// ── Helpers ────────────────────────────────────────────────────────────────
function taskPts(t){return WEIGHTS[t.priority]+Math.min(10,Math.floor(t.duration/30)*2);}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

// ── Chatbot ────────────────────────────────────────────────────────────────
let chatOpen = false;

window.toggleChat = function() {
  chatOpen = !chatOpen;
  document.getElementById('chatWindow').classList.toggle('open', chatOpen);
  document.getElementById('chatFabIcon').textContent = chatOpen ? '✕' : '💬';
  if (chatOpen) document.getElementById('chatInput').focus();
};

window.sendSuggestion = function(btn) {
  document.getElementById('chatInput').value = btn.textContent;
  sendChat();
};

window.sendChat = function() {
  const input = document.getElementById('chatInput');
  const msg   = input.value.trim();
  if (!msg) return;
  input.value = '';

  appendChatMsg(msg, 'user');
  document.getElementById('chatSuggestions').style.display = 'none';

  // Typing indicator
  const typingId = 'typing_'+Date.now();
  appendChatMsg('…', 'bot', typingId);

  setTimeout(() => {
    const reply = getBotReply(msg.toLowerCase());
    const el = document.getElementById(typingId);
    if (el) el.querySelector('.chat-bubble').textContent = reply;
  }, 700);
};

function appendChatMsg(text, who, id) {
  const msgs = document.getElementById('chatMessages');
  const div  = document.createElement('div');
  div.className = `chat-msg ${who}`;
  if (id) div.id = id;
  div.innerHTML = `<div class="chat-bubble">${text}</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function getBotReply(msg) {
  const {total} = calcScore();
  const session = JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
  const name = session?.name?.split(' ')[0] || 'there';

  // Score / productivity queries
  if (msg.includes('score') || msg.includes('productivity')) {
    return total>0 ? `Your current score is ${total}/100 — ${GRADES.find(g=>total>=g.min).label}. ${overallText(total)}` : "You haven't logged any completed tasks yet. Start by adding and completing tasks to get your score!";
  }
  if (msg.includes('improve') && (msg.includes('score')||msg.includes('productivity'))) {
    return `To improve your score: 1) Complete high-priority tasks first, 2) Log 7-8 hours of sleep, 3) Drink ${metrics.waterGoal||8} glasses of water, 4) Add 30 mins of exercise, 5) Minimize distractions. Small consistent steps make a big difference, ${name}!`;
  }

  // Water / hydration
  if (msg.includes('water') || msg.includes('hydrat')) {
    return `The general recommendation is 8 glasses (2L) of water daily. You've had ${metrics.water||0} glasses today. Proper hydration improves focus by up to 14%, boosts energy, and supports metabolism. Try keeping a water bottle at your desk!`;
  }

  // Sleep
  if (msg.includes('sleep')) {
    const h = parseFloat(metrics.sleep)||0;
    return `Adults need 7-9 hours of sleep. You logged ${h||'no'} hours today. ${h>=7?'Great job!':'Try to get more rest tonight.'} Tips: keep a consistent sleep schedule, avoid screens 1 hour before bed, and keep your room cool and dark.`;
  }

  // Exercise / fitness
  if (msg.includes('exercise')||msg.includes('workout')||msg.includes('fitness')||msg.includes('gym')) {
    return `The WHO recommends 150 mins of moderate exercise per week. You've logged ${metrics.physical||0} mins today. ${(metrics.exercises||[]).length?'Exercises: '+metrics.exercises.join(', ')+'.':''} Mix cardio (running, cycling) with strength training for best results. Even a 20-min walk counts!`;
  }

  // Stress / anxiety
  if (msg.includes('stress')||msg.includes('anxious')||msg.includes('anxiety')||msg.includes('overwhelm')) {
    return `It's completely normal to feel stressed. Here are some quick techniques: 1) Box breathing — inhale 4s, hold 4s, exhale 4s, 2) Take a 5-min walk, 3) Write down your top 3 priorities, 4) Break big tasks into small steps. You're doing better than you think, ${name}. 💙`;
  }

  // Motivation
  if (msg.includes('motivat')||msg.includes('lazy')||msg.includes('procrastinat')) {
    return `Motivation follows action — not the other way around. Start with just 2 minutes on a task. Once you start, momentum builds. Try the "eat the frog" technique: do your hardest task first. Your future self will thank you! 🐸`;
  }

  // Focus / concentration
  if (msg.includes('focus')||msg.includes('concentrat')||msg.includes('distract')) {
    return `To improve focus: 1) Use the Pomodoro technique (25 min work, 5 min break), 2) Put your phone in another room, 3) Use noise-cancelling headphones or white noise, 4) Close unnecessary browser tabs, 5) Set a clear intention before each work session. You've got this!`;
  }

  // Morning routine
  if (msg.includes('morning')||msg.includes('routine')||msg.includes('wake up')) {
    return `A powerful morning routine: 1) Wake at the same time daily, 2) Drink a glass of water immediately, 3) 10 mins of movement or stretching, 4) Review your top 3 goals for the day, 5) Avoid your phone for the first 30 mins. This sets a productive tone for the whole day!`;
  }

  // Diet / nutrition
  if (msg.includes('diet')||msg.includes('food')||msg.includes('eat')||msg.includes('nutrition')) {
    return `For peak productivity: eat protein-rich breakfasts (eggs, Greek yogurt), avoid sugar spikes, eat brain foods like nuts, berries, and leafy greens. Stay hydrated — even mild dehydration reduces cognitive performance. Avoid heavy meals before deep work sessions.`;
  }

  // Mental health
  if (msg.includes('mental health')||msg.includes('depress')||msg.includes('sad')||msg.includes('lonely')) {
    return `Your feelings are valid, ${name}. Mental health is just as important as physical health. Some daily practices that help: journaling, gratitude lists, connecting with friends, limiting social media, and getting sunlight. If you're struggling consistently, please consider speaking with a professional. You deserve support. 💙`;
  }

  // Time management
  if (msg.includes('time')||msg.includes('manage')||msg.includes('schedule')) {
    return `Top time management strategies: 1) Time-blocking — schedule specific tasks in calendar slots, 2) The 2-minute rule — if it takes <2 mins, do it now, 3) Batch similar tasks together, 4) Set hard deadlines even for flexible tasks, 5) Review and plan tomorrow the night before.`;
  }

  // Habit building
  if (msg.includes('habit')) {
    return `Building habits: 1) Start tiny — make it so easy you can't say no, 2) Attach new habits to existing ones (habit stacking), 3) Track your streak — don't break the chain, 4) Reward yourself after completion, 5) It takes ~66 days to form a habit, not 21. Be patient with yourself!`;
  }

  // Today's summary
  if (msg.includes('today')||msg.includes('summary')||msg.includes('how am i')) {
    const done=tasks.filter(t=>t.completed).length;
    return `Here's your day so far, ${name}: Score ${total}/100 · ${done}/${tasks.length} tasks done · 💧${metrics.water||0} glasses · 😴${metrics.sleep||0}h sleep · 🏃${metrics.physical||0} mins exercise. ${counselingNote(total,metrics)}`;
  }

  // Greeting
  if (msg.includes('hello')||msg.includes('hi')||msg.includes('hey')) {
    return `Hey ${name}! 👋 I'm DayBot, your AI productivity assistant. I can help with productivity tips, health advice, motivation, stress management, and more. What would you like to know?`;
  }

  // Default
  const defaults = [
    `Great question! For productivity, consistency is key. Track your daily habits, prioritize sleep and hydration, and focus on your top 3 tasks each day. What specific area would you like help with?`,
    `I'm here to help, ${name}! You can ask me about focus techniques, sleep tips, exercise advice, stress management, or how to improve your DayScore. What's on your mind?`,
    `That's an interesting topic! The foundation of daily productivity is: quality sleep (7-8h), proper hydration (8 glasses), regular movement, and focused work blocks. Which of these would you like to explore?`,
  ];
  return defaults[Math.floor(Math.random()*defaults.length)];
}

// ── Confetti ───────────────────────────────────────────────────────────────
function launchConfetti() {
  const colors = ['#6366f1','#8b5cf6','#ec4899','#10b981','#f59e0b','#06b6d4','#f97316'];
  for (let i = 0; i < 60; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.cssText = `
        left:${Math.random()*100}vw;
        top:-10px;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        width:${6+Math.random()*8}px;
        height:${6+Math.random()*8}px;
        border-radius:${Math.random()>0.5?'50%':'2px'};
        animation-duration:${1.5+Math.random()*2}s;
        animation-delay:${Math.random()*0.5}s;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }, i * 30);
  }
}

// ── Toast ──────────────────────────────────────────────────────────────────
function showToast(msg) {
  let t = document.getElementById('appToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'appToast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// Hook confetti into runAI
const _origRunAI = window.runAI;
window.runAI = function() {
  _origRunAI();
  const {total} = calcScore();
  if (total >= 80) { launchConfetti(); showToast('🚀 Amazing score! Keep it up!'); }
  else if (total >= 60) { showToast('✅ Great work today!'); }
  else if (total > 0) { showToast('💪 Keep going — every step counts!'); }
};
