const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp');
const { ensureDataDirs, resolveRelative, toRelative } = require('../../../shared/paths');
const db = require('./db-galeria');

function extFromName(name, fallback = '.jpg') {
  const ext = path.extname(name || '').toLowerCase();
  return ext || fallback;
}

async function importPhoto(buffer, meta) {
  const paths = ensureDataDirs();
  const id = crypto.randomUUID();
  const ext = extFromName(meta.name, '.jpg');
  const originalAbs = path.join(paths.originalsPhotos, `${id}${ext}`);
  const thumbAbs = path.join(paths.thumbs, `${id}.webp`);

  fs.writeFileSync(originalAbs, Buffer.from(buffer));

  let width = meta.width || 0;
  let height = meta.height || 0;
  try {
    const info = await sharp(originalAbs).metadata();
    width = info.width || width;
    height = info.height || height;
    await sharp(originalAbs)
      .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(thumbAbs);
  } catch {
    fs.copyFileSync(originalAbs, thumbAbs);
  }

  const photo = {
    id,
    name: meta.name || `photo${ext}`,
    originalPath: toRelative(originalAbs),
    thumbPath: toRelative(thumbAbs),
    width,
    height,
    size: buffer.byteLength,
    takenAt: meta.takenAt || Date.now(),
    fav: false,
    tags: meta.tags || [],
    mood: meta.mood || null,
    importedAt: Date.now(),
  };

  return db.insertPhoto(photo);
}

async function importVideo(buffer, meta) {
  const paths = ensureDataDirs();
  const id = crypto.randomUUID();
  const ext = extFromName(meta.name, '.mp4');
  const originalAbs = path.join(paths.originalsVideos, `${id}${ext}`);

  fs.writeFileSync(originalAbs, Buffer.from(buffer));

  const video = {
    id,
    name: meta.name || `video${ext}`,
    originalPath: toRelative(originalAbs),
    thumbPath: '',
    duration: meta.duration || 0,
    size: buffer.byteLength,
    takenAt: meta.takenAt || Date.now(),
    fav: false,
    tags: meta.tags || [],
    mood: meta.mood || null,
    importedAt: Date.now(),
  };

  return db.insertVideo(video);
}

async function replacePhotoFile(id, buffer) {
  const photo = db.getPhoto(id);
  if (!photo) throw new Error('Foto no encontrada');
  const originalAbs = resolveRelative(photo.originalPath);
  const thumbAbs = resolveRelative(photo.thumbPath);
  fs.writeFileSync(originalAbs, Buffer.from(buffer));
  await sharp(originalAbs)
    .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(thumbAbs);
  const stat = fs.statSync(originalAbs);
  return db.updatePhoto(id, { size: stat.size });
}

function deletePhotoFiles(photo) {
  for (const rel of [photo.originalPath, photo.thumbPath]) {
    const abs = resolveRelative(rel);
    if (abs && fs.existsSync(abs)) fs.unlinkSync(abs);
  }
}

function deleteVideoFiles(video) {
  const abs = resolveRelative(video.originalPath);
  if (abs && fs.existsSync(abs)) fs.unlinkSync(abs);
}

function mediaFileUrl(relPath) {
  const abs = resolveRelative(relPath);
  if (!abs || !fs.existsSync(abs)) return null;
  return 'file:///' + abs.replace(/\\/g, '/');
}

module.exports = {
  importPhoto,
  importVideo,
  replacePhotoFile,
  deletePhotoFiles,
  deleteVideoFiles,
  mediaFileUrl,
};
