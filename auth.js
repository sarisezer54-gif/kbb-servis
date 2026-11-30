import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence,
  setPersistence, onAuthStateChanged, signInWithEmailAndPassword, signOut
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import {
  get, getDatabase, ref, set, update, onValue
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js';

const app = initializeApp({
  apiKey: 'AIzaSyCBIREjqlWDRtb6JMta0SgIL9SGlrFLOtM',
  authDomain: 'kbb-servis.firebaseapp.com',
  databaseURL: 'https://kbb-servis-default-rtdb.firebaseio.com',
  projectId: 'kbb-servis',
  appId: '1:48456916857:web:fec671b54dddea4cd9d9a8'
});

// Kalıcı oturum yalnızca "Bu cihazda açık kalsın" seçilirse kullanılır; aksi halde oturum bellekte tutulur.
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence] });
const database = getDatabase(app);
const form = document.getElementById('login-form');
const message = document.getElementById('lerr');
const submit = document.getElementById('lbtn');
const remember = document.getElementById('lremember');
const screen = document.getElementById('lscrn');
const shell = document.getElementById('kbb-app');
const REMEMBER_KEY = 'kbb-remember';
let workspaceUser = null;
let logoutTimer;
let starting = false;

function rememberOn() {
  try { return localStorage.getItem(REMEMBER_KEY) === '1'; } catch { return false; }
}
function sessionLength() {
  // Paylaşılan bilgisayarlarda 30 dk hareketsizlikte çıkış; kişisel cihazda 12 saat.
  return rememberOn() ? 12 * 60 * 60 * 1000 : 30 * 60 * 1000;
}
function recordRef(path) {
  return ref(database, ['kbb2026', path].filter(Boolean).join('/'));
}
function requireUser() {
  if (!workspaceUser || auth.currentUser !== workspaceUser) throw new Error('Oturum gerekli.');
}

window.kbbDatabase = {
  async read(path = '') {
    requireUser();
    return (await get(recordRef(path))).val();
  },
  async write(path, value) {
    requireUser();
    await set(recordRef(path), value === undefined ? null : JSON.parse(JSON.stringify(value)));
  },
  // Birden çok yolu tek seferde (atomik) yazar: { 'servis': {...}, 'yedekler/x': {...} }
  async update(path, values) {
    requireUser();
    await update(recordRef(path), JSON.parse(JSON.stringify(values)));
  },
  // Anlık dinleme: değişiklik olduğu anda cb çağrılır. Dönüş: dinlemeyi bırakan fonksiyon.
  subscribe(path, cb, onError) {
    requireUser();
    return onValue(recordRef(path), snap => cb(snap.val()), err => onError?.(err));
  },
  get userEmail() { return workspaceUser?.email || ''; }
};

async function closeSession() {
  workspaceUser = null;
  clearTimeout(logoutTimer);
  try { localStorage.removeItem(REMEMBER_KEY); } catch {}
  shell.hidden = true;
  document.querySelector('#vizit-panel[open]')?.close();
  screen.classList.add('show');
  try {
    await signOut(auth);
  } finally {
    // Sayfayı yenilemek eski arayüzde bellekte kalan hasta kayıtlarını da temizler.
    location.replace(location.pathname);
  }
}

function extendSession() {
  if (!workspaceUser) return;
  clearTimeout(logoutTimer);
  logoutTimer = setTimeout(() => void closeSession(), sessionLength());
}

async function enter(user) {
  if (starting) return;
  starting = true;
  workspaceUser = user;
  try {
    // Uygulama betikleri henüz yüklenmediyse bekle
    for (let i = 0; !window.startApp && i < 250; i++) await new Promise(r => setTimeout(r, 40));
    await window.startApp();
    shell.hidden = false;
    screen.classList.remove('show');
    message.textContent = '';
    extendSession();
  } finally {
    starting = false;
  }
}

window.kbbEndSession = closeSession;
document.getElementById('kbb-signout').addEventListener('click', () => void closeSession());
for (const event of ['pointerdown', 'keydown']) {
  document.addEventListener(event, extendSession, { passive: true });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const keep = !!remember?.checked;
  submit.disabled = true;
  message.textContent = 'Oturum doğrulanıyor…';
  try {
    await setPersistence(auth, keep ? indexedDBLocalPersistence : inMemoryPersistence);
    try { keep ? localStorage.setItem(REMEMBER_KEY, '1') : localStorage.removeItem(REMEMBER_KEY); } catch {}
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    await enter(user);
  } catch (error) {
    workspaceUser = null;
    await signOut(auth).catch(() => {});
    message.textContent = error.code === 'auth/network-request-failed'
      ? 'Bağlantı kurulamadı. Tekrar deneyin.'
      : 'Giriş yapılamadı. Bilgilerinizi veya servis erişiminizi kontrol edin.';
  } finally {
    form.elements.password.value = '';
    submit.disabled = false;
  }
});

// "Bu cihazda açık kalsın" seçilmiş bir oturum varsa şifre sormadan aç.
const stopWatching = onAuthStateChanged(auth, user => {
  stopWatching();
  if (user && rememberOn()) {
    message.textContent = 'Oturum açılıyor…';
    enter(user).catch(() => {
      message.textContent = 'Oturum süresi dolmuş. Lütfen tekrar giriş yapın.';
      submit.disabled = false;
    });
  } else {
    if (user) signOut(auth).catch(() => {});
    message.textContent = '';
    submit.disabled = false;
  }
});
