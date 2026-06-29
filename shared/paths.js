const fs = require('fs');
const path = require('path');
const os = require('os');

const DATA_DIR_NAME = 'GaleriaProData';

function getDataRoot() {
  return path.join(os.homedir(), DATA_DIR_NAME);
}

function getPaths() {
  const root = getDataRoot();
  return {
    root,
    galeriaDb: path.join(root, 'galeria.db'),
    originalsPhotos: path.join(root, 'originals', 'photos'),
    originalsVideos: path.join(root, 'originals', 'videos'),
    thumbs: path.join(root, 'thumbs'),
  };
}

function ensureDataDirs() {
  const p = getPaths();
  for (const dir of [
    p.root,
    p.originalsPhotos,
    p.originalsVideos,
    p.thumbs,
  ]) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return p;
}

function resolveRelative(relPath) {
  if (!relPath) return null;
  const normalized = relPath.replace(/^\.\//, '');
  return path.join(getDataRoot(), normalized);
}

function toRelative(absPath) {
  const root = getDataRoot();
  const rel = path.relative(root, absPath);
  return './' + rel.split(path.sep).join('/');
}

module.exports = {
  DATA_DIR_NAME,
  getDataRoot,
  getPaths,
  ensureDataDirs,
  resolveRelative,
  toRelative,
};
