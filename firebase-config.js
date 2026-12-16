// ============================================================================
// KONFIGURASI & ENGINE CLOUD FIREBASE — JSIT WILAYAH LAMPUNG
// ============================================================================

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDMRhRSmsB4iHm36YOC_0fTSXVnTy_46Ws",
  authDomain: "kegiatan-jsit-lampung.firebaseapp.com",
  projectId: "kegiatan-jsit-lampung",
  storageBucket: "kegiatan-jsit-lampung.firebasestorage.app",
  messagingSenderId: "1009523364158",
  appId: "1:1009523364158:web:e3e8c87b0dc45523c49c6f"
};

window.JSIT_CLOUD = (function () {
  let db = null;
  let auth = null;
  let isReady = false;
  const DOC_COLLECTION = 'jsit_portal_state';
  const DOC_ID = 'main_state_v1';

  async function init() {
    try {
      if (typeof firebase === 'undefined' || !window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.projectId) {
        return false;
      }
      if (!firebase.apps.length) {
        firebase.initializeApp(window.FIREBASE_CONFIG);
      }
      auth = firebase.auth();
      db = firebase.firestore();

      if (!auth.currentUser) {
        await auth.signInAnonymously();
      }
      isReady = true;
      window.JSIT_CLOUD.isReady = true;
      return true;
    } catch (err) {
      console.error('Firebase Init Error:', err);
      isReady = false;
      window.JSIT_CLOUD.isReady = false;
      return false;
    }
  }

  async function fetchPortalState() {
    if (!isReady || !db) return null;
    try {
      const snap = await db.collection(DOC_COLLECTION).doc(DOC_ID).get();
      if (snap.exists && snap.data() && snap.data().payload) {
        return JSON.parse(snap.data().payload);
      }
      return null;
    } catch (err) {
      console.error('Firestore Fetch Error:', err);
      return null;
    }
  }

  async function savePortalState(stateObj) {
    if (!isReady || !db) return false;
    try {
      await db.collection(DOC_COLLECTION).doc(DOC_ID).set({
        payload: JSON.stringify(stateObj),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return true;
    } catch (err) {
      console.error('Firestore Save Error:', err);
      return false;
    }
  }

  function subscribePortalState(callback) {
    if (!isReady || !db || typeof callback !== 'function') return null;
    return db.collection(DOC_COLLECTION).doc(DOC_ID).onSnapshot(
      (snap) => {
        if (snap.exists && snap.data() && snap.data().payload) {
          try {
            callback(JSON.parse(snap.data().payload));
          } catch (e) {
            console.warn('Gagal parse snapshot Firestore:', e);
          }
        }
      },
      (err) => console.warn('Firestore Realtime Listener Error:', err)
    );
  }

  return {
    get isReady() {
      return isReady;
    },
    set isReady(val) {
      isReady = Boolean(val);
    },
    init,
    fetchPortalState,
    savePortalState,
    subscribePortalState
  };
})();
