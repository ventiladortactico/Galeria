import { useCallback } from 'react';
import { storage } from '../storage';
import { usePhotos } from '../store/usePhotos';
import { useVideos } from '../store/useVideos';

export function useMediaImport() {
  const addPhoto = usePhotos((s) => s.add);
  const addVideo = useVideos((s) => s.add);

  const importMedia = useCallback(async (multiple: boolean = true) => {
    const files = await storage.pickFiles(multiple);
    if (!files.length) return;

    for (const file of files) {
      const isVideo = file.mimeType.startsWith('video/');
      const item = await storage.importFile(file, isVideo);
      if (isVideo) {
        await addVideo(item as any);
      } else {
        await addPhoto(item as any);
      }
    }
  }, [addPhoto, addVideo]);

  return { importMedia };
}
