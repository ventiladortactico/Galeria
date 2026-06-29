import Dexie, { type Table } from 'dexie';

export interface Photo {
  id: string;
  name: string;
  originalUri: string;
  thumbUri: string;
  width: number;
  height: number;
  size: number;
  takenAt: number;
  fav: boolean;
  tags: string[];
  mood: string | null;
  importedAt: number;
}

export interface Video {
  id: string;
  name: string;
  originalUri: string;
  thumbUri: string | null;
  duration: number;
  size: number;
  takenAt: number;
  fav: boolean;
  tags: string[];
  mood: string | null;
  importedAt: number;
}

export interface StoredBlob {
  id: string;
  data: ArrayBuffer;
  mimeType: string;
}

export interface Album {
  id: string;
  name: string;
  desc: string;
  coverPhotoId: string | null;
  photoIds: string[];
  videoIds: string[];
  sortOrder: number;
  createdAt: number;
}

export class GaleriaDB extends Dexie {
  photos!: Table<Photo, string>;
  videos!: Table<Video, string>;
  albums!: Table<Album, string>;
  blobs!: Table<StoredBlob, string>;

  constructor() {
    super('GaleriaProV4');
    this.version(2).stores({
      photos: 'id, takenAt, fav, mood, importedAt',
      videos: 'id, takenAt, fav, mood, importedAt',
      albums: 'id, createdAt',
      blobs: 'id',
    });
  }
}

export const db = new GaleriaDB();
