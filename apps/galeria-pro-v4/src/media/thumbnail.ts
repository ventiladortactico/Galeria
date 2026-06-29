import { Platform } from 'react-native';

const THUMB_SIZE = 300;

async function nativeThumb(uri: string): Promise<string | null> {
  try {
    const { manipulateAsync, SaveFormat } = await import('expo-image-manipulator');
    const result = await manipulateAsync(
      uri,
      [{ resize: { width: THUMB_SIZE, height: THUMB_SIZE } }],
      { compress: 0.8, format: SaveFormat.WEBP },
    );
    return result.uri;
  } catch (e) {
    console.warn('[Thumb] Error generando thumbnail nativo:', e);
    return null;
  }
}

async function webThumb(uri: string): Promise<string | null> {
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej();
      img.src = uri;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const scale = Math.min(THUMB_SIZE / img.naturalWidth, THUMB_SIZE / img.naturalHeight, 1);
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return new Promise((res) => {
      canvas.toBlob((blob) => {
        if (!blob) { res(null); return; }
        res(URL.createObjectURL(blob));
      }, 'image/webp', 0.8);
    });
  } catch (e) {
    console.warn('[Thumb] Error generando thumbnail web:', e);
    return null;
  }
}

export async function generateThumbnail(uri: string): Promise<string | null> {
  if (Platform.OS === 'web') return webThumb(uri);
  return nativeThumb(uri);
}
