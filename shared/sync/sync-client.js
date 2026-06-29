/* ═══════════════════════════════════════════════════════════════
   GaleriaPro — Sync Client (Firestore)
   Dependencias: Firebase App + Auth + Firestore (cargadas vía CDN)
   Uso desde renderer:
     <script src="../../shared/sync/config.js"></script>
     <script src="../../shared/sync/sync-client.js"></script>
═══════════════════════════════════════════════════════════════ */
const SyncClient = (() => {
  let auth = null;
  let firestore = null;
  let currentUser = null;
  let initialized = false;
  let listeners = [];
  let pendingOps = 0;

  function init() {
    if (initialized) return;
    if (typeof firebase === 'undefined') {
      console.warn('[Sync] Firebase SDK no disponible');
      return;
    }
    try {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth();
      firestore = firebase.firestore();
      firestore.settings({ merge: true });

      auth.onAuthStateChanged(user => {
        currentUser = user;
        const ok = !!user;
        notifyListeners({ type: 'auth', user, connected: ok });
        if (ok) pullAllData(user.uid);
      });

      initialized = true;
      console.log('[Sync] Cliente inicializado');
    } catch (e) {
      console.error('[Sync] Error de inicialización:', e);
    }
  }

  // ─── Auth ──────────────────────────────────────────────────

  async function loginGoogle() {
    if (!auth) return null;
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await auth.signInWithPopup(provider);
      return result.user;
    } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user') console.error('[Sync] Login error:', e);
      return null;
    }
  }

  async function logout() {
    if (!auth) return;
    await auth.signOut();
    currentUser = null;
    notifyListeners({ type: 'auth', user: null, connected: false });
  }

  function getUser() { return currentUser; }
  function isConnected() { return !!currentUser; }

  // ─── Firestore helpers ────────────────────────────────────

  function userCol(uid) {
    return firestore.collection('galeriapro').doc('users').collection(uid);
  }

  async function pushDoc(collection, id, data) {
    if (!currentUser) return;
    pendingOps++;
    try {
      await userCol(currentUser.uid)
        .doc(collection)
        .collection('items')
        .doc(id)
        .set({ ...data, _updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
    } catch (e) {
      console.error(`[Sync] Error pushing ${collection}/${id}:`, e);
    } finally {
      pendingOps--;
      notifyListeners({ type: 'pendingOps', count: pendingOps });
    }
  }

  async function deleteDoc(collection, id) {
    if (!currentUser) return;
    pendingOps++;
    try {
      await userCol(currentUser.uid)
        .doc(collection)
        .collection('items')
        .doc(id)
        .delete();
    } catch (e) {
      console.error(`[Sync] Error deleting ${collection}/${id}:`, e);
    } finally {
      pendingOps--;
      notifyListeners({ type: 'pendingOps', count: pendingOps });
    }
  }

  async function pullAll(collection) {
    if (!currentUser) return [];
    try {
      const snapshot = await userCol(currentUser.uid)
        .doc(collection)
        .collection('items')
        .get();
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) {
      console.error(`[Sync] Error pulling ${collection}:`, e);
      return [];
    }
  }

  async function pullAllData(uid) {
    if (!uid) return;
    notifyListeners({ type: 'syncing', syncing: true });
    const [photos, videos, albums] = await Promise.all([
      pullAll('photos'),
      pullAll('videos'),
      pullAll('albums')
    ]);
    notifyListeners({
      type: 'pulled',
      photos,
      videos,
      albums,
      syncing: false
    });
  }

  // ─── Public API ───────────────────────────────────────────

  function pushPhoto(photo) {
    return pushDoc('photos', photo.id, photo);
  }

  function pushVideo(video) {
    return pushDoc('videos', video.id, video);
  }

  function pushAlbum(album) {
    return pushDoc('albums', album.id, album);
  }

  function deletePhoto(id) { return deleteDoc('photos', id); }
  function deleteVideo(id) { return deleteDoc('videos', id); }
  function deleteAlbum(id) { return deleteDoc('albums', id); }

  function onEvent(fn) {
    listeners.push(fn);
    return () => { listeners = listeners.filter(l => l !== fn); };
  }

  function notifyListeners(event) {
    listeners.forEach(fn => { try { fn(event); } catch(e) {} });
  }

  return {
    init,
    loginGoogle,
    logout,
    getUser,
    isConnected,
    pushPhoto,
    pushVideo,
    pushAlbum,
    deletePhoto,
    deleteVideo,
    deleteAlbum,
    onEvent,
  };
})();
