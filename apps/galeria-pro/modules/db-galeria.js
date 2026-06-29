const Database = require('better-sqlite3');
const { getPaths } = require('../../../shared/paths');
const { GALERIA_SCHEMA_VERSION } = require('../../../shared/constants');

let db = null;

function getDb() {
  if (!db) {
    const { galeriaDb } = getPaths();
    db = new Database(galeriaDb);
    db.pragma('journal_mode = WAL');
    migrateIfNeeded(db);
  }
  return db;
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

function migrateIfNeeded(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      originalPath TEXT NOT NULL,
      thumbPath TEXT NOT NULL,
      width INTEGER DEFAULT 0,
      height INTEGER DEFAULT 0,
      size INTEGER DEFAULT 0,
      takenAt INTEGER NOT NULL,
      fav INTEGER DEFAULT 0,
      tags TEXT DEFAULT '[]',
      importedAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      originalPath TEXT NOT NULL,
      thumbPath TEXT,
      duration REAL DEFAULT 0,
      size INTEGER DEFAULT 0,
      takenAt INTEGER NOT NULL,
      fav INTEGER DEFAULT 0,
      tags TEXT DEFAULT '[]',
      importedAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS albums (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      desc TEXT DEFAULT '',
      coverPhotoId TEXT,
      photoIds TEXT DEFAULT '[]',
      videoIds TEXT DEFAULT '[]',
      sortOrder INTEGER DEFAULT 0,
      createdAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const row = database.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get();
  let version = row ? parseInt(row.value, 10) : 0;

  if (version < 1) {
    database.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', '1')").run();
    version = 1;
  }
  if (version < GALERIA_SCHEMA_VERSION) {
    database.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(
      'schema_version',
      String(GALERIA_SCHEMA_VERSION)
    );
  }
}

function parseRow(row) {
  if (!row) return null;
  return {
    ...row,
    fav: !!row.fav,
    tags: JSON.parse(row.tags || '[]'),
  };
}

function listPhotos() {
  return getDb().prepare('SELECT * FROM photos ORDER BY takenAt DESC').all().map(parseRow);
}

function getPhoto(id) {
  return parseRow(getDb().prepare('SELECT * FROM photos WHERE id = ?').get(id));
}

function insertPhoto(photo) {
  getDb()
    .prepare(
      `INSERT INTO photos (id, name, originalPath, thumbPath, width, height, size, takenAt, fav, tags, mood, importedAt)
       VALUES (@id, @name, @originalPath, @thumbPath, @width, @height, @size, @takenAt, @fav, @tags, @mood, @importedAt)`
    )
    .run({
      ...photo,
      fav: photo.fav ? 1 : 0,
      tags: JSON.stringify(photo.tags || []),
    });
  return getPhoto(photo.id);
}

function updatePhoto(id, updates) {
  const current = getPhoto(id);
  if (!current) return null;
  const next = { ...current, ...updates };
  getDb()
    .prepare(
      `UPDATE photos SET name=@name, originalPath=@originalPath, thumbPath=@thumbPath,
       width=@width, height=@height, size=@size, takenAt=@takenAt, fav=@fav, tags=@tags, mood=@mood
       WHERE id=@id`
    )
    .run({
      id,
      name: next.name,
      originalPath: next.originalPath,
      thumbPath: next.thumbPath,
      width: next.width,
      height: next.height,
      size: next.size,
      takenAt: next.takenAt,
      fav: next.fav ? 1 : 0,
      tags: JSON.stringify(next.tags || []),
      mood: next.mood ?? null,
    });
  return getPhoto(id);
}

function deletePhoto(id) {
  getDb().prepare('DELETE FROM photos WHERE id = ?').run(id);
}

function listVideos() {
  return getDb().prepare('SELECT * FROM videos ORDER BY takenAt DESC').all().map(parseRow);
}

function getVideo(id) {
  return parseRow(getDb().prepare('SELECT * FROM videos WHERE id = ?').get(id));
}

function insertVideo(video) {
  getDb()
    .prepare(
      `INSERT INTO videos (id, name, originalPath, thumbPath, duration, size, takenAt, fav, tags, mood, importedAt)
       VALUES (@id, @name, @originalPath, @thumbPath, @duration, @size, @takenAt, @fav, @tags, @mood, @importedAt)`
    )
    .run({
      ...video,
      fav: video.fav ? 1 : 0,
      tags: JSON.stringify(video.tags || []),
    });
  return getVideo(video.id);
}

function updateVideo(id, updates) {
  const current = getVideo(id);
  if (!current) return null;
  const next = { ...current, ...updates };
  getDb()
    .prepare(
      `UPDATE videos SET name=@name, originalPath=@originalPath, thumbPath=@thumbPath,
       duration=@duration, size=@size, takenAt=@takenAt, fav=@fav, tags=@tags, mood=@mood WHERE id=@id`
    )
    .run({
      id,
      name: next.name,
      originalPath: next.originalPath,
      thumbPath: next.thumbPath || '',
      duration: next.duration,
      size: next.size,
      takenAt: next.takenAt,
      fav: next.fav ? 1 : 0,
      tags: JSON.stringify(next.tags || []),
      mood: next.mood ?? null,
    });
  return getVideo(id);
}

function deleteVideo(id) {
  getDb().prepare('DELETE FROM videos WHERE id = ?').run(id);
}

function listPhotosByMood(mood) {
  if (!mood) return listPhotos();
  return getDb()
    .prepare('SELECT * FROM photos WHERE mood = ? ORDER BY takenAt DESC')
    .all(mood)
    .map(parseRow);
}

function listAlbums() {
  return getDb()
    .prepare('SELECT * FROM albums ORDER BY createdAt DESC')
    .all()
    .map((a) => ({
      ...a,
      photoIds: JSON.parse(a.photoIds || '[]'),
      videoIds: JSON.parse(a.videoIds || '[]'),
    }));
}

function insertAlbum(album) {
  getDb()
    .prepare(
      `INSERT INTO albums (id, name, desc, coverPhotoId, photoIds, videoIds, sortOrder, createdAt)
       VALUES (@id, @name, @desc, @coverPhotoId, @photoIds, @videoIds, @sortOrder, @createdAt)`
    )
    .run({
      id: album.id,
      name: album.name,
      desc: album.desc || '',
      coverPhotoId: album.coverPhotoId || null,
      photoIds: JSON.stringify(album.photoIds || []),
      videoIds: JSON.stringify(album.videoIds || []),
      sortOrder: album.sortOrder || 0,
      createdAt: album.createdAt,
    });
  return listAlbums().find((a) => a.id === album.id);
}

function updateAlbum(id, updates) {
  const rows = listAlbums();
  const current = rows.find((a) => a.id === id);
  if (!current) return null;
  const next = { ...current, ...updates };
  getDb()
    .prepare(
      `UPDATE albums SET name=@name, desc=@desc, coverPhotoId=@coverPhotoId,
       photoIds=@photoIds, videoIds=@videoIds, sortOrder=@sortOrder WHERE id=@id`
    )
    .run({
      id,
      name: next.name,
      desc: next.desc || '',
      coverPhotoId: next.coverPhotoId || null,
      photoIds: JSON.stringify(next.photoIds || []),
      videoIds: JSON.stringify(next.videoIds || []),
      sortOrder: next.sortOrder || 0,
    });
  return listAlbums().find((a) => a.id === id);
}

function deleteAlbum(id) {
  getDb().prepare('DELETE FROM albums WHERE id = ?').run(id);
}

function getStorageInfo() {
  const photos = listPhotos();
  const videos = listVideos();
  const bytes = [...photos, ...videos].reduce((s, r) => s + (r.size || 0), 0);
  return { count: photos.length + videos.length, bytes };
}

module.exports = {
  getDb,
  closeDb,
  migrateIfNeeded,
  listPhotos,
  getPhoto,
  insertPhoto,
  updatePhoto,
  deletePhoto,
  listPhotosByMood,
  listVideos,
  getVideo,
  insertVideo,
  updateVideo,
  deleteVideo,
  listAlbums,
  insertAlbum,
  updateAlbum,
  deleteAlbum,
  getStorageInfo,
};
