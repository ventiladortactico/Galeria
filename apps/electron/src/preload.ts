import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('galeriaAPI', {
  openFileDialog: (opts: { multiple?: boolean; type: string }) =>
    ipcRenderer.invoke('dialog:openFile', opts),
  copyToData: (src: string) => ipcRenderer.invoke('file:copyToData', src),
  readFile: (filePath: string) => ipcRenderer.invoke('file:read', filePath),
  getDataDir: () => ipcRenderer.invoke('dataDir:path'),
});
