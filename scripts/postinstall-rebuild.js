/** Rebuild better-sqlite3 para Electron. No falla npm install si falta Visual Studio. */
const { execSync } = require('child_process');

try {
  execSync('npx @electron/rebuild -f -w better-sqlite3', { stdio: 'inherit' });
  console.log('✓ better-sqlite3 recompilado para Electron');
} catch (err) {
  console.warn('\n⚠ No se pudo recompilar better-sqlite3 (¿Visual Studio Build Tools instalado?).');
  console.warn('  Instala: https://visualstudio.microsoft.com/visual-cpp-build-tools/');
  console.warn('  Luego ejecuta: npm run rebuild\n');
  process.exit(0);
}
