# GaleriaPro v3 — Galería de Fotos y Videos

Aplicación standalone para gestionar fotos y videos. Funciona tanto como **aplicación de escritorio (Electron)** como **aplicación web (IndexedDB)**.

## Requisitos

- Node.js 18+
- Windows (desarrollo probado en WAMP64)
- **Visual Studio Build Tools** con workload "Desktop development with C++" (para compilar `better-sqlite3`)

## Instalación

```bash
cd c:\wamp64\www\galeria-app
npm install
```

Esto instala dependencias y ejecuta `electron-rebuild` para `better-sqlite3`.

## Ejecutar

### Desktop (Electron)
```bash
npm start
```
Abre GaleriaPro como aplicación de escritorio.

### Web (IndexedDB)
```bash
npm run start:web
# O servir manualmente desde WAMP:
# http://localhost/galeria-app/apps/galeria-pro/renderer/
```

## Datos compartidos

**Desktop (Electron):** `C:\Users\{Usuario}\GaleriaProData\`
- `galeria.db` — SQLite database
- `originals/photos/` — Fotos originales
- `originals/videos/` — Videos originales
- `thumbs/` — Miniaturas WebP

**Web (Navegador):** IndexedDB (datos locales del navegador)

## Estructura

```
galeria-app/
├── apps/galeria-pro/          # Única app
│   ├── main.js                # Electron entry point
│   ├── preload.js             # IPC API
│   ├── modules/
│   │   ├── db-galeria.js      # SQLite (desktop)
│   │   └── file-manager.js    # File handling
│   └── renderer/
│       ├── index.html         # UI (desktop + web)
│       ├── script.js          # Main logic
│       ├── db.js              # IndexedDB (web)
│       └── style.css
├── shared/
│   ├── paths.js               # Data paths
│   └── constants.js           # Schema versions
└── scripts/
    └── postinstall-rebuild.js
```

## Características

- ✅ Importar fotos y videos
- ✅ Organizar en álbumes
- ✅ Filtrar por mood
- ✅ Miniaturas WebP optimizadas
- ✅ Exportar/importar backup
- ✅ Funciona en desktop y web

## Versión

v3.0.0 — Enfocado en galería standalone (web + desktop)

## Notas

- Esta versión elimina todas las características de reproductor de música
- Cada plataforma (desktop vs web) mantiene sus propios datos
- La aplicación web usa IndexedDB (datos locales al navegador)
- La aplicación desktop usa SQLite con mejor-sqlite3 y almacena en GaleriaProData

