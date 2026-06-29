import { db } from '../db/database';
import { generateThumbnail } from '../media/thumbnail';
import type { IStorage, PickedFile, ImportableItem } from './types';

function blobId(internalUri: string): string | null {
  if (!internalUri.startsWith('blob:')) return null;
  return internalUri.slice(5);
}

function fileToArrayBuffer(file: Blob): Promise<ArrayBuffer> {
  return new Response(file).arrayBuffer();
}

async function readFileAsArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const resp = await fetch(uri);
  return resp.arrayBuffer();
}

async function blobToDataUrl(buf: ArrayBuffer, mimeType: string): Promise<string> {
  const blob = new Blob([buf], { type: mimeType });
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result as string);
    reader.onerror = () => rej();
    reader.readAsDataURL(blob);
  });
}

export const webStorage: IStorage = {
  pickFiles: async (multiple: boolean): Promise<PickedFile[]> => {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*,video/*';
      input.multiple = multiple;
      input.onchange = async () => {
        const files = Array.from(input.files || []);
        const picked: PickedFile[] = await Promise.all(
          files.map(async (f) => {
            const blob = f.slice(0, f.size, f.type);
            return {
              uri: URL.createObjectURL(f),
              name: f.name,
              mimeType: f.type,
              size: f.size,
              data: blob,
            };
          }),
        );
        resolve(picked);
      };
      input.onerror = () => reject(new Error('File picker error'));
      input.click();
    });
  },

  importFile: async (file: PickedFile, isVideo: boolean): Promise<ImportableItem> => {
    const id = crypto.randomUUID();
    const blobIdStr = `${id}-${isVideo ? 'video' : 'photo'}`;

    let width = file.width || 0;
    let height = file.height || 0;

    const localData: Blob = file.data || new Blob();
    const arrayBuf = localData.size > 0
      ? await fileToArrayBuffer(localData)
      : await readFileAsArrayBuffer(file.uri);

    await db.blobs.put({ id: blobIdStr, data: arrayBuf, mimeType: file.mimeType });

    const internalUri = `blob:${blobIdStr}`;

    let thumbUri: string | null = null;
    if (!isVideo) {
      const dataUrl = await blobToDataUrl(arrayBuf, file.mimeType);
      const thumbResult = await generateThumbnail(dataUrl);
      if (thumbResult) {
        const thumbBuf = await readFileAsArrayBuffer(thumbResult);
        const thumbId = `${blobIdStr}-thumb`;
        await db.blobs.put({ id: thumbId, data: thumbBuf, mimeType: 'image/webp' });
        thumbUri = `blob:${thumbId}`;
      }
      if (width === 0 || height === 0) {
        try {
          const img = new Image();
          const url = URL.createObjectURL(new Blob([arrayBuf], { type: file.mimeType }));
          await new Promise<void>((res, rej) => {
            img.onload = () => { width = img.naturalWidth; height = img.naturalHeight; res(); };
            img.onerror = () => rej();
            img.src = url;
          });
          URL.revokeObjectURL(url);
        } catch {}
      }
    }

    if (isVideo) {
      return {
        id, name: file.name, originalUri: internalUri, thumbUri,
        duration: 0, size: file.size, takenAt: Date.now(),
        fav: false, tags: [], mood: null, importedAt: Date.now(),
      } as ImportableItem;
    }

    return {
      id, name: file.name, originalUri: internalUri, thumbUri: thumbUri || internalUri,
      width, height, size: file.size, takenAt: Date.now(),
      fav: false, tags: [], mood: null, importedAt: Date.now(),
    } as ImportableItem;
  },

  deleteFile: async (uri: string) => {
    const id = blobId(uri);
    if (id) {
      await db.blobs.delete(id);
      const thumbId = `${id}-thumb`;
      await db.blobs.delete(thumbId).catch(() => {});
    }
  },

  shareFile: async (uri: string, title: string) => {
    if (navigator.share) {
      const id = blobId(uri);
      let blob: Blob | null = null;
      if (id) {
        const entry = await db.blobs.get(id);
        if (entry) blob = new Blob([entry.data], { type: entry.mimeType });
      }
      if (!blob) {
        const resp = await fetch(uri);
        blob = await resp.blob();
      }
      const file = new File([blob], title, { type: blob.type });
      await navigator.share({ files: [file], title });
    } else {
      await navigator.clipboard.writeText(webStorage.getDisplayUri(uri));
    }
  },

  getDisplayUri: (internalUri: string): string => {
    return internalUri;
  },

  releaseUri: () => {},
};
