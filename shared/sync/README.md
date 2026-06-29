# Sincronización Firestore

## Estado: Implementado (Fase 6)

### Archivos

- `config.js` — Configuración de Firebase (reemplazar con tus credenciales)
- `sync-client.js` — Cliente de sincronización (Auth + Firestore push/pull)

### Cómo usar

1. Crear un proyecto en [Firebase Console](https://console.firebase.google.com)
2. Habilitar **Authentication** → Google provider
3. Habilitar **Cloud Firestore** en modo de prueba
4. Copiar la configuración de Firebase a `shared/sync/config.js`
5. La UI de sincronización aparece en la sección **Multiverso** de la app

### Funcionamiento

- **Login**: Google Auth con popup
- **Push**: Cada creación/actualización/eliminación de foto, video o álbum se sube a Firestore automáticamente
- **Pull**: Al iniciar sesión se descargan los datos del usuario y se fusionan con los locales
- **Conflictos**: Last-write-wins (el último cambio sobreescribe)

### Estructura Firestore

```
galeriapro/users/{uid}/photos/{id}
galeriapro/users/{uid}/videos/{id}
galeriapro/users/{uid}/albums/{id}
```
