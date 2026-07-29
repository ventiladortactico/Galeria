const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = 3000;
const RENDERER_DIR = path.join(__dirname, 'renderer');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.webp': 'image/webp',
  '.ico':  'image/x-icon',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
};

function resolvePath(url) {
  const safePath = url.split('?')[0].split('#')[0];
  const filePath = path.normalize(path.join(RENDERER_DIR, safePath));
  if (!filePath.startsWith(RENDERER_DIR)) return null;
  return filePath;
}

const server = http.createServer((req, res) => {
  const url = req.url === '/' ? '/index.html' : req.url;
  const filePath = resolvePath(url);

  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    console.log(`403: ${req.url}`);
    return;
  }

  const ext = path.extname(filePath);
  const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      console.log(`404: ${filePath}`);
      return;
    }

    const cacheExts = ['.html', '.js', '.css', '.json'];
    const cacheControl = cacheExts.includes(ext)
      ? 'no-cache'
      : 'public, max-age=31536000, immutable';

    const headers = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
    };

    // Comprimir archivos de texto con gzip
    const compressibleExts = ['.html', '.js', '.css', '.json', '.svg'];
    if (compressibleExts.includes(ext)) {
      zlib.gzip(data, (err, compressed) => {
        if (err) {
          res.writeHead(200, headers);
          res.end(data);
          return;
        }
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(200, headers);
        res.end(compressed);
      });
    } else {
      res.writeHead(200, headers);
      res.end(data);
    }
    console.log(`200: ${req.url}`);
  });
});

server.listen(PORT, () => {
  console.log(`✓ Servidor web ejecutándose en http://localhost:${PORT}`);
  console.log(`  Presiona Ctrl+C para detener`);
});
