// ── DayScore Profile Page ─────────────────────────────────────────────────
const SESSION_KEY = 'fs_session';
const USERS_KEY   = 'fs_users';

let currentSession = null;
let avatarColor = '#6366f1';

let g_history = {};
let g_habits = [];
let g_profile = {};
let g_prefs = {};
let g_tasks = [];
let g_metrics = {};

// ── Auth Guard ─────────────────────────────────────────────────────────────
async function initProfileApp() {
  currentSession = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  if (!currentSession) { window.location.href = 'index.html'; return; }

  if (window.fbDb && window.fbGetDoc && window.fbDoc) {
    const TODAY = new Date().toLocaleDateString('en-CA');
    const uRef = `users/${currentSession.uid}`;
    
    const dailySnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef+'/daily', TODAY));
    if(dailySnap.exists()) {
      g_tasks = dailySnap.data().tasks || [];
      g_metrics = dailySnap.data().metrics || {};
    }
    
    const habitsSnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef+'/global', 'habits'));
    if(habitsSnap.exists()) g_habits = habitsSnap.data().habits || [];
    
    const historySnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef+'/global', 'history'));
    if(historySnap.exists()) g_history = historySnap.data().history || {};
    
    const profSnap = await window.fbGetDoc(window.fbDoc(window.fbDb, uRef, 'profileData'));
    if(profSnap.exists()) {
      const pd = profSnap.data();
      g_profile = pd.profile || {};
      g_prefs = pd.prefs || {};
    }
  } else {
    const TODAY = new Date().toLocaleDateString('en-CA');
    g_history = JSON.parse(localStorage.getItem(sk('history')) || '{}');
    g_habits = JSON.parse(localStorage.getItem(sk('habits')) || '[]');
    g_profile = JSON.parse(localStorage.getItem(sk('profile')) || '{}');
    g_prefs = JSON.parse(localStorage.getItem(sk('prefs')) || '{}');
    g_tasks = JSON.parse(localStorage.getItem(sk('tasks_' + TODAY)) || '[]');
  }

  document.getElementById('authLoader').style.display = 'none';
  document.getElementById('profileApp').style.display = 'block';

  // Apply gender theme
  const gender = currentSession.gender || 'other';
  if (gender === 'female') document.body.classList.add('theme-female');
  else if (gender === 'male') document.body.classList.add('theme-male');

  loadProfile();
  loadStats();
  loadAchievements();
  loadLevel();
  loadPreferences();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProfileApp);
} else {
  initProfileApp();
}

window.handleLogout = function() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
};

// ── Helpers ────────────────────────────────────────────────────────────────
function sk(k) { return `fs_${currentSession.uid}_${k}`; }
function getHistory() { return g_history; }
function getHabits()  { return g_habits; }
function getProfileData() { return g_profile; }
function saveProfileData(data) { 
  g_profile = data; 
  if (window.fbDb) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}`, 'profileData'), { profile: g_profile }, { merge: true });
  } else {
    localStorage.setItem(sk('profile'), JSON.stringify(data)); 
  }
}

function hashPassword(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = (Math.imul(31, h) + pw.charCodeAt(i)) | 0;
  return h.toString(36);
}

// ── Load Profile ───────────────────────────────────────────────────────────
function loadProfile() {
  const profile = getProfileData();
  const name    = currentSession.name || currentSession.email.split('@')[0];
  const initial = name.charAt(0).toUpperCase();

  avatarColor = profile.avatarColor || '#6366f1';

  // Hero
  document.getElementById('heroName').textContent  = name;
  document.getElementById('heroEmail').textContent = currentSession.email;

  // Avatar
  const avatarEl = document.getElementById('avatarBig');
  const avatarImg = document.getElementById('avatarImg');
  if (profile.avatarImg) {
    avatarImg.src = profile.avatarImg;
    avatarImg.style.display = 'block';
    avatarEl.style.display = 'none';
  } else {
    avatarEl.textContent = initial;
    avatarEl.style.background = `linear-gradient(135deg, ${avatarColor}, ${shiftColor(avatarColor)})`;
    avatarEl.style.display = 'flex';
    avatarImg.style.display = 'none';
  }

  // Badges
  const history = getHistory();
  const scores  = Object.values(history).map(d => d.score);
  const badges  = [];
  if (scores.length >= 7)  badges.push('7-Day Streak 🔥');
  if (scores.some(s => s >= 90)) badges.push('Perfect Day 🚀');
  if (scores.length >= 30) badges.push('30-Day Veteran 🏅');
  if (getHabits().some(h => h.streak >= 7)) badges.push('Habit Master 🔁');
  if (!badges.length) badges.push('New Member ⭐');
  document.getElementById('heroBadges').innerHTML = badges.map(b => `<span class="hero-badge">${b}</span>`).join('');

  // Form fields
  document.getElementById('editName').value       = name;
  document.getElementById('editEmail').value      = currentSession.email;
  document.getElementById('editBio').value        = profile.bio || '';
  document.getElementById('editOccupation').value = profile.occupation || '';
  document.getElementById('scoreGoal').value      = profile.scoreGoal || 75;

  // Restore gender
  const gender = currentSession.gender || 'other';
  const gBtn = document.querySelector(`#profileGenderSelect .gender-btn[data-val="${gender}"]`);
  if (gBtn) gBtn.classList.add('active');

  // Show wellness link for female users
  const wLink = document.getElementById('wellnessProfileLink');
  if (wLink) wLink.style.display = gender === 'female' ? 'block' : 'none';

  updateGoalLabel();
}

// ── Load Stats ─────────────────────────────────────────────────────────────
function loadStats() {
  const history = getHistory();
  const scores  = Object.values(history).map(d => d.score).filter(s => s > 0);
  const habits  = getHabits();
  const todayTasks = g_tasks;

  const totalDays   = scores.length;
  const avgScore    = scores.length ? Math.round(scores.reduce((a,b) => a+b, 0) / scores.length) : 0;
  const bestScore   = scores.length ? Math.max(...scores) : 0;
  const totalTasks  = Object.keys(history).reduce((sum, date) => sum + (history[date].taskCount || 0), 0);
  const maxStreak   = habits.length ? Math.max(...habits.map(h => h.streak || 0), 0) : 0;
  const daysAbove75 = scores.filter(s => s >= 75).length;

  document.getElementById('allTimeStats').innerHTML = [
    { val: totalDays,   label: 'Days Tracked' },
    { val: avgScore,    label: 'Avg Score' },
    { val: bestScore,   label: 'Best Score' },
    { val: totalTasks,  label: 'Total Tasks' },
    { val: maxStreak,   label: 'Best Streak' },
    { val: daysAbove75, label: 'Days ≥ 75' },
  ].map(s => `
    <div class="stat-item">
      <div class="stat-item-val">${s.val}</div>
      <div class="stat-item-label">${s.label}</div>
    </div>
  `).join('');
}

// ── Load Achievements ──────────────────────────────────────────────────────
function loadAchievements() {
  const history = getHistory();
  const scores  = Object.values(history).map(d => d.score);
  const habits  = getHabits();
  const totalDays = scores.length;

  const all = [
    { icon:'🌱', name:'First Step',      desc:'Log your first day',          unlocked: totalDays >= 1 },
    { icon:'🔥', name:'On Fire',         desc:'Score 80+ three days in a row', unlocked: hasConsecutiveHighScores(history, 80, 3) },
    { icon:'🚀', name:'Perfect Day',     desc:'Score 90 or above',           unlocked: scores.some(s => s >= 90) },
    { icon:'💧', name:'Hydration Hero',  desc:'Log water for 7 days',        unlocked: countDaysWithWater(history) >= 7 },
    { icon:'😴', name:'Sleep Champion',  desc:'Log 7+ hrs sleep for 5 days', unlocked: countGoodSleepDays(history) >= 5 },
    { icon:'🏃', name:'Active Week',     desc:'Exercise 5 days in a week',   unlocked: countExerciseDays(history) >= 5 },
    { icon:'📅', name:'Consistent',      desc:'Track for 7 days total',      unlocked: totalDays >= 7 },
    { icon:'🏅', name:'Veteran',         desc:'Track for 30 days total',     unlocked: totalDays >= 30 },
    { icon:'🔁', name:'Habit Builder',   desc:'Maintain a 7-day habit streak', unlocked: habits.some(h => (h.streak||0) >= 7) },
    { icon:'⚡', name:'Excellent Week',  desc:'Average score 75+ over 7 days', unlocked: getWeekAvg(history) >= 75 },
  ];

  document.getElementById('achievementsGrid').innerHTML = all.map(a => `
    <div class="achievement ${a.unlocked ? 'unlocked' : 'locked'}">
      <div class="achievement-icon">${a.icon}</div>
      <div class="achievement-name">${a.name}</div>
      <div class="achievement-desc">${a.desc}</div>
    </div>
  `).join('');
}

function hasConsecutiveHighScores(history, threshold, days) {
  const sorted = Object.entries(history).sort((a,b) => a[0].localeCompare(b[0]));
  let streak = 0;
  for (const [,data] of sorted) {
    if (data.score >= threshold) { streak++; if (streak >= days) return true; }
    else streak = 0;
  }
  return false;
}
function countDaysWithWater(history) {
  return Object.values(history).filter(d => (d.metrics?.water || 0) > 0).length;
}
function countGoodSleepDays(history) {
  return Object.values(history).filter(d => (parseFloat(d.metrics?.sleep) || 0) >= 7).length;
}
function countExerciseDays(history) {
  return Object.values(history).filter(d => (d.metrics?.exercises?.length || 0) > 0).length;
}
function getWeekAvg(history) {
  const recent = Object.entries(history).sort((a,b) => b[0].localeCompare(a[0])).slice(0,7).map(([,d]) => d.score);
  return recent.length ? Math.round(recent.reduce((a,b) => a+b, 0) / recent.length) : 0;
}

// ── Load Level ─────────────────────────────────────────────────────────────
function loadLevel() {
  const history = getHistory();
  const scores  = Object.values(history).map(d => d.score).filter(s => s > 0);
  const totalDays = scores.length;
  const avgScore  = scores.length ? Math.round(scores.reduce((a,b) => a+b, 0) / scores.length) : 0;
  const xp = totalDays * 10 + avgScore * 2;

  const levels = [
    { name:'Beginner',     icon:'🌱', min:0,    max:100,  desc:'Just getting started' },
    { name:'Explorer',     icon:'🔍', min:100,  max:300,  desc:'Building good habits' },
    { name:'Achiever',     icon:'⚡', min:300,  max:600,  desc:'Consistent performer' },
    { name:'Champion',     icon:'🏆', min:600,  max:1000, desc:'High performer' },
    { name:'Elite',        icon:'🚀', min:1000, max:1500, desc:'Top-tier productivity' },
    { name:'Legend',       icon:'👑', min:1500, max:9999, desc:'Productivity master' },
  ];

  const level = levels.slice().reverse().find(l => xp >= l.min) || levels[0];
  const nextLevel = levels[levels.indexOf(level) + 1];
  const progress = nextLevel
    ? Math.round(((xp - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;

  document.getElementById('levelSection').innerHTML = `
    <div class="level-badge">
      <div class="level-icon">${level.icon}</div>
      <div>
        <div class="level-name">${level.name}</div>
        <div class="level-desc">${level.desc}</div>
      </div>
    </div>
    <div class="level-progress-wrap">
      <div class="level-progress-label">
        <span>${xp} XP</span>
        <span>${nextLevel ? nextLevel.min + ' XP to ' + nextLevel.name : 'Max Level!'}</span>
      </div>
      <div class="level-progress-track">
        <div class="level-progress-fill" style="width:${progress}%"></div>
      </div>
    </div>
  `;
}

// ── Load Preferences ───────────────────────────────────────────────────────
function loadPreferences() {
  const prefs = g_prefs;
  document.getElementById('pref-reminder').checked = prefs.reminder ?? false;
  document.getElementById('pref-quotes').checked   = prefs.quotes   ?? true;
  document.getElementById('pref-confetti').checked = prefs.confetti ?? true;
  document.getElementById('pref-sounds').checked   = prefs.sounds   ?? false;
}

window.savePref = function(key, val) {
  g_prefs[key] = val;
  if (window.fbDb) {
    window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}`, 'profileData'), { prefs: g_prefs }, { merge: true });
  } else {
    localStorage.setItem(sk('prefs'), JSON.stringify(g_prefs));
  }
  showToast('Preference saved ✓');
};

// ── Save Profile ───────────────────────────────────────────────────────────
window.selectProfileGender = function(btn) {
  document.querySelectorAll('#profileGenderSelect .gender-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
};

window.saveProfile = function() {
  const name       = document.getElementById('editName').value.trim();
  const bio        = document.getElementById('editBio').value.trim();
  const occupation = document.getElementById('editOccupation').value.trim();
  const scoreGoal  = parseInt(document.getElementById('scoreGoal').value);
  const genderBtn  = document.querySelector('#profileGenderSelect .gender-btn.active');
  const gender     = genderBtn ? genderBtn.dataset.val : (currentSession.gender || 'other');

  if (!name) { showProfileMsg('profileMsg', 'Name cannot be empty.', 'error'); return; }

  currentSession.name   = name;
  currentSession.gender = gender;
  localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));

  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  if (users[currentSession.email]) {
    users[currentSession.email].name   = name;
    users[currentSession.email].gender = gender;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  const profile = getProfileData();
  profile.bio = bio; profile.occupation = occupation; profile.scoreGoal = scoreGoal;
  saveProfileData(profile);

  document.getElementById('heroName').textContent  = name;
  document.getElementById('avatarBig').textContent = name.charAt(0).toUpperCase();

  // Show/hide wellness link based on gender
  const wLink = document.getElementById('wellnessProfileLink');
  if (wLink) wLink.style.display = gender === 'female' ? 'block' : 'none';

  showProfileMsg('profileMsg', '✅ Profile updated successfully!', 'success');
};

// ── Change Password ────────────────────────────────────────────────────────
window.changePassword = function() {
  const current = document.getElementById('currentPw').value;
  const newPw   = document.getElementById('newPw').value;
  const confirm = document.getElementById('confirmPw').value;

  if (!current || !newPw || !confirm) { showProfileMsg('pwMsg', 'Please fill in all fields.', 'error'); return; }
  if (newPw.length < 6)               { showProfileMsg('pwMsg', 'New password must be at least 6 characters.', 'error'); return; }
  if (newPw !== confirm)              { showProfileMsg('pwMsg', 'Passwords do not match.', 'error'); return; }

  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  const user  = users[currentSession.email];

  if (!user || user.password !== hashPassword(current)) {
    showProfileMsg('pwMsg', 'Current password is incorrect.', 'error');
    return;
  }

  user.password = hashPassword(newPw);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  document.getElementById('currentPw').value = '';
  document.getElementById('newPw').value     = '';
  document.getElementById('confirmPw').value = '';

  showProfileMsg('pwMsg', '✅ Password updated successfully!', 'success');
};

// ── Avatar Upload ──────────────────────────────────────────────────────────
window.uploadAvatar = function(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('Image must be under 2MB'); return; }

  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    // Show image, hide initial
    const img = document.getElementById('avatarImg');
    const big = document.getElementById('avatarBig');
    img.src = dataUrl;
    img.style.display = 'block';
    big.style.display = 'none';

    // Save to profile
    const profile = getProfileData();
    profile.avatarImg = dataUrl;
    saveProfileData(profile);

    // Update session
    currentSession.avatar = dataUrl;
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));

    showToast('Profile photo updated ✓');
  };
  reader.readAsDataURL(file);
};

// ── Avatar Color ───────────────────────────────────────────────────────────
window.changeAvatarColor = function(color) {
  avatarColor = color;
  const avatarEl = document.getElementById('avatarBig');
  avatarEl.style.background = `linear-gradient(135deg, ${color}, ${shiftColor(color)})`;
  const profile = getProfileData();
  profile.avatarColor = color;
  saveProfileData(profile);
  showToast('Avatar color updated ✓');
};

function shiftColor(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgb(${Math.min(255,r+40)},${Math.min(255,g+20)},${Math.min(255,b+60)})`;
}

// ── Goal Label ─────────────────────────────────────────────────────────────
window.updateGoalLabel = function() {
  document.getElementById('goalLabel').textContent = document.getElementById('scoreGoal').value;
};

// ── Danger Zone ────────────────────────────────────────────────────────────
window.clearTodayData = function() {
  showModal('🗑️', 'Clear Today\'s Data?', 'This will reset all tasks and metrics for today. This cannot be undone.', async () => {
    const TODAY = new Date().toLocaleDateString('en-CA');
    if (window.fbDb) {
      await window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}/daily`, TODAY), { tasks: [], metrics: {} });
    } else {
      localStorage.removeItem(sk('tasks_' + TODAY));
      localStorage.removeItem(sk('metrics_' + TODAY));
    }
    showToast('Today\'s data cleared ✓');
  });
};

window.clearHistory = function() {
  showModal('📅', 'Delete All History?', 'All your score history and past data will be permanently deleted.', async () => {
    if (window.fbDb) {
      await window.fbSetDoc(window.fbDoc(window.fbDb, `users/${currentSession.uid}/global`, 'history'), { history: {} });
    } else {
      localStorage.removeItem(sk('history'));
    }
    g_history = {};
    loadStats();
    loadAchievements();
    loadLevel();
    showToast('History cleared ✓');
  });
};

window.deleteAccount = function() {
  showModal('⚠️', 'Delete Account?', 'This will permanently delete your account and ALL data. This action cannot be undone.', () => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(`fs_${currentSession.uid}_`));
    keys.forEach(k => localStorage.removeItem(k));
    localStorage.removeItem(SESSION_KEY);
    if (window.fbDb && window.fbAuth.currentUser) {
      window.fbAuth.currentUser.delete().then(() => {
        window.location.href = 'index.html';
      }).catch((e) => {
        showToast('Requires recent login to delete account');
      });
    } else {
      window.location.href = 'index.html';
    }
  }, true);
};

// ── Modal ──────────────────────────────────────────────────────────────────
function showModal(icon, title, desc, onConfirm, isDanger = false) {
  document.getElementById('modalIcon').textContent  = icon;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalDesc').textContent  = desc;
  const confirmBtn = document.getElementById('modalConfirmBtn');
  confirmBtn.textContent = isDanger ? 'Yes, Delete' : 'Confirm';
  confirmBtn.style.background = isDanger
    ? 'linear-gradient(135deg,#ef4444,#dc2626)'
    : 'linear-gradient(135deg,#6366f1,#8b5cf6)';
  confirmBtn.onclick = () => { closeModal(); onConfirm(); };
  document.getElementById('modalOverlay').classList.add('active');
}
window.closeModal = function() {
  document.getElementById('modalOverlay').classList.remove('active');
};

// ── Password Toggle ────────────────────────────────────────────────────────
window.togglePwField = function(id, btn) {
  const input = document.getElementById(id);
  input.type = input.type === 'text' ? 'password' : 'text';
  btn.textContent = input.type === 'text' ? '🙈' : '👁';
};

// ── Helpers ────────────────────────────────────────────────────────────────
function showProfileMsg(elId, text, type) {
  const el = document.getElementById(elId);
  el.textContent = text;
  el.className = 'profile-msg ' + type;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

function showToast(msg) {
  let t = document.getElementById('profileToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'profileToast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}
