// ── DayScore Firebase Auth ───────────────────────────────────────────────────

const SESSION_KEY = 'fs_session';

// ── Helpers ────────────────────────────────────────────────────────────────
function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

// ── On page load: listen to Firebase Auth State ────────────────────────────
function initAuthListener() {
  if (window.fbAuth && window.fbOnAuthStateChanged) {
    window.fbOnAuthStateChanged(window.fbAuth, (user) => {
      if (user) {
        if (window.fbDb && window.fbGetDoc && window.fbDoc) {
          const userRef = window.fbDoc(window.fbDb, "users", user.uid);
          window.fbGetDoc(userRef).then((docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setSession({ uid: user.uid, email: user.email, name: data.name || user.displayName || user.email.split('@')[0], gender: data.gender || 'other' });
            } else {
              setSession({ uid: user.uid, email: user.email, name: user.displayName || user.email.split('@')[0], gender: 'other' });
            }
            if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname === '') {
              window.location.href = 'app.html';
            }
          });
        }
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthListener);
} else {
  initAuthListener();
}

// ── Tab Switch ─────────────────────────────────────────────────────────────
window.switchAuthTab = function(tab) {
  document.getElementById('loginForm').style.display  = tab === 'login'  ? 'block' : 'none';
  document.getElementById('signupForm').style.display = tab === 'signup' ? 'block' : 'none';
  document.getElementById('loginTabBtn').classList.toggle('active',  tab === 'login');
  document.getElementById('signupTabBtn').classList.toggle('active', tab === 'signup');
  clearMsg();
};

// ── Message helpers ────────────────────────────────────────────────────────
function showMsg(text, type = 'error') {
  const el = document.getElementById('authMsg');
  if(!el) return;
  el.textContent = text;
  el.className = 'auth-msg ' + type;
  el.style.display = 'block';
}
function clearMsg() {
  const el = document.getElementById('authMsg');
  if(el) el.style.display = 'none';
}
function setLoading(btnId, on) {
  const btn = document.getElementById(btnId);
  if(!btn) return;
  btn.querySelector('.btn-text').style.display   = on ? 'none'   : 'inline';
  btn.querySelector('.btn-loader').style.display = on ? 'inline' : 'none';
  btn.disabled = on;
}

// ── Login ──────────────────────────────────────────────────────────────────
window.handleLogin = async function(e) {
  e.preventDefault();
  clearMsg();

  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) { showMsg('Please fill in all fields.'); return; }

  setLoading('loginBtn', true);

  try {
    await window.fbSignInWithEmailAndPassword(window.fbAuth, email, password);
  } catch (error) {
    console.error(error);
    showMsg('Login failed: ' + error.message);
    setLoading('loginBtn', false);
  }
};

// ── Gender Select ──────────────────────────────────────────────────────────
window.selectGender = function(btn) {
  document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
};

// ── Signup ─────────────────────────────────────────────────────────────────
window.handleSignup = async function(e) {
  e.preventDefault();
  clearMsg();

  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirm  = document.getElementById('signupConfirm').value;
  const genderBtn = document.querySelector('.gender-btn.active');
  const gender   = genderBtn ? genderBtn.dataset.val : 'other';

  if (!name || !email || !password) { showMsg('Please fill in all fields.'); return; }
  if (password.length < 6)          { showMsg('Password must be at least 6 characters.'); return; }
  if (password !== confirm)         { showMsg('Passwords do not match.'); return; }

  setLoading('signupBtn', true);

  try {
    const userCredential = await window.fbCreateUserWithEmailAndPassword(window.fbAuth, email, password);
    const user = userCredential.user;
    
    if (window.fbDb && window.fbSetDoc && window.fbDoc) {
      await window.fbSetDoc(window.fbDoc(window.fbDb, "users", user.uid), {
        name: name,
        email: email,
        gender: gender,
        createdAt: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error(error);
    showMsg('Signup failed: ' + error.message);
    setLoading('signupBtn', false);
  }
};

// ── Google Login ───────────────────────────────────────────────────────────
window.handleGoogleLogin = async function() {
  clearMsg();
  try {
    const provider = new window.fbGoogleAuthProvider();
    const result = await window.fbSignInWithPopup(window.fbAuth, provider);
    const user = result.user;

    if (window.fbDb && window.fbGetDoc && window.fbSetDoc && window.fbDoc) {
      const userRef = window.fbDoc(window.fbDb, "users", user.uid);
      const docSnap = await window.fbGetDoc(userRef);
      if (!docSnap.exists()) {
        await window.fbSetDoc(userRef, {
          name: user.displayName,
          email: user.email,
          gender: 'other',
          createdAt: new Date().toISOString()
        });
      }
    }
  } catch (error) {
    console.error(error);
    showMsg('Google Sign-In failed: ' + error.message, 'error');
  }
};

// ── Forgot Password ────────────────────────────────────────────────────────
window.handleForgotPassword = function() {
  showMsg('Forgot password flow needs Firebase Reset Password integration.', 'info');
};

// ── Password Toggle ────────────────────────────────────────────────────────
window.togglePw = function(inputId, btn) {
  const input = document.getElementById(inputId);
  if(!input) return;
  const isText = input.type === 'text';
  input.type = isText ? 'password' : 'text';
  btn.textContent = isText ? '👁' : '🙈';
};
