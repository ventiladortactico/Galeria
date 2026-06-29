import { create } from 'zustand';
import { db, type Album } from '../db/database';

interface AlbumState {
  albums: Album[];
  loading: boolean;
  load: () => Promise<void>;
  add: (album: Album) => Promise<void>;
  update: (id: string, changes: Partial<Album>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useAlbums = create<AlbumState>((set) => ({
  albums: [],
  loading: false,
  load: async () => {
    set({ loading: true });
    const albums = await db.albums.orderBy('createdAt').reverse().toArray();
    set({ albums, loading: false });
  },
  add: async (album) => {
    await db.albums.add(album);
    set((s) => ({ albums: [album, ...s.albums] }));
  },
  update: async (id, changes) => {
    await db.albums.update(id, changes);
    set((s) => ({
      albums: s.albums.map((a) => (a.id === id ? { ...a, ...changes } : a)),
    }));
  },
  remove: async (id) => {
    await db.albums.delete(id);
    set((s) => ({ albums: s.albums.filter((a) => a.id !== id) }));
  },
}));
