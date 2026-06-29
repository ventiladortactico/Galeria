/**
 * Sync Firestore — esqueleto listo para implementar.
 * Dependencias: firebase (vía CDN o npm: firebase + firebase/firestore + firebase/auth)
 *
 * USO:
 *   import { sync } from '../db/sync';
 *   await sync.loginGoogle();
 *   sync.pushPhoto(photo);
 *   sync.onEvent((ev) => console.log(ev));
 */

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const FIREBASE_CONFIG = {
  apiKey: 'TU_API_KEY',
  authDomain: 'TU_PROJECT.firebaseapp.com',
  projectId: 'TU_PROJECT_ID',
  storageBucket: 'TU_PROJECT.appspot.com',
  messagingSenderId: 'TU_MESSAGING_SENDER_ID',
  appId: 'TU_APP_ID',
};

type SyncEvent =
  | { type: 'auth'; user: unknown; connected: boolean }
  | { type: 'syncing'; syncing: boolean }
  | { type: 'pulled'; photos: unknown[]; videos: unknown[]; albums: unknown[] };

type Listener = (ev: SyncEvent) => void;

class SyncEngine {
  private listeners: Listener[] = [];
  private initialized = false;
  private auth: any = null;
  private firestore: any = null;
  private currentUser: any = null;

  async init() {
    if (this.initialized) return;
    try {
      // Dynamic import to avoid requiring firebase when not used
      const firebase = await import('firebase/compat/app').catch(() => null);
      if (!firebase) {
        console.warn('[Sync] Firebase no disponible');
        return;
      }
      await import('firebase/compat/auth');
      await import('firebase/compat/firestore');

      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      this.auth = firebase.auth();
      this.firestore = firebase.firestore();
      this.firestore.settings({ merge: true });

      this.auth.onAuthStateChanged((user: any) => {
        this.currentUser = user;
        this.notify({ type: 'auth', user, connected: !!user });
        if (user) this.pullAll();
      });

      this.initialized = true;
    } catch (e) {
      console.error('[Sync] Init error:', e);
    }
  }

  async loginGoogle() {
    if (!this.auth) return null;
    try {
      const provider = new (this.auth.constructor as any).GoogleAuthProvider();
      const result = await this.auth.signInWithPopup(provider);
      return result.user;
    } catch (e: any) {
      if (e.code !== 'auth/popup-closed-by-user') throw e;
      return null;
    }
  }

  async logout() {
    await this.auth?.signOut();
  }

  isConnected() {
    return !!this.currentUser;
  }

  private col(type: string) {
    if (!this.currentUser) return null;
    return this.firestore
      .collection('galeriapro').doc('users').collection(this.currentUser.uid)
      .doc(type).collection('items');
  }

  async push(collection: string, id: string, data: any) {
    const col = this.col(collection);
    if (!col) return;
    try {
      await col.doc(id).set({ ...data, _updatedAt: new Date().toISOString() }, { merge: true });
    } catch (e) {
      console.error(`[Sync] Error pushing ${collection}/${id}:`, e);
    }
  }

  async delete(collection: string, id: string) {
    const col = this.col(collection);
    if (!col) return;
    try {
      await col.doc(id).delete();
    } catch (e) {
      console.error(`[Sync] Error deleting ${collection}/${id}:`, e);
    }
  }

  async pushPhoto(photo: any) { return this.push('photos', photo.id, photo); }
  async pushVideo(video: any) { return this.push('videos', video.id, video); }
  async pushAlbum(album: any) { return this.push('albums', album.id, album); }
  async deletePhoto(id: string) { return this.delete('photos', id); }
  async deleteVideo(id: string) { return this.delete('videos', id); }
  async deleteAlbum(id: string) { return this.delete('albums', id); }

  private async pullAll() {
    this.notify({ type: 'syncing', syncing: true });
    const [photos, videos, albums] = await Promise.all([
      this.pullCol('photos'),
      this.pullCol('videos'),
      this.pullCol('albums'),
    ]);
    this.notify({ type: 'pulled', photos, videos, albums, syncing: false });
  }

  private async pullCol(type: string) {
    const col = this.col(type);
    if (!col) return [];
    const snap = await col.get();
    return snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
  }

  onEvent(fn: Listener) {
    this.listeners.push(fn);
    return () => { this.listeners = this.listeners.filter((l) => l !== fn); };
  }

  private notify(ev: SyncEvent) {
    this.listeners.forEach((fn) => { try { fn(ev); } catch {} });
  }
}

export const sync = new SyncEngine();
