/**
 * Script para compilar el .exe de Electron.
 * 1. Hace expo export para web
 * 2. Compila el wrapper de Electron
 * 3. Empaqueta con electron-builder
 *
 * Uso: node electron/build.js
 */
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const WEB_APP = path.resolve(__dirname, '../galeria-pro-v4');
const ROOT = __dirname;

async function build() {
  console.log('1. Exportando web…');
  execSync('npx expo export --platform web', { cwd: WEB_APP, stdio: 'inherit' });

  console.log('2. Compilando Electron…');
  execSync('npx tsc electron/main.ts --outDir dist/electron --module commonjs --target es2020', { cwd: ROOT, stdio: 'inherit' });
  execSync('npx tsc electron/preload.ts --outDir dist/electron --module commonjs --target es2020', { cwd: ROOT, stdio: 'inherit' });

  console.log('3. Empaquetando…');
  execSync('npx electron-builder --config electron-builder.json', { cwd: ROOT, stdio: 'inherit' });

  console.log('✓ .exe generado en dist/exe/');
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
