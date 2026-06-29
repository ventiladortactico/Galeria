import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

const DATA_DIR = path.join(app.getPath('home'), 'GaleriaProData');
const SUBDIRS = ['photos', 'videos', 'thumbs'];

let mainWindow: BrowserWindow | null = null;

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

  mainWindow.loadFile(
    path.join(__dirname, '../../galeria-pro-v4/dist/web/index.html'),
  );
}

function ensureDirs() {
  for (const sub of SUBDIRS) {
    fs.mkdirSync(path.join(DATA_DIR, sub), { recursive: true });
  }
}

function registerIpc() {
  ipcMain.handle('dialog:openFile', async (_, opts: { multiple?: boolean; type: string }) => {
    const win = BrowserWindow.getFocusedWindow();
    const filters: Electron.FileFilter[] = [];
    if (opts.type === 'image') filters.push({ name: 'Imágenes', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'] });
    else if (opts.type === 'video') filters.push({ name: 'Videos', extensions: ['mp4', 'mov', 'avi', 'mkv'] });
    else filters.push({ name: 'Multimedia', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'mov', 'avi', 'mkv'] });

    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      properties: opts.multiple ? ['openFile', 'multiSelections'] : ['openFile'],
      filters,
    });
    return canceled ? [] : filePaths;
  });

  ipcMain.handle('file:copyToData', async (_, src: string) => {
    ensureDirs();
    const ext = path.extname(src).toLowerCase();
    const isVideo = ['.mp4', '.mov', '.avi', '.mkv'].includes(ext);
    const destDir = isVideo ? 'videos' : 'photos';
    const id = crypto.randomUUID();
    const dest = path.join(DATA_DIR, destDir, `${id}${ext}`);
    fs.copyFileSync(src, dest);
    return { id, path: dest, isVideo };
  });

  ipcMain.handle('file:read', async (_, filePath: string) => {
    return fs.readFileSync(filePath);
  });

  ipcMain.handle('dataDir:path', () => DATA_DIR);
}

app.whenReady().then(() => {
  ensureDirs();
  registerIpc();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
