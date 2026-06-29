const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('galeriaAPI', {
  init: () => ipcRenderer.invoke('app:init'),

  listPhotos: () => ipcRenderer.invoke('photos:list'),
  listPhotosByMood: (mood) => ipcRenderer.invoke('photos:listByMood', mood),
  importPhoto: (buffer, meta) => ipcRenderer.invoke('photos:import', { buffer, meta }),
  updatePhoto: (id, updates) => ipcRenderer.invoke('photos:update', { id, updates }),
  deletePhoto: (id) => ipcRenderer.invoke('photos:delete', id),
  replacePhotoBlob: (id, buffer) => ipcRenderer.invoke('photos:replaceBlob', { id, buffer }),
  getMediaUrl: (relPath) => ipcRenderer.invoke('media:url', relPath),
  readMediaFile: (relPath) => ipcRenderer.invoke('media:readFile', relPath),

  listVideos: () => ipcRenderer.invoke('videos:list'),
  importVideo: (buffer, meta) => ipcRenderer.invoke('videos:import', { buffer, meta }),
  updateVideo: (id, updates) => ipcRenderer.invoke('videos:update', { id, updates }),
  deleteVideo: (id) => ipcRenderer.invoke('videos:delete', id),

  listAlbums: () => ipcRenderer.invoke('albums:list'),
  createAlbum: (album) => ipcRenderer.invoke('albums:create', album),
  updateAlbum: (id, updates) => ipcRenderer.invoke('albums:update', { id, updates }),
  deleteAlbum: (id) => ipcRenderer.invoke('albums:delete', id),

  getStorageInfo: () => ipcRenderer.invoke('storage:info'),

  exportLibrary: () => ipcRenderer.invoke('library:export'),
  importLibrary: () => ipcRenderer.invoke('library:import'),
  reloadApp: () => ipcRenderer.invoke('app:reload'),
});
