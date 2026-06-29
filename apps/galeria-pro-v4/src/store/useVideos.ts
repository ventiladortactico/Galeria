import { create } from 'zustand';
import { db, type Video } from '../db/database';

interface VideoState {
  videos: Video[];
  loading: boolean;
  load: () => Promise<void>;
  add: (video: Video) => Promise<void>;
  update: (id: string, changes: Partial<Video>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useVideos = create<VideoState>((set) => ({
  videos: [],
  loading: false,
  load: async () => {
    set({ loading: true });
    const videos = await db.videos.orderBy('takenAt').reverse().toArray();
    set({ videos, loading: false });
  },
  add: async (video) => {
    await db.videos.add(video);
    set((s) => ({ videos: [video, ...s.videos] }));
  },
  update: async (id, changes) => {
    await db.videos.update(id, changes);
    set((s) => ({
      videos: s.videos.map((v) => (v.id === id ? { ...v, ...changes } : v)),
    }));
  },
  remove: async (id) => {
    await db.videos.delete(id);
    set((s) => ({ videos: s.videos.filter((v) => v.id !== id) }));
  },
}));
