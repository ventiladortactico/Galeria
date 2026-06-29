import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Image } from 'react-native';
import { generateThumbnail } from '../media/thumbnail';
import type { IStorage, PickedFile, ImportableItem } from './types';

export const nativeStorage: IStorage = {
  pickFiles: async (multiple: boolean): Promise<PickedFile[]> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'video/*'],
      multiple,
      copyToCacheDirectory: true,
    });
    if (result.canceled) return [];
    return result.assets.map((a) => ({
      uri: a.uri,
      name: a.name || 'file',
      mimeType: a.mimeType || 'application/octet-stream',
      size: a.size || 0,
    }));
  },

  importFile: async (file: PickedFile, isVideo: boolean): Promise<ImportableItem> => {
    const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36)}`;
    const ext = file.name.split('.').pop() || (isVideo ? 'mp4' : 'jpg');
    const destDir = FileSystem.documentDirectory + (isVideo ? 'videos/' : 'photos/');
    await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });
    const dest = destDir + id + '.' + ext;
    await FileSystem.copyAsync({ from: file.uri, to: dest });

    let width = 0;
    let height = 0;
    let thumbUri: string | null = null;

    if (!isVideo) {
      try {
        const dims = await Image.getSize(file.uri);
        width = dims.width;
        height = dims.height;
      } catch {}
      const thumb = await generateThumbnail(dest);
      if (thumb) {
        const thumbDir = FileSystem.documentDirectory + 'thumbs/';
        await FileSystem.makeDirectoryAsync(thumbDir, { intermediates: true });
        const thumbDest = thumbDir + id + '.webp';
        await FileSystem.moveAsync({ from: thumb, to: thumbDest });
        thumbUri = thumbDest;
      }
    }

    if (isVideo) {
      return {
        id, name: file.name, originalUri: dest, thumbUri,
        duration: 0, size: file.size, takenAt: Date.now(),
        fav: false, tags: [], mood: null, importedAt: Date.now(),
      } as ImportableItem;
    }

    return {
      id, name: file.name, originalUri: dest, thumbUri: thumbUri || dest,
      width, height, size: file.size, takenAt: Date.now(),
      fav: false, tags: [], mood: null, importedAt: Date.now(),
    } as ImportableItem;
  },

  deleteFile: async (uri: string) => {
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
    } catch {}
  },

  shareFile: async (uri: string, title: string) => {
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, { dialogTitle: title });
    }
  },

  getDisplayUri: (internalUri: string): string => internalUri,
  releaseUri: () => {},
};
