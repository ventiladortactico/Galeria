import { Platform } from 'react-native';
import type { IStorage } from './types';
import { webStorage } from './web';
import { nativeStorage } from './native';

export type { IStorage, PickedFile, ImportableItem } from './types';

export const storage: IStorage = Platform.OS === 'web' ? webStorage : nativeStorage;
