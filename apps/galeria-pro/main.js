const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');
const extract = require('extract-zip');
const { ensureDataDirs, getDataRoot, getPaths } = require('../../shared/paths');
const db = require('./modules/db-galeria');
const files = require('./modules/file-manager');

let mainWindow = null;

app.commandLine.appendSwitch('disable-http-cache');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function sanitizeId(id) {
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id)) {
    throw new Error('ID inválido');
  }
  return id;
}

function registerIpc() {
  ipcMain.handle('app:init', () => {
    ensureDataDirs();
    db.migrateIfNeeded(db.getDb());
    return { dataRoot: getDataRoot() };
  });

  ipcMain.handle('app:reload', () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.reload();
  });

  ipcMain.handle('photos:list', () => db.listPhotos());
  ipcMain.handle('photos:listByMood', (_, mood) => db.listPhotosByMood(mood));
  ipcMain.handle('photos:import', async (_, payload) => {
    const buffer = Buffer.from(payload.buffer);
    return files.importPhoto(buffer, payload.meta || {});
  });
  ipcMain.handle('photos:update', (_, { id, updates }) => db.updatePhoto(sanitizeId(id), updates || {}));
  ipcMain.handle('photos:delete', (_, id) => {
    const photo = db.getPhoto(sanitizeId(id));
    if (photo) {
      files.deletePhotoFiles(photo);
      db.deletePhoto(photo.id);
    }
  });
  ipcMain.handle('photos:replaceBlob', async (_, { id, buffer }) => {
    return files.replacePhotoFile(sanitizeId(id), Buffer.from(buffer));
  });
  ipcMain.handle('media:url', (_, relPath) => files.mediaFileUrl(relPath));
  ipcMain.handle('media:readFile', async (_, relPath) => {
    const abs = resolveRelative(relPath);
    if (!abs || !fs.existsSync(abs)) return null;
    return fs.readFileSync(abs);
  });

  ipcMain.handle('videos:list', () => db.listVideos());
  ipcMain.handle('videos:import', async (_, payload) => {
    const buffer = Buffer.from(payload.buffer);
    return files.importVideo(buffer, payload.meta || {});
  });
  ipcMain.handle('videos:update', (_, { id, updates }) => db.updateVideo(sanitizeId(id), updates || {}));
  ipcMain.handle('videos:delete', (_, id) => {
    const video = db.getVideo(sanitizeId(id));
    if (video) {
      files.deleteVideoFiles(video);
      db.deleteVideo(video.id);
    }
  });

  ipcMain.handle('albums:list', () => db.listAlbums());
  ipcMain.handle('albums:create', (_, album) => db.insertAlbum(album));
  ipcMain.handle('albums:update', (_, { id, updates }) => db.updateAlbum(sanitizeId(id), updates || {}));
  ipcMain.handle('albums:delete', (_, id) => db.deleteAlbum(sanitizeId(id)));

  ipcMain.handle('storage:info', () => db.getStorageInfo());

  ipcMain.handle('library:export', async () => {
    const win = BrowserWindow.getFocusedWindow();
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: 'Exportar biblioteca',
      defaultPath: 'GaleriaProData-backup.zip',
      filters: [{ name: 'ZIP', extensions: ['zip'] }],
    });
    if (canceled || !filePath) return { ok: false };
    await zipDirectory(getDataRoot(), filePath);
    return { ok: true, filePath };
  });

  ipcMain.handle('library:import', async () => {
    const win = BrowserWindow.getFocusedWindow();
    const { response } = await dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['Cancelar', 'Importar'],
      defaultId: 1,
      title: 'Importar biblioteca',
      message: '¿Sobrescribir datos en GaleriaProData?',
      detail: 'Se fusionará el contenido del ZIP. Haz backup antes si es necesario.',
    });
    if (response !== 1) return { ok: false };
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: 'Elegir ZIP de backup',
      filters: [{ name: 'ZIP', extensions: ['zip'] }],
      properties: ['openFile'],
    });
    if (canceled || !filePaths?.[0]) return { ok: false };
    const root = getDataRoot();
    db.closeDb();
    await extract(filePaths[0], { dir: root });
    db.getDb();
    return { ok: true, dataRoot: root };
  });
}

function zipDirectory(sourceDir, outPath) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    output.on('close', resolve);
    archive.on('error', reject);
    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
