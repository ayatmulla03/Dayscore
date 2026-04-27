// ── DayScore AI Intelligence Engine ────────────────────────────────────────
const SESSION_KEY = 'fs_session';
let currentSession = null;
let tasks = [], metrics = {}, habits = [], history = {};
const TODAY = new Date().toLocaleDateString('en-CA');

async function initAiEngineApp() {
  currentSession = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  if (!currentSession) { window.location.href = 'index.html'; return; }

  if (window.fbDb && window.fbGetDoc && window.fbDoc) {
    const uRef = `users/${currentSession.uid}`;
    
    const dailySnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef+'/daily', TODAY));
    if(dailySnap.exists()) {
      tasks = dailySnap.data().tasks || [];
      metrics = dailySnap.data().metrics || {};
    }
    
    const habitsSnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef+'/global', 'habits'));
    if(habitsSnap.exists()) habits = habitsSnap.data().habits || [];
    
    const historySnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef+'/global', 'history'));
    if(historySnap.exists()) history = historySnap.data().history || {};
  } else {
    tasks   = JSON.parse(localStorage.getItem(sk('tasks_'+TODAY))   || '[]');
    metrics = JSON.parse(localStorage.getItem(sk('metrics_'+TODAY)) || '{}');
    habits  = JSON.parse(localStorage.getItem(sk('habits'))          || '[]');
    history = JSON.parse(localStorage.getItem(sk('history'))         || '{}');
  }

  document.getElementById('authLoader').style.display = 'none';
  document.getElementById('aiEngineApp').style.display = 'block';
  init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAiEngineApp);
} else {
  initAiEngineApp();
}

window.handleLogout = function() { localStorage.removeItem(SESSION_KEY); window.location.href = 'index.html'; };

function sk(k) { return `fs_${currentSession.uid}_${k}`; }

function init() {
  const scores = Object.values(history).map(d=>d.score).filter(s=>s>0);
  const avg = scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
  const total = scores.length;
  document.getElementById('aieHeroStats').innerHTML = `
    <div class="aie-stat"><span class="aie-stat-val">${total}</span><span class="aie-stat-label">Days Tracked</span></div>
    <div class="aie-stat"><span class="aie-stat-val">${avg}</span><span class="aie-stat-label">Avg Score</span></div>
    <div class="aie-stat"><span class="aie-stat-val">8</span><span class="aie-stat-label">AI Modules</span></div>`;
  updatePreviews();
}

function updatePreviews() {
  const done = tasks.filter(t=>t.completed).length;
  document.getElementById('preview-analyst').innerHTML   = `Sleep: ${metrics.sleep||0}h · Tasks: ${done}/${tasks.length} · Mood: ${metrics.mood||'—'}`;
  document.getElementById('preview-predictor').innerHTML = `Last 7 days analyzed`;
  document.getElementById('preview-coach').innerHTML     = `${habits.length} habits tracked`;
  document.getElementById('preview-optimizer').innerHTML = `${Object.keys(history).length} days of data`;
  document.getElementById('preview-schedule').innerHTML  = `Today's workload analyzed`;
  document.getElementById('preview-risk').innerHTML      = `Last 7 days scanned`;
  document.getElementById('preview-report').innerHTML    = `Today's full summary`;
}

// ── Module Runners ─────────────────────────────────────────────────────────
window.runModule = function(module) {
  const result = document.getElementById('result-'+module);
  result.style.display = 'block';
  result.innerHTML = '<div class="aie-loading">Analyzing data...</div>';
  setTimeout(() => {
    result.innerHTML = getModuleOutput(module);
  }, 800);
};

window.runAllModules = function() {
  ['analyst','predictor','coach','optimizer','schedule','risk','report'].forEach((m,i) => {
    setTimeout(() => runModule(m), i*300);
  });
};

// ── Module 4: Natural Language Parser ──────────────────────────────────────
window.runNLParser = function() {
  const text = document.getElementById('nlInput').value.trim();
  if (!text) { showToast('Please enter some text about your day'); return; }

  const result = document.getElementById('result-nl');
  result.style.display = 'block';
  result.innerHTML = '<div class="aie-loading">Extracting data...</div>';

  setTimeout(() => {
    const extracted = parseNaturalLanguage(text);
    result.innerHTML = `
      <div class="nl-result-title">✅ Extracted Data</div>
      <div class="nl-result-grid">
        ${extracted.sleep       ? `<div class="nl-item"><span class="nl-label">Sleep</span><span class="nl-val">${extracted.sleep}h</span></div>` : ''}
        ${extracted.productivity? `<div class="nl-item"><span class="nl-label">Productivity</span><span class="nl-val">${extracted.productivity}h</span></div>` : ''}
        ${extracted.exercise    ? `<div class="nl-item"><span class="nl-label">Exercise</span><span class="nl-val">${extracted.exercise}</span></div>` : ''}
        ${extracted.mood        ? `<div class="nl-item"><span class="nl-label">Mood</span><span class="nl-val">${extracted.mood}</span></div>` : ''}
        ${extracted.water       ? `<div class="nl-item"><span class="nl-label">Water</span><span class="nl-val">${extracted.water} glasses</span></div>` : ''}
        ${extracted.notes       ? `<div class="nl-item full"><span class="nl-label">Notes</span><span class="nl-val">${extracted.notes}</span></div>` : ''}
      </div>
      <button class="aie-apply-btn" onclick="applyExtractedData(${JSON.stringify(extracted).replace(/"/g,'&quot;')})">📥 Apply to Today's Data</button>`;
  }, 600);
};

function parseNaturalLanguage(text) {
  const t = text.toLowerCase();
  const data = {};

  // Sleep
  const sleepMatch = t.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\s*(?:of\s*)?sleep/i) || t.match(/slept\s*(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)/i);
  if (sleepMatch) data.sleep = parseFloat(sleepMatch[1]);

  // Productivity/Study
  const prodMatch = t.match(/(?:studied|worked|productivity)\s*(?:for\s*)?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)/i);
  if (prodMatch) data.productivity = parseFloat(prodMatch[1]);

  // Exercise
  if (t.includes('run') || t.includes('jog')) data.exercise = 'Running';
  else if (t.includes('gym') || t.includes('lift') || t.includes('weight')) data.exercise = 'Gym';
  else if (t.includes('yoga')) data.exercise = 'Yoga';
  else if (t.includes('walk')) data.exercise = 'Walking';
  else if (t.includes('swim')) data.exercise = 'Swimming';
  else if (t.includes('cycle') || t.includes('bike')) data.exercise = 'Cycling';
  else if (t.includes('exercise') || t.includes('workout')) data.exercise = 'Exercise';

  // Mood
  if (t.includes('great') || t.includes('amazing') || t.includes('excellent')) data.mood = 'Amazing';
  else if (t.includes('good') || t.includes('happy') || t.includes('energetic')) data.mood = 'Good';
  else if (t.includes('okay') || t.includes('fine') || t.includes('alright')) data.mood = 'Okay';
  else if (t.includes('bad') || t.includes('tired') || t.includes('low')) data.mood = 'Bad';
  else if (t.includes('terrible') || t.includes('awful') || t.includes('stressed')) data.mood = 'Terrible';

  // Water
  const waterMatch = t.match(/(\d+)\s*(?:glasses?|cups?)\s*(?:of\s*)?water/i);
  if (waterMatch) data.water = parseInt(waterMatch[1]);

  // Notes
  data.notes = text.length > 100 ? text.substring(0,100)+'...' : text;

  return data;
}

window.applyExtractedData = function(data) {
  if (data.sleep)        { metrics.sleep = data.sleep; const vs = document.getElementById('val-sleep'); if(vs) vs.textContent = data.sleep; }
  if (data.productivity) { metrics.studyhours = data.productivity; const vsh = document.getElementById('val-studyhours'); if(vsh) vsh.textContent = data.productivity; }
  if (data.water)        { metrics.water = data.water; }
  if (data.mood) {
    const moodMap = {'Terrible':1,'Bad':2,'Okay':3,'Good':4,'Amazing':5};
    metrics.mood = moodMap[data.mood] || 3;
  }

  if (window.fbDb) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}/daily`, TODAY), { metrics }, { merge: true });
  } else {
    localStorage.setItem(sk('metrics_'+TODAY), JSON.stringify(metrics));
  }
  
  showToast('✅ Data applied to today! Go back to dashboard to see updates.');
};

// ── AI Module Outputs ──────────────────────────────────────────────────────
function getModuleOutput(module) {
  const outputs = {
    analyst:   generateAnalyst(),
    predictor: generatePredictor(),
    coach:     generateCoach(),
    optimizer: generateOptimizer(),
    schedule:  generateSchedule(),
    risk:      generateRisk(),
    report:    generateReport(),
  };
  return outputs[module] || '<div class="aie-error">Module not found</div>';
}

function generateAnalyst() {
  const done = tasks.filter(t=>t.completed);
  const score = calcTodayScore();
  const sleep = parseFloat(metrics.sleep)||0;
  const mood = metrics.mood||0;

  let why = '';
  if (score >= 75) why = `Your score is high because you completed ${done.length}/${tasks.length} tasks, ${sleep>=7?'got good sleep ('+sleep+'h)':'logged '+sleep+'h sleep'}, and ${mood>=4?'your mood is positive':'you stayed consistent'}.`;
  else if (score >= 50) why = `Your score is moderate. You completed ${done.length}/${tasks.length} tasks, but ${sleep<7?'sleep was low ('+sleep+'h)':'there\'s room to improve task completion'}.`;
  else why = `Your score is low today. ${done.length===0?'No tasks completed yet.':'Only '+done.length+' tasks done.'} ${sleep<6?'Sleep was insufficient ('+sleep+'h).':''}`;

  const factors = [];
  if (done.length < tasks.length/2) factors.push('❌ Low task completion rate');
  if (sleep < 7) factors.push('😴 Insufficient sleep ('+sleep+'h vs 7–8h recommended)');
  if (!(metrics.exercises||[]).length) factors.push('🏃 No exercise logged');
  if ((metrics.water||0) < (metrics.waterGoal||8)*0.75) factors.push('💧 Low hydration');
  if (!factors.length) factors.push('✅ All key metrics are good!');

  const suggestions = [];
  if (done.length < tasks.length) suggestions.push('✅ Complete your remaining '+( tasks.length-done.length)+' task(s) before end of day');
  if (sleep < 7) suggestions.push('😴 Sleep 7–8 hours tonight for better cognitive performance');
  if (!(metrics.exercises||[]).length) suggestions.push('🏃 Add 20–30 mins of physical activity');
  if ((metrics.water||0) < (metrics.waterGoal||8)) suggestions.push('💧 Drink '+(metrics.waterGoal-metrics.water)+' more glasses of water');
  if (!suggestions.length) suggestions.push('🌟 You\'re doing great — keep the momentum!');

  return `
    <div class="aie-section">
      <div class="aie-section-title">📊 Score Analysis</div>
      <p class="aie-text">${why}</p>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🔍 Key Factors</div>
      ${factors.map(f=>`<div class="aie-factor">${f}</div>`).join('')}
    </div>
    <div class="aie-section">
      <div class="aie-section-title">💡 Actionable Suggestions</div>
      ${suggestions.slice(0,2).map(s=>`<div class="aie-suggestion">${s}</div>`).join('')}
    </div>`;
}

function generatePredictor() {
  const last7 = getLast7Moods();
  const sleepAvg = getLast7Sleep();
  const avgMood = last7.length ? Math.round(last7.reduce((a,b)=>a+b,0)/last7.length) : 3;

  let prediction = 'Neutral';
  let reasoning = '';
  if (avgMood >= 4 && sleepAvg >= 7) { prediction = 'Happy'; reasoning = 'Your mood has been consistently positive and sleep is good.'; }
  else if (avgMood <= 2 || sleepAvg < 6) { prediction = 'Stressed'; reasoning = 'Recent mood has been low and/or sleep is insufficient.'; }
  else if (avgMood >= 3 && sleepAvg >= 6.5) { prediction = 'Neutral to Happy'; reasoning = 'Mood and sleep are stable — you\'re in a good baseline state.'; }
  else { prediction = 'Neutral'; reasoning = 'Your patterns show moderate consistency.'; }

  const actions = [];
  if (sleepAvg < 7) actions.push('😴 Prioritize 7–8 hours of sleep tonight');
  if (avgMood < 3) actions.push('🧘 Try 10 minutes of meditation or journaling');
  if (!(metrics.exercises||[]).length) actions.push('🏃 Add physical activity — it boosts mood by 20%');
  if (!actions.length) actions.push('🌟 Keep your current routine — it\'s working!');

  return `
    <div class="aie-prediction-badge" style="background:${prediction.includes('Happy')?'#d1fae5':prediction.includes('Stressed')?'#fee2e2':'#fef3c7'};color:${prediction.includes('Happy')?'#065f46':prediction.includes('Stressed')?'#991b1b':'#92400e'}">
      <div class="pred-emoji">${prediction.includes('Happy')?'😄':prediction.includes('Stressed')?'😰':'😐'}</div>
      <div class="pred-label">Tomorrow's Predicted Mood</div>
      <div class="pred-val">${prediction}</div>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🧠 Reasoning</div>
      <p class="aie-text">${reasoning} Based on your last 7 days: average mood ${avgMood}/5, average sleep ${sleepAvg.toFixed(1)}h.</p>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">💡 Actions to Improve Mood</div>
      ${actions.slice(0,2).map(a=>`<div class="aie-suggestion">${a}</div>`).join('')}
    </div>`;
}

function generateCoach() {
  const exerciseDays = Object.values(history).slice(-7).filter(d=>(d.metrics?.exercises||[]).length>0).length;
  const studyAvg = Object.values(history).slice(-7).reduce((s,d)=>s+(parseFloat(d.metrics?.studyhours)||0),0)/7;
  const waterAvg = Object.values(history).slice(-7).reduce((s,d)=>s+(d.metrics?.water||0),0)/7;
  const sleepConsistency = getSleepConsistency();

  const scores = {exercise:exerciseDays*14, study:studyAvg*10, water:waterAvg*5, sleep:sleepConsistency*10};
  const sorted = Object.entries(scores).sort((a,b)=>b[1]-a[1]);
  const strongest = sorted[0][0];
  const weakest = sorted[sorted.length-1][0];

  const tips = [];
  if (weakest==='exercise') tips.push('🏃 Start with just 10 minutes of movement daily — consistency beats intensity');
  if (weakest==='study') tips.push('📚 Block 1 hour in your calendar for focused work — treat it like a meeting');
  if (weakest==='water') tips.push('💧 Set hourly reminders to drink water — aim for 1 glass per hour');
  if (weakest==='sleep') tips.push('😴 Set a consistent bedtime alarm — your body craves routine');
  if (strongest==='exercise') tips.push('💪 Your exercise consistency is excellent — consider increasing intensity');
  if (!tips.length) tips.push('🌟 All habits are strong — focus on maintaining consistency');

  return `
    <div class="aie-section">
      <div class="aie-section-title">💪 Strongest Habit</div>
      <div class="aie-habit-badge strong">${strongest.toUpperCase()} — You're crushing this! Keep it up.</div>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🎯 Weakest Habit</div>
      <div class="aie-habit-badge weak">${weakest.toUpperCase()} — This is your growth opportunity.</div>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">💡 Coaching Tips</div>
      ${tips.slice(0,2).map(t=>`<div class="aie-suggestion">${t}</div>`).join('')}
    </div>
    <div class="aie-motivation">🌟 You're building real discipline. Small daily wins compound into massive results. Keep going!</div>`;
}

function generateOptimizer() {
  const scores = Object.entries(history).slice(-14).map(([date,d])=>({date,score:d.score}));
  const peakDay = scores.length ? scores.reduce((max,d)=>d.score>max.score?d:max,scores[0]) : null;
  const peakTime = peakDay ? new Date(peakDay.date+'T00:00:00').toLocaleDateString('en-US',{weekday:'long'}) : 'Unknown';

  const sleepAvg = getLast7Sleep();
  const idealSleep = sleepAvg < 7 ? '10:30 PM – 6:30 AM' : sleepAvg > 9 ? '11:00 PM – 7:00 AM' : '11:00 PM – 7:00 AM';

  return `
    <div class="aie-section">
      <div class="aie-section-title">⏰ Best Time for Focused Work</div>
      <p class="aie-text">Based on your patterns, your peak performance day is <strong>${peakTime}</strong>. Schedule your most important tasks for mornings (9–11 AM) when cognitive function is highest.</p>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">😴 Ideal Sleep Schedule</div>
      <p class="aie-text">Your average sleep is ${sleepAvg.toFixed(1)}h. Recommended: <strong>${idealSleep}</strong> (7.5–8h). Consistent sleep/wake times improve sleep quality by 30%.</p>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">⚡ Optimization Tips</div>
      <div class="aie-suggestion">🧠 Block 90-minute deep work sessions in the morning — your brain's prefrontal cortex is sharpest then</div>
      <div class="aie-suggestion">📵 Turn off notifications during focus blocks — context switching reduces productivity by 40%</div>
    </div>`;
}

function generateSchedule() {
  const todayTasks = tasks.length;
  const todayDone = tasks.filter(t=>t.completed).length;
  const stress = todayTasks > 8 ? 'High' : todayTasks > 5 ? 'Moderate' : 'Low';

  return `
    <div class="aie-section">
      <div class="aie-section-title">📊 Today's Workload</div>
      <p class="aie-text">You have <strong>${todayTasks} tasks</strong> today (${todayDone} completed). Stress level: <strong>${stress}</strong>.</p>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">💡 Schedule Improvements</div>
      ${todayTasks>8?'<div class="aie-suggestion">⚠️ Your task list is overloaded — prioritize top 3 and defer the rest</div>':'<div class="aie-suggestion">✅ Your task load is manageable — maintain this balance</div>'}
      <div class="aie-suggestion">📅 Time-block your tasks in 90-minute chunks with 15-min breaks</div>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🛌 Recommended Break</div>
      <p class="aie-text">Take a 20-minute walk or power nap between 2–3 PM — this is when your circadian rhythm naturally dips.</p>
    </div>`;
}

function generateRisk() {
  const last7Scores = Object.values(history).slice(-7).map(d=>d.score);
  const avg = last7Scores.length ? last7Scores.reduce((a,b)=>a+b,0)/last7Scores.length : 0;
  const declining = last7Scores.length>=3 && last7Scores[last7Scores.length-1]<last7Scores[0]-10;
  const sleepAvg = getLast7Sleep();
  const moodAvg = getLast7Moods().reduce((a,b)=>a+b,0)/7;

  let risk = 'None';
  let signs = [];
  if (declining && sleepAvg<6.5 && moodAvg<3) { risk='Burnout Risk'; signs=['📉 Declining scores','😴 Chronic sleep deprivation','😞 Low mood trend']; }
  else if (sleepAvg<6) { risk='Fatigue Risk'; signs=['😴 Sleep averaging '+sleepAvg.toFixed(1)+'h (below 7h minimum)']; }
  else if (declining) { risk='Low Risk'; signs=['📉 Scores declining slightly — early warning']; }
  else { risk='None'; signs=['✅ All patterns look healthy']; }

  const actions = [];
  if (risk!=='None') {
    actions.push('🛌 Prioritize 8 hours of sleep for the next 3 nights');
    actions.push('📵 Reduce workload by 20% — delegate or defer non-critical tasks');
  } else {
    actions.push('🌟 Keep your current routine — it\'s sustainable');
    actions.push('📊 Continue tracking to catch early warning signs');
  }

  return `
    <div class="aie-risk-badge" style="background:${risk==='None'?'#d1fae5':risk.includes('Burnout')?'#fee2e2':'#fef3c7'};color:${risk==='None'?'#065f46':risk.includes('Burnout')?'#991b1b':'#92400e'}">
      <div class="risk-icon">${risk==='None'?'✅':risk.includes('Burnout')?'🚨':'⚠️'}</div>
      <div class="risk-label">Risk Level</div>
      <div class="risk-val">${risk}</div>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🔍 Warning Signs</div>
      ${signs.map(s=>`<div class="aie-factor">${s}</div>`).join('')}
    </div>
    <div class="aie-section">
      <div class="aie-section-title">💡 Preventive Actions</div>
      ${actions.map(a=>`<div class="aie-suggestion">${a}</div>`).join('')}
    </div>`;
}

function generateReport() {
  const done = tasks.filter(t=>t.completed);
  const score = calcTodayScore();
  const sleep = parseFloat(metrics.sleep)||0;
  const mood = metrics.mood||0;
  const moodLabels = ['','Terrible','Bad','Okay','Good','Amazing'];

  const summary = `Today you scored ${score}/100. You completed ${done.length} out of ${tasks.length} tasks, ${sleep?'slept '+sleep+' hours':'didn\'t log sleep'}, ${(metrics.water||0)?'drank '+(metrics.water||0)+' glasses of water':'didn\'t log water'}, and ${mood?'felt '+moodLabels[mood].toLowerCase():'didn\'t log mood'}.`;

  const positive = done.length>=tasks.length*0.75 ? `✅ Excellent task completion (${done.length}/${tasks.length})` :
                   sleep>=7 ? `😴 Great sleep (${sleep}h)` :
                   (metrics.water||0)>=(metrics.waterGoal||8) ? `💧 Hit your hydration goal` :
                   mood>=4 ? `😄 Positive mood today` :
                   `🌟 You showed up and tracked your day`;

  const improvement = done.length<tasks.length*0.5 ? `📋 Task completion — focus on your top 3 priorities tomorrow` :
                      sleep<7 ? `😴 Sleep — aim for 7–8 hours tonight` :
                      (metrics.water||0)<(metrics.waterGoal||8)*0.75 ? `💧 Hydration — drink more water throughout the day` :
                      !(metrics.exercises||[]).length ? `🏃 Physical activity — even 20 mins makes a difference` :
                      `🎯 Challenge yourself — raise your daily task targets`;

  return `
    <div class="aie-section">
      <div class="aie-section-title">📝 Day Summary</div>
      <p class="aie-text">${summary}</p>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🌟 Today's Win</div>
      <div class="aie-highlight positive">${positive}</div>
    </div>
    <div class="aie-section">
      <div class="aie-section-title">🎯 Improvement Area</div>
      <div class="aie-highlight improvement">${improvement}</div>
    </div>
    <div class="aie-motivation">💪 Every day is progress. You're building something real — one day at a time. Keep going!</div>`;
}

// ── Helpers ────────────────────────────────────────────────────────────────
function calcTodayScore() {
  const done = tasks.filter(t=>t.completed);
  if (!done.length) return 0;
  const completionScore = Math.round((done.length/Math.max(tasks.length,1))*25);
  const focusScore = Math.min(20, Math.round(((parseFloat(metrics.studyhours)||0)/6)*20));
  const sleepScore = (parseFloat(metrics.sleep)||0)>=7 ? 10 : Math.round(((parseFloat(metrics.sleep)||0)/7)*10);
  const waterScore = Math.round(Math.min(1,(metrics.water||0)/(metrics.waterGoal||8))*5);
  return Math.min(100, completionScore+focusScore+sleepScore+waterScore);
}

function getLast7Moods() {
  return Object.entries(history).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7).map(([,d])=>d.metrics?.mood||3);
}

function getLast7Sleep() {
  const sleeps = Object.values(history).slice(-7).map(d=>parseFloat(d.metrics?.sleep)||0).filter(s=>s>0);
  return sleeps.length ? sleeps.reduce((a,b)=>a+b,0)/sleeps.length : 0;
}

function getSleepConsistency() {
  const sleeps = Object.values(history).slice(-7).map(d=>parseFloat(d.metrics?.sleep)||0).filter(s=>s>0);
  if (sleeps.length<3) return 0;
  const avg = sleeps.reduce((a,b)=>a+b,0)/sleeps.length;
  const variance = sleeps.reduce((s,v)=>s+Math.abs(v-avg),0)/sleeps.length;
  return Math.max(0, 10-variance*2);
}

function showToast(msg) {
  let t=document.getElementById('aieToast');
  if(!t){t=document.createElement('div');t.id='aieToast';t.className='toast';document.body.appendChild(t);}
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2500);
}
