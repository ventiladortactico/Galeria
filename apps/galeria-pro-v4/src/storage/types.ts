import type { Photo, Video } from '../db/database';

export interface PickedFile {
  uri: string;
  name: string;
  mimeType: string;
  size: number;
  data?: Blob;
  width?: number;
  height?: number;
}

export type ImportableItem = Photo | Video;

export interface IStorage {
  pickFiles(multiple: boolean): Promise<PickedFile[]>;
  importFile(file: PickedFile, isVideo: boolean): Promise<ImportableItem>;
  deleteFile(uri: string): Promise<void>;
  shareFile(uri: string, title: string): Promise<void>;
  getDisplayUri(internalUri: string): string;
  releaseUri(uri: string): void;
}
