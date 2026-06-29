const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '../apps/galeria-pro/renderer/index.html');
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(/<motion(\s|>)/g, '<div$1');
html = html.replace(/<\/motion>/g, '</div>');

const dupStart = html.indexOf('  <!-- MULTIVERSO -->\n  <section id="multiverso" class="seccion" style="padding:1.5rem">');
const scriptsIdx = html.indexOf('  <script src="db.js?v=5">');
if (dupStart > -1 && scriptsIdx > dupStart) {
  html = html.slice(0, dupStart) + html.slice(scriptsIdx);
}

fs.writeFileSync(indexPath, html);
console.log('OK');
