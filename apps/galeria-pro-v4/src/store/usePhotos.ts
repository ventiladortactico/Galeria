import { create } from 'zustand';
import { db, type Photo } from '../db/database';

interface PhotoState {
  photos: Photo[];
  loading: boolean;
  load: () => Promise<void>;
  add: (photo: Photo) => Promise<void>;
  update: (id: string, changes: Partial<Photo>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const usePhotos = create<PhotoState>((set, get) => ({
  photos: [],
  loading: false,
  load: async () => {
    set({ loading: true });
    const photos = await db.photos.orderBy('takenAt').reverse().toArray();
    set({ photos, loading: false });
  },
  add: async (photo) => {
    await db.photos.add(photo);
    set((s) => ({ photos: [photo, ...s.photos] }));
  },
  update: async (id, changes) => {
    await db.photos.update(id, changes);
    set((s) => ({
      photos: s.photos.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    }));
  },
  remove: async (id) => {
    await db.photos.delete(id);
    set((s) => ({ photos: s.photos.filter((p) => p.id !== id) }));
  },
}));
