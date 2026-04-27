import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { initializeAppCheck, ReCaptchaV3Provider } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app-check.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCBVYNerT8-kl9M9iijq9eIOwgUjzoWUf4",
  authDomain: "dayscore-e3a0b.firebaseapp.com",
  projectId: "dayscore-e3a0b",
  storageBucket: "dayscore-e3a0b.firebasestorage.app",
  messagingSenderId: "793056664996",
  appId: "1:793056664996:web:cf533cb8daf46dcb673531",
  measurementId: "G-18Y5M866Z9"
};

// Initialize Firebase ONCE
const app = initializeApp(firebaseConfig);

// App Check
initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider('6Ld3o8wsAAAAACPt1kN20gGYwA6wi9E-c3jTiINi'),
  isTokenAutoRefreshEnabled: true
});

// Services
const auth = getAuth(app);
const db = getFirestore(app);

// Expose globally
window.fbAuth = auth;
window.fbDb = db;
window.fbOnAuthStateChanged = onAuthStateChanged;
window.fbSignInWithEmailAndPassword = signInWithEmailAndPassword;
window.fbCreateUserWithEmailAndPassword = createUserWithEmailAndPassword;
window.fbSignOut = signOut;
window.fbGoogleAuthProvider = GoogleAuthProvider;
window.fbSignInWithPopup = signInWithPopup;

window.fbDoc = doc;
window.fbSetDoc = setDoc;
window.fbGetDoc = getDoc;
window.fbUpdateDoc = updateDoc;