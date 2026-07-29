/* GaleriaPro — capa de datos universal (Electron IPC + IndexedDB para web) */
const DB = (() => {
  let isElectron = false;
  let db = null;

  // Detectar si estamos en Electron
  function detectElectron() {
    return typeof window !== 'undefined' && window.galeriaAPI !== undefined;
  }

  // ===== Funciones para modo Electron (IPC) =====
  const electronApi = () => window.galeriaAPI;

  // ===== Funciones para modo Web (IndexedDB) =====
  async function initIndexedDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('GaleriaPro', 1);
      req.onerror = () => reject(new Error('Error opening IndexedDB'));
      req.onsuccess = () => {
        db = req.result;
        resolve({ dataRoot: 'IndexedDB' });
      };
      req.onupgradeneeded = (e) => {
        const database = e.target.result;
        if (!database.objectStoreNames.contains('photos')) {
          database.createObjectStore('photos', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('videos')) {
          database.createObjectStore('videos', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('albums')) {
          database.createObjectStore('albums', { keyPath: 'id' });
        }
      };
    });
  }

  async function init() {
    isElectron = detectElectron();
    if (isElectron) {
      return electronApi().init();
    } else {
      return initIndexedDB();
    }
  }

  async function loadPhotos() {
    if (isElectron) {
      const rows = await electronApi().listPhotos();
      return rows.map((r) => ({ ...r, url: null, kind: 'photo' }));
    } else {
      return getFromIndexedDB('photos');
    }
  }

  async function loadVideos() {
    if (isElectron) {
      const rows = await electronApi().listVideos();
      return rows.map((r) => ({ ...r, url: null, kind: 'video', type: 'video/mp4' }));
    } else {
      return getFromIndexedDB('videos');
    }
  }

  async function loadAlbums() {
    if (isElectron) {
      return electronApi().listAlbums();
    } else {
      return getFromIndexedDB('albums');
    }
  }

  async function addPhoto(photo) {
    if (isElectron) {
      const buffer = await photo._file.arrayBuffer();
      return electronApi().importPhoto(buffer, {
        name: photo.name,
        width: photo.width,
        height: photo.height,
        takenAt: photo.takenAt,
        tags: photo.tags,
      });
    } else {
      const id = generateId();
      const blob = photo._file;
      const photoObj = {
        id,
        name: photo.name,
        width: photo.width,
        height: photo.height,
        takenAt: photo.takenAt,
        tags: photo.tags,
        size: blob.size,
        blob,
        blobUrl: URL.createObjectURL(blob),
      };
      await saveToIndexedDB('photos', photoObj);
      return photoObj;
    }
  }

  async function addVideo(video) {
    if (isElectron) {
      const buffer = await video._file.arrayBuffer();
      return electronApi().importVideo(buffer, {
        name: video.name,
        duration: video.duration,
        takenAt: video.takenAt,
        tags: video.tags,
      });
    } else {
      const id = generateId();
      const blob = video._file;
      const videoObj = {
        id,
        name: video.name,
        duration: video.duration,
        takenAt: video.takenAt,
        tags: video.tags,
        size: blob.size,
        blob,
        blobUrl: URL.createObjectURL(blob),
      };
      await saveToIndexedDB('videos', videoObj);
      return videoObj;
    }
  }

  async function updatePhoto(id, updates) {
    if (isElectron) {
      return electronApi().updatePhoto(id, updates);
    } else {
      const photo = await getFromIndexedDB('photos', id);
      Object.assign(photo, updates);
      return saveToIndexedDB('photos', photo);
    }
  }

  async function deletePhoto(id) {
    if (isElectron) {
      return electronApi().deletePhoto(id);
    } else {
      const photo = await getFromIndexedDB('photos', id);
      if (photo && photo.blobUrl) URL.revokeObjectURL(photo.blobUrl);
      return deleteFromIndexedDB('photos', id);
    }
  }

  async function updateVideo(id, updates) {
    if (isElectron) {
      return electronApi().updateVideo(id, updates);
    } else {
      const video = await getFromIndexedDB('videos', id);
      Object.assign(video, updates);
      return saveToIndexedDB('videos', video);
    }
  }

  async function deleteVideo(id) {
    if (isElectron) {
      return electronApi().deleteVideo(id);
    } else {
      const video = await getFromIndexedDB('videos', id);
      if (video && video.blobUrl) URL.revokeObjectURL(video.blobUrl);
      return deleteFromIndexedDB('videos', id);
    }
  }

  async function addAlbum(album) {
    if (isElectron) {
      return electronApi().createAlbum(album);
    } else {
      const id = album.id || generateId();
      const albumObj = { ...album, id };
      await saveToIndexedDB('albums', albumObj);
      return albumObj;
    }
  }

  async function updateAlbum(id, updates) {
    if (isElectron) {
      return electronApi().updateAlbum(id, updates);
    } else {
      const album = await getFromIndexedDB('albums', id);
      Object.assign(album, updates);
      return saveToIndexedDB('albums', album);
    }
  }

  async function deleteAlbum(id) {
    if (isElectron) {
      return electronApi().deleteAlbum(id);
    } else {
      return deleteFromIndexedDB('albums', id);
    }
  }

  async function getMediaUrl(item) {
    if (isElectron) {
      const rel = item.originalPath || item.thumbPath;
      return electronApi().getMediaUrl(rel);
    } else {
      if (item.blob) {
        if (item.blobUrl) URL.revokeObjectURL(item.blobUrl);
        item.blobUrl = URL.createObjectURL(item.blob);
        console.log(`[DB.getMediaUrl] creada URL para ${item.id}: ${item.blobUrl}`);
        return item.blobUrl;
      }
      console.log(`[DB.getMediaUrl] SIN blob para ${item.id}, devolviendo:`, item.blobUrl);
      return item.blobUrl || '';
    }
  }

  async function replacePhotoBlob(id, blob) {
    if (isElectron) {
      const buffer = await blob.arrayBuffer();
      return electronApi().replacePhotoBlob(id, buffer);
    } else {
      const photo = await getFromIndexedDB('photos', id);
      if (photo.blobUrl) URL.revokeObjectURL(photo.blobUrl);
      photo.blob = blob;
      photo.blobUrl = URL.createObjectURL(blob);
      return saveToIndexedDB('photos', photo);
    }
  }

  async function getStorageInfo() {
    if (isElectron) {
      return electronApi().getStorageInfo();
    } else {
      const photos = await getFromIndexedDB('photos');
      const videos = await getFromIndexedDB('videos');
      const bytes = [...photos, ...videos].reduce((s, r) => s + (r.size || 0), 0);
      return { count: photos.length + videos.length, bytes };
    }
  }

  async function importLibrary() {
    if (isElectron) {
      const r = await electronApi().importLibrary();
      if (r.ok) await electronApi().reloadApp();
      return r;
    } else {
      throw new Error('importLibrary no disponible en web');
    }
  }

  // ===== Utilidades IndexedDB =====
  function generateId() {
    return [...Array(36)].map((e, i) =>
      (i === 8 || i === 13 || i === 18 || i === 23)
        ? '-'
        : Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }

  async function saveToIndexedDB(store, obj) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction([store], 'readwrite');
      const req = tx.objectStore(store).put(obj);
      req.onerror = () => reject(new Error('Error saving to IndexedDB'));
      req.onsuccess = () => resolve(obj);
    });
  }

  async function getFromIndexedDB(store, id) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction([store], 'readonly');
      const req = id ? tx.objectStore(store).get(id) : tx.objectStore(store).getAll();
      req.onerror = () => reject(new Error('Error reading from IndexedDB'));
      req.onsuccess = () => resolve(req.result);
    });
  }

  async function deleteFromIndexedDB(store, id) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction([store], 'readwrite');
      const req = tx.objectStore(store).delete(id);
      req.onerror = () => reject(new Error('Error deleting from IndexedDB'));
      req.onsuccess = () => resolve();
    });
  }

  return {
    init,
    addPhoto,
    loadPhotos,
    updatePhoto,
    deletePhoto,
    addVideo,
    loadVideos,
    updateVideo,
    deleteVideo,
    addAlbum,
    loadAlbums,
    updateAlbum,
    deleteAlbum,
    getMediaUrl,
    replacePhotoBlob,
    getStorageInfo,
    importLibrary,
  };
})();
