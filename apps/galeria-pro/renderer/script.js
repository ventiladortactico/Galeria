/* ═══════════════════════════════════════════════════════════════
   GaleriaPro v4 — script.js
   - Todos los $ corregidos (ningún ('id') sin $)
   - Lazy ObjectURL: se crea al renderizar, se revoca al quitar del DOM
   - DB real con IndexedDB (db.js)
   - Share, Editor, Tags, Slideshow, Albums, Videos completos
   - Export ZIP con JSZip
═══════════════════════════════════════════════════════════════ */
console.log('>>> DRAG-FIX V2 LOADED <<<');
const $ = id => document.getElementById(id);

// ─── ELEMENTOS ────────────────────────────────────────────────
const fileInput         = $('fileInput');
const videoInput        = $('videoInput');
const galeria           = $('galeria');
const galeriaVideos     = $('galeriaVideos');
const galeriaFavoritos  = $('galeriaFavoritos');
const visor             = $('visor');
const visorBackdrop     = $('visorBackdrop');
const imagenGrande      = $('imagenGrande');
const visorVideo        = (() => {                  // video en el visor
  const v = document.createElement('video');
  v.id = 'visorVideo'; v.controls = true;
  v.style.cssText = 'max-width:100%;max-height:80vh;display:none;border-radius:8px';
  imagenGrande.parentNode.insertBefore(v, imagenGrande.nextSibling);
  return v;
})();
const cerrar            = $('cerrar');
const prev              = $('prev');
const next              = $('next');
const favVisor          = $('favVisor');
const downloadBtn       = $('downloadBtn');
const visorCounter      = $('visorCounter');
const visorFilename     = $('visorFilename');
const visorTagsEl       = $('visorTags');
const slideshowBtn      = $('slideshowBtn');
const editVisorBtn      = $('editVisorBtn');
const tagsVisorBtn      = $('tagsVisorBtn');
const shareVisorBtn     = $('shareVisorBtn');
const deleteVisorBtn    = $('deleteVisorBtn');
const uploadPill        = $('uploadPill');
const listaAlbumes      = $('listaAlbumes');
const vistaAlbum        = $('vistaAlbum');
const tituloAlbum       = $('tituloAlbum');
const contenidoAlbum    = $('contenidoAlbum');
const selectionBox      = $('selectionBox');
const searchBar         = $('searchBar');
const searchInput       = $('searchInput');
const searchToggle      = $('searchToggle');
const clearSearch       = $('clearSearch');
const gridToggle        = $('gridToggle');
const selectAllBtn      = $('selectAllBtn');
const deleteSelectedBtn = $('deleteSelectedBtn');
const menuToggle        = $('menuToggle');
const topbarTitle       = $('topbarTitle');
const tagFilterWrap     = $('tagFilterWrap');
const fotosCount        = $('fotosCount');
const videosCount       = $('videosCount');
const albumesCount      = $('albumesCount');
const favCount          = $('favCount');
const storageFill       = $('storageFill');
const storageCount      = $('storageCount');
const sidebar           = $('sidebar');
// modals
const editorModal       = $('editorModal');
const closeEditor       = $('closeEditor');
const resetEdits        = $('resetEdits');
const saveEdit          = $('saveEdit');
const editorCanvas      = $('editorCanvas');
const filtersGrid       = $('filtersGrid');
const cropBtn           = $('cropBtn');
const zoomSlider        = $('zoomSlider');
const zoomVal           = $('zoomVal');
const tagsModal         = $('tagsModal');
const closeTagsModal    = $('closeTagsModal');
const cancelTags        = $('cancelTags');
const saveTags          = $('saveTags');
const tagsCurrent       = $('tagsCurrent');
const tagInput          = $('tagInput');
const addTagBtn         = $('addTagBtn');
const tagsSuggest       = $('tagsSuggest');
const shareModal        = $('shareModal');
const closeShareModal   = $('closeShareModal');
const sharePreview      = $('sharePreview');
const shareCopyBtn      = $('shareCopyBtn');
const shareGmailBtn     = $('shareGmailBtn');
const shareWhatsAppBtn  = $('shareWhatsAppBtn');
const shareTelegramBtn  = $('shareTelegramBtn');
const shareTwitterBtn   = $('shareTwitterBtn');
const shareNativeBtn    = $('shareNativeBtn');
const shareCopied       = $('shareCopied');
const albumModal        = $('albumModal');
const closeAlbumModal   = $('closeAlbumModal');
const cancelAlbum       = $('cancelAlbum');
const confirmAlbum      = $('confirmAlbum');
const albumNameInput    = $('albumNameInput');
const albumDesc         = $('albumDesc');
const charCount         = $('charCount');
const descCount         = $('descCount');
const nameError         = $('nameError');
const coverInput        = $('coverInput');
const coverPreview      = $('coverPreview');
const coverPlaceholder  = $('coverPlaceholder');
const selectorModal     = $('selectorModal');
const closeSelectorModal= $('closeSelectorModal');
const cancelSelector    = $('cancelSelector');
const confirmSelector   = $('confirmSelector');
const selGrid           = $('selGrid');
const selGridNuevos     = $('selGridNuevos');
const selCount          = $('selCount');
const selectorFileInput = $('selectorFileInput');
const uploadZone        = $('uploadZone');
const slideshowOverlay  = $('slideshowOverlay');
const slideshowImg      = $('slideshowImg');
const slideshowCounter  = $('slideshowCounter');
const slideshowBar      = $('slideshowBar');
const ssPlayPause       = $('ssPlayPause');
const ssPrev            = $('ssPrev');
const ssNext            = $('ssNext');
const closeSS           = $('closeSS');
const slideshowSpeed    = $('slideshowSpeed');
const slideshowTransition=$('slideshowTransition');
const volverAlbumes     = $('volverAlbumes');
const addToAlbumBtn     = $('addToAlbumBtn');
const slideshowAlbumBtn = $('slideshowAlbumBtn');
const exportAlbumBtn    = $('exportAlbumBtn');
const albumSortSelect   = $('albumSortSelect');
const toast             = $('toast');
const confirmModal      = $('confirmModal');
const confirmTitle      = $('confirmTitle');
const confirmMessage    = $('confirmMessage');
const confirmOk         = $('confirmOk');
const confirmCancel     = $('confirmCancel');
const newAlbumBtn       = $('newAlbumBtn');
const editAlbumModal    = $('editAlbumModal');
const editAlbumBtn      = $('editAlbumBtn');
const editAlbumNameInput= $('editAlbumNameInput');
const editCharCount     = $('editCharCount');
const editNameError     = $('editNameError');
const closeEditAlbumModal = $('closeEditAlbumModal');
const cancelEditAlbum   = $('cancelEditAlbum');
const confirmEditAlbum  = $('confirmEditAlbum');

// ─── ESTADO ───────────────────────────────────────────────────
let photos           = [];
let videos           = [];
let albums           = [];
let indexActual      = 0;
let albumActualId    = null;
let activeSection    = 'inicio';
let activeGrid       = 'masonry';         // 'masonry' | 'grid' | 'list'
let selectedIds      = new Set();
let taggingPhotoId   = null;
let pendingTags      = [];
let editingPhotoId   = null;
let editorState      = {};
let editorOrigBlob   = null;
let sharingItem      = null;
let sharingFile      = null;
let previewObjectUrl = null;
let searchQuery      = '';
let activeTagFilter  = null;
let selectorSelectedIds = new Set();
let selectorPendingFiles = [];
let visorItems       = [];   // lista activa en el visor (fotos | álbum | favoritos)
let visorContext     = 'fotos';
let ssItems          = [];
let ssIndex          = 0;
let ssTimer          = null;
let ssProgress       = null;
let ssPlaying        = true;

// URLs en caché (file:// desde disco vía IPC)
const activeUrls = new Map();

// Drag selection
const dragState = {
  active: false,
  dragged: false,
  justDragged: false,
  startClientX: 0,
  startClientY: 0,
  startContentX: 0,
  startContentY: 0,
  lastClientX: 0,
  lastClientY: 0,
  pointerId: null,
  potentialDrag: false
};

// ─── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await DB.init();
    photos = await DB.loadPhotos();
    videos = await DB.loadVideos();
    albums = await DB.loadAlbums();
    await hydrateAllMedia();
    renderAll();
    if (window.Multiverso) Multiverso.init();
    if (window.SyncClient) { SyncClient.init(); initSyncUI(); }
    setupEventListeners();
    updateStorageBar();
    showToast('✓ Galería cargada');
  } catch(err) {
    console.error('Error al iniciar DB:', err);
    showToast('⚠ Error al cargar la base de datos');
  }
});

function renderAll() {
  renderGallery();
  renderVideos();
  renderFavoritos();
  renderAlbumes();
  renderTimeline();
  updateCounts();
  pruneUrls();
}

// ─── LAZY URL ─────────────────────────────────────────────────
// Nunca guardamos data URLs en RAM. Generamos objectURL al mostrar
// y los revocamos cuando ya no hacen falta.
async function hydrateItemUrl(item) {
  if (item._cachedUrl) return item._cachedUrl;
  const isVideo = item.kind === 'video' || (item.duration != null && !item.thumbPath);
  const url = await DB.getMediaUrl(item, isVideo ? 'original' : 'thumb');
  item._cachedUrl = url || '';
  if (item._cachedUrl) activeUrls.set(item.id, item._cachedUrl);
  return item._cachedUrl;
}

async function hydrateAllMedia() {
  await Promise.all([...photos, ...videos].map(hydrateItemUrl));
}

function getUrl(item) {
  return item?._cachedUrl || '';
}

function revokeUrl(id) {
  const item = photos.find(p => p.id === id) || videos.find(v => v.id === id);
  if (item) delete item._cachedUrl;
  activeUrls.delete(id);
}

// Limpia URLs de items que ya no están visibles
function pruneUrls() {
  const visibleIds = new Set([
    ...photos.map(p => p.id),
    ...videos.map(v => v.id)
  ]);
  for (const [id] of activeUrls) {
    if (!visibleIds.has(id)) revokeUrl(id);
  }
}

// ─── EVENT LISTENERS ──────────────────────────────────────────
function setupEventListeners() {
  // Sidebar nav
  document.querySelectorAll('.nav-item[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchSection(btn.dataset.tab));
  });

  // Mobile sidebar toggle
  menuToggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));

  // Upload
  uploadPill?.addEventListener('click', () => {
    if (activeSection === 'videos') videoInput?.click();
    else fileInput?.click();
  });
  fileInput?.addEventListener('change',  handleFileUpload);
  videoInput?.addEventListener('change', handleVideoUpload);

  // Visor
  cerrar?.addEventListener('click',        cerrarVisor);
  visorBackdrop?.addEventListener('click', cerrarVisor);
  prev?.addEventListener('click',   () => navigateVisor(-1));
  next?.addEventListener('click',   () => navigateVisor(1));
  favVisor?.addEventListener('click',       toggleFav);
  downloadBtn?.addEventListener('click',    downloadCurrent);
  editVisorBtn?.addEventListener('click',   () => openEditor(indexActual));
  tagsVisorBtn?.addEventListener('click',   () => openTagsModal(visorItems[indexActual]));
  shareVisorBtn?.addEventListener('click',  () => openShareModal(visorItems[indexActual]));
  deleteVisorBtn?.addEventListener('click', async () => { if (await showConfirm('Eliminar', '¿Eliminar este elemento permanentemente?')) { deleteItem(visorItems[indexActual], true); cerrarVisor(); } });
  slideshowBtn?.addEventListener('click',   () => { cerrarVisor(); startSlideshow(visorItems, indexActual); });

  // Grid toggle
  gridToggle?.addEventListener('click', () => {
    const modes = ['masonry','grid','list'];
    const i = modes.indexOf(activeGrid);
    activeGrid = modes[(i+1) % modes.length];
    document.querySelectorAll('.galeria').forEach(g => {
      g.classList.remove('masonry','grid','list');
      g.classList.add(activeGrid);
    });
    gridToggle.title = activeGrid;
  });

  // Select all / delete selected
  selectAllBtn?.addEventListener('click', selectAll);
  deleteSelectedBtn?.addEventListener('click', deleteSelected);

  // Search
  searchToggle?.addEventListener('click', () => {
    searchBar?.classList.toggle('open');
    if (searchBar?.classList.contains('open')) searchInput?.focus();
  });
  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderGallery(); renderVideos(); renderFavoritos();
  });
  clearSearch?.addEventListener('click', () => {
    searchInput.value = ''; searchQuery = ''; activeTagFilter = null;
    renderTagFilters();
    renderGallery(); renderVideos(); renderFavoritos();
  });

  // Tags modal
  closeTagsModal?.addEventListener('click', () => closeModal(tagsModal));
  cancelTags?.addEventListener('click',     () => closeModal(tagsModal));
  addTagBtn?.addEventListener('click', addTagFromInput);
  tagInput?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTagFromInput(); }});
  saveTags?.addEventListener('click', saveTagsFn);

  // Share modal
  closeShareModal?.addEventListener('click', closeShareModalFn);
  shareModal?.addEventListener('click', e => { if (e.target === shareModal) closeShareModalFn(); });
  shareCopyBtn?.addEventListener('click', shareCopy);
  shareWhatsAppBtn?.addEventListener('click', () => shareFileFn({
    fallbackUrl: `https://wa.me/?text=${encodeURIComponent('Te comparto: ' + (sharingItem?.name||'archivo'))}`,
    fallbackMsg: 'Abre WhatsApp y adjunta manualmente'
  }));
  shareGmailBtn?.addEventListener('click', () => shareFileFn({
    fallbackUrl: `https://mail.google.com/mail/?view=cm&su=${encodeURIComponent('Te comparto una foto')}&body=${encodeURIComponent('Hola,\n\nTe comparto: ' + (sharingItem?.name||'archivo'))}`,
    fallbackMsg: 'Adjunta la imagen en Gmail'
  }));
  shareTelegramBtn?.addEventListener('click', () => shareFileFn({
    fallbackUrl: 'https://web.telegram.org/k/',
    fallbackMsg: 'Abre Telegram y adjunta manualmente'
  }));
  shareTwitterBtn?.addEventListener('click', () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent('Mira: ' + (sharingItem?.name||'foto'))}`, '_blank');
    showToast('Twitter solo soporta texto');
  });
  shareNativeBtn?.addEventListener('click', () => shareFileFn({}));

  // Editor
  closeEditor?.addEventListener('click',  () => closeModal(editorModal));
  resetEdits?.addEventListener('click',   resetEditor);
  saveEdit?.addEventListener('click',     saveEditorFn);
  $('rotateLeft')?.addEventListener('click',  () => { editorState.rotation = (editorState.rotation - 90 + 360) % 360; drawEditor(); });
  $('rotateRight')?.addEventListener('click', () => { editorState.rotation = (editorState.rotation + 90) % 360; drawEditor(); });
  $('flipH')?.addEventListener('click', () => { editorState.flipH = !editorState.flipH; drawEditor(); });
  $('flipV')?.addEventListener('click', () => { editorState.flipV = !editorState.flipV; drawEditor(); });
  ['slBrightness','slContrast','slSaturation','slSharpness','slWarmth'].forEach(id => {
    const sl = $(id);
    const label = id.replace('sl','').toLowerCase() + 'Val';
    sl?.addEventListener('input', () => {
      editorState[id.replace('sl','').toLowerCase()] = +sl.value;
      $(label) && ($(label).textContent = sl.value);
      drawEditor();
    });
  });
  zoomSlider?.addEventListener('input', () => {
    editorState.zoom = zoomSlider.value / 100;
    if (zoomVal) zoomVal.textContent = zoomSlider.value + '%';
    drawEditor();
  });
  cropBtn?.addEventListener('click', toggleCropMode);
  editorCanvas?.addEventListener('pointerdown', onEditorCropStart);

  // Album modal
  closeAlbumModal?.addEventListener('click', () => closeModal(albumModal));
  cancelAlbum?.addEventListener('click',     () => closeModal(albumModal));
  confirmAlbum?.addEventListener('click',    createAlbumFn);
  albumNameInput?.addEventListener('input',  validateAlbumName);
  albumDesc?.addEventListener('input', () => {
    if (descCount) descCount.textContent = `${albumDesc.value.length} / 120`;
  });
  
  // Cover selection
  $('coverPicker')?.addEventListener('click', () => {
    const el = $('coverSelection'); if (el) el.style.display = 'flex';
  });
  $('closeCoverSelection')?.addEventListener('click', () => {
    const el = $('coverSelection'); if (el) el.style.display = 'none';
  });
  coverInput?.addEventListener('change', handleCoverChange);
  
  // Edit album modal
  closeEditAlbumModal?.addEventListener('click', () => closeModal(editAlbumModal));
  cancelEditAlbum?.addEventListener('click',     () => closeModal(editAlbumModal));
  confirmEditAlbum?.addEventListener('click',    saveEditAlbum);
  editAlbumNameInput?.addEventListener('input',  validateEditAlbumName);
  
  // Edit cover selection
  $('editCoverPicker')?.addEventListener('click', () => {
    $('editCoverSelection').style.display = 'flex';
  });
  $('closeEditCoverSelection')?.addEventListener('click', () => {
    $('editCoverSelection').style.display = 'none';
  });

  // Album view
  volverAlbumes?.addEventListener('click',     volverAAlbumes);
  addToAlbumBtn?.addEventListener('click',     () => openSelectorModal('album'));
  exportAlbumBtn?.addEventListener('click',    exportAlbumFn);
  slideshowAlbumBtn?.addEventListener('click', () => {
    if (!albumActualId) return;
    const album = albums.find(a => a.id === albumActualId);
    if (!album) return;
    const items = photos.filter(p => (album.photoIds||[]).includes(p.id));
    startSlideshow(items, 0);
  });
  editAlbumBtn?.addEventListener('click', openEditAlbumModal);

  // Selector modal
  closeSelectorModal?.addEventListener('click', () => closeModal(selectorModal));
  cancelSelector?.addEventListener('click',     () => closeModal(selectorModal));
  confirmSelector?.addEventListener('click',    confirmSelectorFn);
  document.querySelectorAll('.sel-tab').forEach(btn => {
    btn.addEventListener('click', () => switchSelTab(btn.dataset.sel));
  });
  selectorFileInput?.addEventListener('change', handleSelectorUpload);
  uploadZone?.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
  uploadZone?.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
  uploadZone?.addEventListener('drop', e => {
    e.preventDefault(); uploadZone.classList.remove('drag-over');
    handleSelectorDrop(e.dataTransfer.files);
  });

  // Slideshow controls
  ssPlayPause?.addEventListener('click', toggleSsPlayPause);
  ssPrev?.addEventListener('click',      () => ssGo(-1));
  ssNext?.addEventListener('click',      () => ssGo(1));
  closeSS?.addEventListener('click',     stopSlideshow);
  slideshowSpeed?.addEventListener('change', () => { if (ssPlaying) { clearTimeout(ssTimer); ssSchedule(); }});
  slideshowTransition?.addEventListener('change', () => {});
  albumSortSelect?.addEventListener('change', renderAlbumes);
  
  // Timeline event delegation
  $('timelineContent')?.addEventListener('click', e => {
    const card = e.target.closest('.photo-card');
    if (!card) return;
    const id = card.dataset.id;
    const item = photos.find(p => p.id === id) || videos.find(v => v.id === id);
    if (!item) return;
    const btn = e.target.closest('.card-action');
    if (btn?.classList.contains('fav-btn')) {
      e.stopPropagation();
      toggleFavById(item.id, !!(item.type?.startsWith('video/') || item.duration));
      return;
    }
    if (btn?.classList.contains('share-btn')) {
      e.stopPropagation();
      openShareModal(item);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey) { toggleSelect(id, card); return; }
    visorItems = [...photos, ...videos];
    visorContext = 'timeline';
    if (item.type?.startsWith('video/') || item.duration) abrirVisorVideo(item);
    else abrirVisor(visorItems.indexOf(item));
  });

  // Drag-select — escuchar en document para mayor cobertura
  document.addEventListener('pointerdown', e => startDragSelection(e));

  // Deseleccionar al hacer clic en zona vacía
  document.querySelector('.content')?.addEventListener('click', e => {
    if (dragState.justDragged) return; // drag-select acaba de terminar, no deseleccionar
    if (!e.target.closest('.photo-card,.video-card,.album-card,.card-action,.sidebar,.topbar,button,select,input')) {
      selectedIds.clear();
      document.querySelectorAll('.photo-card.selected,.video-card.selected,.album-card.selected').forEach(c => c.classList.remove('selected'));
    }
  });
  document.getElementById('contenidoAlbum')?.addEventListener('click', e => {
    if (dragState.justDragged) return;
    if (!e.target.closest('.photo-card,.video-card,.card-action,.album-nav,button,select,input')) {
      selectedIds.clear();
      document.querySelectorAll('.photo-card.selected,.video-card.selected').forEach(c => c.classList.remove('selected'));
    }
  });

  // Keyboard
  document.addEventListener('keydown', handleKeyboard);

  // Swipe en visor (móvil)
  let touchStartX = 0;
  visor?.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive:true });
  visor?.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navigateVisor(dx < 0 ? 1 : -1);
  });
}

// ─── UPLOAD ───────────────────────────────────────────────────
async function handleFileUpload(e) {
  const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  console.log(`[Upload] ${files.length} archivos seleccionados:`, files.map(f => f.name));
  showToast('Procesando fotos…');
  try {
    for (const file of files) {
      const built = await buildPhotoRecord(file);
      console.log(`[Upload] built:`, built.id, built.name);
      const saved = await DB.addPhoto(built);
      console.log(`[Upload] saved:`, saved.id, saved.blobUrl);
      const photo = { ...saved, kind: 'photo', url: null };
      await hydrateItemUrl(photo);
      console.log(`[Upload] hydrated:`, photo.id, photo._cachedUrl);
      photos.push(photo);
      syncPushPhoto(photo);
    }
  } catch (err) { console.error('Error al subir fotos:', err); showToast('Error al subir fotos', 'error'); }
  console.log(`[Upload] photos array ahora tiene ${photos.length} elementos`);
  timelineDirty = true;
  timelinePage = 0;
  renderGallery(); renderFavoritos(); renderTimeline(); updateCounts(); updateStorageBar();
  showToast(`✓ ${files.length} foto${files.length!==1?'s':''} agregada${files.length!==1?'s':''}`);
  e.target.value = '';
}

async function handleVideoUpload(e) {
  const files = Array.from(e.target.files).filter(f => f.type.startsWith('video/'));
  if (!files.length) return;
  showToast('Procesando videos…');
  try {
    for (const file of files) {
      const built = await buildVideoRecord(file);
      const saved = await DB.addVideo(built);
      const vid = { ...saved, kind: 'video', type: 'video/mp4', url: null };
      await hydrateItemUrl(vid);
      videos.push(vid);
      syncPushVideo(vid);
    }
  } catch (err) { console.error('Error al subir videos:', err); showToast('Error al subir videos', 'error'); }
  timelineDirty = true;
  timelinePage = 0;
  renderVideos(); renderTimeline(); updateCounts(); updateStorageBar();
  showToast(`✓ ${files.length} video${files.length!==1?'s':''} agregado${files.length!==1?'s':''}`);
  e.target.value = '';
}

async function buildPhotoRecord(file) {
  const dims = await getImageDimensions(file);
  return {
    id: generateId(), name: file.name, type: file.type, size: file.size,
    width: dims.w, height: dims.h, takenAt: file.lastModified || Date.now(),
    fav: false, tags: [], _file: file, url: null
  };
}

async function buildVideoRecord(file) {
  const duration = await getVideoDuration(file);
  return {
    id: generateId(), name: file.name, type: file.type, size: file.size,
    duration, takenAt: file.lastModified || Date.now(), fav: false, tags: [], _file: file, url: null
  };
}

function getImageDimensions(file) {
  return new Promise(res => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res({ w: img.naturalWidth, h: img.naturalHeight }); };
    img.onerror = () => { URL.revokeObjectURL(url); res({ w: 0, h: 0 }); };
    img.src = url;
  });
}

function getVideoDuration(file) {
  return new Promise(res => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); res(v.duration || 0); };
    v.onerror = () => { URL.revokeObjectURL(url); res(0); };
    v.src = url;
  });
}

// ─── RENDER GALLERY ───────────────────────────────────────────
function filterItems(list) {
  return list.filter(item => {
    const nameMatch = !searchQuery || item.name.toLowerCase().includes(searchQuery);
    const tagMatch  = !activeTagFilter || (item.tags||[]).includes(activeTagFilter);
    return nameMatch && tagMatch;
  });
}

function renderGallery() {
  if (!galeria) return;
  let list = filterItems(photos);
  console.log(`[renderGallery] list=${list.length}, photos.length=${photos.length}, searchQuery="${searchQuery}", activeTagFilter="${activeTagFilter}"`);
  if (!list.length) {
    galeria.innerHTML = `<div class="empty-state"><div class="empty-icon">✦</div><p>Sin fotos aún</p><p class="empty-sub">Haz clic en "+ Agregar"</p></div>`;
    return;
  }
  galeria.innerHTML = '';
  list.forEach((photo, i) => {
    const card = crearCard(photo, photos.indexOf(photo), 'fotos');
    console.log(`[renderGallery] card #${i} id=${photo.id} url=${getUrl(photo)}`);
    galeria.appendChild(card);
  });
}

function renderVideos() {
  if (!galeriaVideos) return;
  const list = filterItems(videos);
  if (!list.length) {
    galeriaVideos.innerHTML = `<div class="empty-state"><div class="empty-icon">▷</div><p>Sin videos aún</p></div>`;
    return;
  }
  galeriaVideos.innerHTML = '';
  list.forEach(v => galeriaVideos.appendChild(crearVideoCard(v)));
}

function renderFavoritos() {
  if (!galeriaFavoritos) return;
  const favPhotos = photos.filter(p => p.fav);
  const favVideos = videos.filter(v => v.fav);
  const favs = [...favPhotos, ...favVideos];
  if (!favs.length) {
    galeriaFavoritos.innerHTML = `<div class="empty-state"><div class="empty-icon">♡</div><p>Ningún favorito</p></div>`;
    return;
  }
  galeriaFavoritos.innerHTML = '';
  favs.forEach(item => {
    if (item.type?.startsWith('video/')) {
      galeriaFavoritos.appendChild(crearVideoCard(item, 'favoritos'));
    } else {
      galeriaFavoritos.appendChild(crearCard(item, photos.indexOf(item), 'favoritos'));
    }
  });
}

function renderAlbumes() {
  if (!listaAlbumes) return;
  const sorted = sortAlbums([...albums]);
  if (!sorted.length) {
    listaAlbumes.innerHTML = `<div class="empty-state"><div class="empty-icon">◫</div><p>Sin álbumes aún</p></div>`;
    if (albumesCount) albumesCount.textContent = '0';
    return;
  }
  listaAlbumes.innerHTML = '';
  sorted.forEach(a => listaAlbumes.appendChild(crearAlbumCard(a)));
  if (albumesCount) albumesCount.textContent = sorted.length;
}

function sortAlbums(list) {
  // Ordenar alfabéticamente por defecto
  return list.sort((a,b) => a.name.localeCompare(b.name));
}

let timelineDirty = true;

function tlCardHtml(item) {
  const url = getUrl(item);
  const isVideo = item.type?.startsWith('video/') || item.duration;
  const sel = selectedIds.has(item.id) ? ' selected' : '';
  if (isVideo) {
    return `<div class="photo-card video-card${sel}" data-id="${item.id}">
      <video src="${url}" preload="none" muted draggable="false" style="width:100%;height:100%;object-fit:cover;display:block"></video>
      <div class="video-badge">▶ ${formatDuration(item.duration)}</div>
      ${item.fav ? '<span class="card-fav-badge">♥</span>' : ''}
      <div class="video-card-overlay">
        <button class="card-action fav-btn ${item.fav?'fav-on':''}" title="Favorito">♡</button>
        <button class="card-action share-btn" title="Compartir">↗</button>
      </div>
    </div>`;
  }
  return `<div class="photo-card tl-card${sel}" data-id="${item.id}">
    <img src="${url}" alt="${escHtml(item.name)}" loading="lazy" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block">
    ${item.fav ? '<span class="card-fav-badge">♥</span>' : ''}
    ${item.tags?.length ? `<span class="card-tags-badge">${item.tags.length} 🏷</span>` : ''}
    <div class="photo-card-overlay">
      <button class="card-action fav-btn ${item.fav?'fav-on':''}" title="Favorito">♡</button>
      <button class="card-action share-btn" title="Compartir">↗</button>
    </div>
  </div>`;
}

let timelinePage = 0;
const TIMELINE_PAGE_SIZE = 50;

function renderTimeline(force) {
  const tc = $('timelineContent'); if (!tc) return;
  if (!force && !timelineDirty) return;
  timelineDirty = false;

  const items = [...photos, ...videos].sort((a,b) => b.takenAt - a.takenAt);
  if (!items.length) { tc.innerHTML = '<p class="empty-state">Sin elementos</p>'; return; }

  const years = {};
  items.forEach(item => {
    const d = new Date(item.takenAt);
    const y = d.getFullYear();
    const m = d.toLocaleDateString('es-AR', { month: 'long' });
    if (!years[y]) years[y] = {};
    if (!years[y][m]) years[y][m] = [];
    years[y][m].push(item);
  });

  let html = '';
  let itemCount = 0;
  const maxItems = (timelinePage + 1) * TIMELINE_PAGE_SIZE;
  
  for (const [year, months] of Object.entries(years).sort((a,b) => b[0] - a[0])) {
    html += `<div class="tl-year"><div class="tl-year-title">${year}</div>`;
    for (const [month, its] of Object.entries(months)) {
      html += `<div class="tl-month"><div class="tl-month-title">${month}</div><div class="tl-month-grid">`;
      its.forEach(item => { 
        if (itemCount < maxItems) {
          html += tlCardHtml(item); 
          itemCount++;
        }
      });
      html += `</div></div>`;
    }
    html += `</div>`;
    if (itemCount >= maxItems) break;
  }

  if (items.length > maxItems) {
    html += `<div class="timeline-load-more">
      <button class="upload-pill" id="loadMoreTimeline">Cargar más (${items.length - maxItems} restantes)</button>
    </div>`;
  }
  
  tc.innerHTML = html;
  
  const loadMoreBtn = $('loadMoreTimeline');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      timelinePage++;
      renderTimeline(true);
    });
  }
}

// ─── CARDS ────────────────────────────────────────────────────
function crearCard(photo, index, context = 'fotos') {
  const card = document.createElement('div');
  card.className = 'photo-card' + (selectedIds.has(photo.id) ? ' selected' : '');
  card.dataset.id = photo.id;

  const url = getUrl(photo);
  const isFavoritos = context === 'favoritos';
  card.innerHTML = `
    <img src="${url}" alt="${escHtml(photo.name)}" loading="lazy" draggable="false" style="width:100%; height:100%; object-fit:cover; display:block;">
    ${!isFavoritos && photo.fav ? '<span class="card-fav-badge">♥</span>' : ''}
    ${photo.tags?.length ? `<span class="card-tags-badge">${photo.tags.length} 🏷</span>` : ''}
    <div class="photo-card-overlay">
      <button class="card-action fav-btn  ${photo.fav ? 'fav-on' : ''}" title="Favorito">♡</button>
      ${!isFavoritos ? '<button class="card-action edit-btn"  title="Editar">✎</button>' : ''}
      <button class="card-action share-btn" title="Compartir">↗</button>
      ${!isFavoritos ? '<button class="card-action delete-btn" title="Eliminar">🗑</button>' : ''}
    </div>`;

  card.addEventListener('click', e => {
    if (e.target.closest('.card-action')) return;
    if (dragState.justDragged) { dragState.justDragged = false; return; }
    if (e.ctrlKey || e.metaKey || e.shiftKey) { toggleSelect(photo.id, card); return; }
    visorItems = context === 'favoritos' ? photos.filter(p => p.fav)
               : context === 'album' ? getAlbumPhotos()
               : context === 'timeline' ? [...photos, ...videos]
               : photos;
    visorContext = context;
    abrirVisor(visorItems.indexOf(photo));
  });

  card.querySelector('.fav-btn')?.addEventListener('click', e => { e.stopPropagation(); toggleFavById(photo.id); });
  card.querySelector('.edit-btn')?.addEventListener('click', e => { e.stopPropagation(); openEditor(photos.indexOf(photo)); });
  card.querySelector('.share-btn')?.addEventListener('click', e => { e.stopPropagation(); openShareModal(photo); });
  card.querySelector('.delete-btn')?.addEventListener('click', async e => { 
    e.stopPropagation(); 
    if (context === 'album') {
      removeFromAlbum(photo.id);
    } else {
      if (await showConfirm('Eliminar foto', `¿Eliminar "${photo.name}"?`)) deleteItem(photo, true);
    }
  });

  return card;
}

function crearVideoCard(video, context = 'videos') {
  const card = document.createElement('div');
  card.className = 'photo-card video-card' + (selectedIds.has(video.id) ? ' selected' : '');
  card.dataset.id = video.id;

  const url = getUrl(video);
  const isFavoritos = context === 'favoritos';
  card.innerHTML = `
    <video src="${url}" preload="none" muted draggable="false" style="width:100%; height:100%; object-fit:cover; display:block;"></video>
    <div class="video-badge">▶ ${formatDuration(video.duration)}</div>
    ${!isFavoritos && video.fav ? '<span class="card-fav-badge">♥</span>' : ''}
    <div class="video-card-overlay">
      <button class="card-action fav-btn  ${video.fav ? 'fav-on' : ''}" title="Favorito">♡</button>
      <button class="card-action share-btn"  title="Compartir">↗</button>
      ${!isFavoritos ? '<button class="card-action delete-btn" title="Eliminar">🗑</button>' : ''}
    </div>`;

  card.addEventListener('click', e => {
    if (e.target.closest('.card-action')) return;
    if (dragState.justDragged) { dragState.justDragged = false; return; }
    visorContext = context;
    abrirVisorVideo(video);
  });

  card.querySelector('.fav-btn')?.addEventListener('click', e => { e.stopPropagation(); toggleFavById(video.id, true); });
  card.querySelector('.share-btn')?.addEventListener('click',  e => { e.stopPropagation(); openShareModal(video); });
  card.querySelector('.delete-btn')?.addEventListener('click', async e => { 
    e.stopPropagation(); 
    if (albumActualId) {
      removeFromAlbum(video.id, true); // true = es video
    } else {
      if (await showConfirm('Eliminar video', `¿Eliminar "${video.name}"?`)) deleteItem(video, true);
    }
  });
  return card;
}

function crearAlbumCard(album) {
  const items = getAlbumItemCount(album);
  const coverUrl = getCoverUrl(album);
  const card = document.createElement('div');
  card.className = 'album-card';
  card.dataset.id = album.id;
  card.innerHTML = `
    <div class="album-cover">
      ${coverUrl ? `<img src="${coverUrl}" alt="${escHtml(album.name)}" loading="lazy">` : '<div class="album-thumb-empty">◫</div>'}
    </div>
    <div class="album-info">
      <h3>${escHtml(album.name)}</h3>
      <p>${items} elemento${items!==1?'s':''}</p>
      ${album.desc ? `<p class="album-desc">${escHtml(album.desc)}</p>` : ''}
    </div>
    <div class="album-card-actions">
      <button class="album-action-btn delete-btn-album" title="Eliminar álbum">🗑</button>
    </div>`;

  card.addEventListener('click', e => {
    if (e.target.closest('.album-card-actions')) return;
    openAlbum(album.id);
  });
  card.querySelector('.delete-btn-album').addEventListener('click', async e => { e.stopPropagation(); deleteAlbumFn(album.id); });
  return card;
}

function getAlbumPhotos() {
  if (!albumActualId) return [];
  const album = albums.find(a => a.id === albumActualId);
  if (!album) return [];
  return photos.filter(p => (album.photoIds||[]).includes(p.id));
}

async function removeFromAlbum(itemId, isVideo = false) {
  if (!albumActualId) return;
  const album = albums.find(a => a.id === albumActualId);
  if (!album) return;
  
  // Encontrar el elemento para mostrar nombre
  const item = isVideo 
    ? videos.find(v => v.id === itemId)
    : photos.find(p => p.id === itemId);
  
  if (!item) return;
  
  if (!(await showConfirm('Quitar del álbum', `¿Eliminar "${item.name}" del álbum "${album.name}"?`))) return;
  
  if (isVideo) {
    album.videoIds = (album.videoIds || []).filter(id => id !== itemId);
  } else {
    album.photoIds = (album.photoIds || []).filter(id => id !== itemId);
  }
  
  await DB.updateAlbum(album.id, { photoIds: album.photoIds, videoIds: album.videoIds });
  syncPushAlbum(album);
  renderAlbumContent();
  renderAlbumes(); // Actualizar contador en portada
  updateCounts();
  showToast(`✓ "${item.name}" eliminado del álbum`);
}

function getAlbumItemCount(album) {
  return (album.photoIds?.length||0) + (album.videoIds?.length||0);
}

function getCoverUrl(album) {
  // Primero usar la foto de portada seleccionada explícitamente
  if (album.coverPhotoId) {
    const coverPhoto = photos.find(p => p.id === album.coverPhotoId);
    if (coverPhoto) return getUrl(coverPhoto);
  }
  
  // Si no hay portada seleccionada, usar la primera foto del álbum
  const first = photos.find(p => (album.photoIds||[]).includes(p.id));
  return first ? getUrl(first) : null;
}

// ─── SECCIONES ────────────────────────────────────────────────
function switchSection(section) {
  activeSection = section;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-item[data-tab="${section}"]`)?.classList.add('active');
  document.querySelectorAll('.seccion').forEach(s => s.classList.remove('active'));
  $(section)?.classList.add('active');

  // Renderizar contenido fresco al cambiar de pestaña
  if (section === 'favoritos') renderFavoritos();
  if (section === 'videos')    renderVideos();
  if (section === 'inicio')    renderGallery();
  if (section === 'timeline')  renderTimeline(true);

  const titles = {inicio:'Todas las fotos', timeline:'Línea de tiempo', albumes:'Álbumes', videos:'Videos', favoritos:'Favoritos'};
  if (topbarTitle) topbarTitle.textContent = titles[section] || '';
  
  // Ocultar/mostrar botón agregar según sección
  if (uploadPill) {
    uploadPill.style.display = (section === 'albumes' || section === 'timeline') ? 'none' : '';
  }
  
  // Ocultar/mostrar botones de control según sección
  const hide = section === 'albumes' || section === 'timeline';
  if (selectAllBtn) selectAllBtn.style.display = hide ? 'none' : '';
  if (deleteSelectedBtn) deleteSelectedBtn.style.display = hide ? 'none' : '';
  if (searchToggle) searchToggle.style.display = hide ? 'none' : '';
  if (searchBar) searchBar.style.display = hide ? 'none' : '';
  if (gridToggle) gridToggle.style.display = section === 'albumes' ? 'none' : '';
  if (gridToggle && section === 'timeline') gridToggle.style.display = 'none';
  
  sidebar?.classList.remove('open');
}

// ─── VISOR ────────────────────────────────────────────────────
function abrirVisor(index) {
  if (index < 0 || !visorItems[index]) return;
  indexActual = index;
  const item = visorItems[index];

  visorVideo.style.display = 'none'; visorVideo.src = '';
  imagenGrande.style.display = 'block';
  imagenGrande.src = getUrl(item);

  visorCounter.textContent  = `${index + 1} / ${visorItems.length}`;
  visorFilename.textContent = item.name;
  favVisor.classList.toggle('fav-on', !!item.fav);
  favVisor.style.display = '';
  editVisorBtn.style.display = '';
  deleteVisorBtn.style.display = visorContext === 'timeline' ? 'none' : '';
  if (visorTagsEl) visorTagsEl.innerHTML = (item.tags||[]).map(t => `<span class="visor-tag">${escHtml(t)}</span>`).join('');

  visor.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function abrirVisorVideo(video) {
  visorItems = videos;
  indexActual = videos.indexOf(video);
  imagenGrande.style.display = 'none';
  visorVideo.style.display = 'block';
  visorVideo.src = getUrl(video);

  visorCounter.textContent  = `${indexActual + 1} / ${videos.length}`;
  visorFilename.textContent = video.name;
  favVisor.style.display = 'none';
  editVisorBtn.style.display = 'none';
  deleteVisorBtn.style.display = visorContext === 'timeline' ? 'none' : '';
  if (visorTagsEl) visorTagsEl.innerHTML = '';

  visor.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function cerrarVisor() {
  visor.classList.remove('open');
  document.body.style.overflow = '';
  visorVideo.pause(); visorVideo.src = '';
}

function navigateVisor(dir) {
  const ni = indexActual + dir;
  if (ni >= 0 && ni < visorItems.length) {
    if (visorItems[ni].type?.startsWith('video/')) abrirVisorVideo(visorItems[ni]);
    else abrirVisor(ni);
  }
}

// ─── FAV ──────────────────────────────────────────────────────
function toggleFav() {
  if (!visorItems[indexActual]) return;
  toggleFavById(visorItems[indexActual].id);
  favVisor.classList.toggle('fav-on', !!visorItems[indexActual].fav);
}

function toggleFavById(id, isVideo = false) {
  const item = isVideo 
    ? videos.find(x => x.id === id)
    : photos.find(x => x.id === id);
  if (!item) return;
  
  item.fav = !item.fav;
  
  if (isVideo) {
    DB.updateVideo(id, { fav: item.fav });
    syncPushVideo(item);
  } else {
    DB.updatePhoto(id, { fav: item.fav });
    syncPushPhoto(item);
  }
  
  // Actualización quirúrgica del DOM para evitar recargas
  const cards = document.querySelectorAll(`.photo-card[data-id="${id}"]`);
  cards.forEach(card => {
    const favBtn = card.querySelector('.fav-btn');
    if (favBtn) favBtn.classList.toggle('fav-on', item.fav);
    
    let badge = card.querySelector('.card-fav-badge');
    if (item.fav) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'card-fav-badge';
        badge.innerHTML = '♥';
        card.prepend(badge);
      }
    } else if (badge) {
      badge.remove();
    }
  });

  // Si estamos en favoritos y quitamos el like, removemos la card inmediatamente
  if (activeSection === 'favoritos' && !item.fav) {
    const cardsInFav = galeriaFavoritos.querySelectorAll(`.photo-card[data-id="${id}"]`);
    cardsInFav.forEach(c => c.remove());
    if (galeriaFavoritos.children.length === 0) {
      galeriaFavoritos.innerHTML = `<div class="empty-state"><div class="empty-icon">♡</div><p>Ningún favorito</p></div>`;
    }
  } else if (activeSection !== 'favoritos') {
    // Si no estamos en favoritos, actualizar la sección de favoritos para reflejar el cambio
    renderFavoritos();
  }

  updateCounts();
  showToast(item.fav ? '♥ Favorito' : 'Eliminado de favoritos');
}

// ─── DOWNLOAD ─────────────────────────────────────────────────
function downloadCurrent() {
  const item = visorItems[indexActual]; if (!item) return;
  const a = document.createElement('a');
  a.href = getUrl(item); a.download = item.name; a.click();
}

// ─── DELETE ───────────────────────────────────────────────────
async function deleteItem(item, skipConfirm = false) {
  if (!skipConfirm && !(await showConfirm('Eliminar', `¿Eliminar "${item.name}"?`))) return;
  timelineDirty = true;
  if (item.type?.startsWith('video/')) {
    videos = videos.filter(v => v.id !== item.id);
    await DB.deleteVideo(item.id);
    syncDeleteVideo(item.id);
    renderVideos(); renderTimeline();
  } else {
    photos = photos.filter(p => p.id !== item.id);
    await DB.deletePhoto(item.id);
    syncDeletePhoto(item.id);
    // quitar de álbumes
    albums.forEach(a => {
      if (a.photoIds?.includes(item.id)) {
        a.photoIds = a.photoIds.filter(x => x !== item.id);
        DB.updateAlbum(a.id, { photoIds: a.photoIds });
      }
    });
    renderGallery(); renderFavoritos(); renderTimeline(); renderAlbumes();
    timelinePage = 0;
  }
  revokeUrl(item.id);
  updateCounts(); updateStorageBar();
  showToast('Elemento eliminado');
}

function selectAll() {
  const section = activeSection;
  let items;
  if (section === 'videos') items = videos;
  else if (section === 'timeline') items = [...photos, ...videos];
  else items = photos;
  if (selectedIds.size === items.length) {
    selectedIds.clear();
  } else {
    items.forEach(i => selectedIds.add(i.id));
  }
  renderGallery(); renderVideos(); renderTimeline();
}

async function deleteSelected() {
  if (!selectedIds.size) return;
  if (!(await showConfirm('Eliminar seleccionados', `¿Eliminar ${selectedIds.size} elemento(s)?`))) return;
  timelineDirty = true;
  const ids = [...selectedIds];
  for (const id of ids) {
    const p = photos.find(x => x.id === id);
    const v = videos.find(x => x.id === id);
    if (p) { photos = photos.filter(x => x.id !== id); await DB.deletePhoto(id); syncDeletePhoto(id); }
    if (v) { videos = videos.filter(x => x.id !== id); await DB.deleteVideo(id); syncDeleteVideo(id); }
    revokeUrl(id);
  }
  selectedIds.clear();
  renderAll(); updateStorageBar();
  showToast(`✓ ${ids.length} elemento(s) eliminados`);
}

function toggleSelect(id, card) {
  if (selectedIds.has(id)) { selectedIds.delete(id); card?.classList.remove('selected'); }
  else                     { selectedIds.add(id);    card?.classList.add('selected'); }
}

// ─── SHARE ────────────────────────────────────────────────────
async function fetchItemBlob(item) {
  if (window.galeriaAPI && item.originalPath) {
    const buffer = await window.galeriaAPI.readMediaFile(item.originalPath);
    if (buffer) return new Blob([buffer]);
  }
  const url = getUrl(item) || (await hydrateItemUrl(item));
  if (!url) return null;
  const res = await fetch(url);
  return res.blob();
}

async function openShareModal(item) {
  sharingItem = item;
  const blob = await fetchItemBlob(item);
  if (!blob) { showToast('Error al cargar archivo'); return; }
  sharingFile = new File([blob], item.name || 'archivo', { type: blob.type || item.type });

  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
  if (blob.type?.startsWith('image/') || item.kind === 'photo') {
    previewObjectUrl = URL.createObjectURL(blob);
    sharePreview.src  = previewObjectUrl;
    sharePreview.style.display = 'block';
  } else {
    sharePreview.style.display = 'none';
    sharePreview.src = '';
  }
  shareCopied && (shareCopied.style.display = 'none');
  shareModal.classList.add('open');
}

function closeShareModalFn() {
  shareModal.classList.remove('open');
  if (previewObjectUrl) { URL.revokeObjectURL(previewObjectUrl); previewObjectUrl = null; }
  sharingFile = null; sharingItem = null;
}

async function shareCopy() {
  if (!sharingFile) return;
  try {
    if (sharingFile.type?.startsWith('image/')) {
      await navigator.clipboard.write([new ClipboardItem({ [sharingFile.type]: sharingFile })]);
    } else {
      showToast('Solo imágenes se pueden copiar al portapapeles');
      return;
    }
    if (shareCopied) shareCopied.style.display = 'block';
    showToast('✓ Imagen copiada al portapapeles');
  } catch { showToast('❌ No se pudo copiar. Descarga y copia manualmente.'); }
}

async function shareFileFn(options = {}) {
  if (!sharingFile) return;
  if (navigator.canShare?.({ files: [sharingFile] })) {
    try { await navigator.share({ files: [sharingFile], title: sharingItem?.name }); return; }
    catch(e) { if (e.name === 'AbortError') return; }
  }
  if (options.fallbackUrl) {
    window.open(options.fallbackUrl, '_blank');
    showToast(options.fallbackMsg || 'Adjunta el archivo manualmente');
  } else {
    showToast('Tu dispositivo no soporta compartir nativo');
  }
}

// ─── TAGS ─────────────────────────────────────────────────────
function openTagsModal(photo) {
  if (!photo) return;
  taggingPhotoId = photo.id;
  pendingTags = [...(photo.tags || [])];
  renderPendingTags();
  renderTagSuggestions();
  tagsModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function renderPendingTags() {
  if (!tagsCurrent) return;
  tagsCurrent.innerHTML = pendingTags.map(t =>
    `<span class="tag-chip">${escHtml(t)}<button class="tag-chip-remove" data-tag="${escHtml(t)}">×</button></span>`
  ).join('');
  tagsCurrent.querySelectorAll('.tag-chip-remove').forEach(btn =>
    btn.addEventListener('click', () => { pendingTags = pendingTags.filter(x => x !== btn.dataset.tag); renderPendingTags(); })
  );
}

function renderTagSuggestions() {
  if (!tagsSuggest) return;
  const all = [...new Set([...photos, ...videos].flatMap(p => p.tags||[]))].filter(t => !pendingTags.includes(t));
  tagsSuggest.innerHTML = all.map(t =>
    `<button class="tag-suggest-chip" data-tag="${escHtml(t)}">${escHtml(t)}</button>`
  ).join('') || '<span style="color:var(--color-text-tertiary);font-size:13px">Sin etiquetas usadas aún</span>';
  tagsSuggest.querySelectorAll('.tag-suggest-chip').forEach(btn =>
    btn.addEventListener('click', () => { if (!pendingTags.includes(btn.dataset.tag)) { pendingTags.push(btn.dataset.tag); renderPendingTags(); } })
  );
}

function addTagFromInput() {
  const val = tagInput?.value.trim().replace(/[<>"]/g, '');
  if (!val || pendingTags.includes(val)) return;
  pendingTags.push(val);
  tagInput.value = '';
  renderPendingTags();
}

async function saveTagsFn() {
  const photo = photos.find(p => p.id === taggingPhotoId); if (!photo) return;
  photo.tags = [...pendingTags];
  await DB.updatePhoto(photo.id, { tags: photo.tags });
  syncPushPhoto(photo);
  closeModal(tagsModal);
  renderGallery(); renderFavoritos(); renderTagFilters();
  showToast('✓ Etiquetas guardadas');
}

function renderTagFilters() {
  if (!tagFilterWrap) return;
  const all = [...new Set(photos.flatMap(p => p.tags||[]))];
  tagFilterWrap.innerHTML = all.map(t =>
    `<button class="tag-filter-chip ${activeTagFilter===t?'active':''}" data-tag="${escHtml(t)}">${escHtml(t)}</button>`
  ).join('');
  tagFilterWrap.querySelectorAll('.tag-filter-chip').forEach(btn =>
    btn.addEventListener('click', () => {
      activeTagFilter = activeTagFilter === btn.dataset.tag ? null : btn.dataset.tag;
      renderTagFilters(); renderGallery(); renderVideos();
    })
  );
}

// ─── EDITOR ───────────────────────────────────────────────────
const FILTERS = [
  { name:'Original',  css:'' },
  { name:'B&N',       css:'grayscale(1)' },
  { name:'Sepia',     css:'sepia(0.8)' },
  { name:'Vivido',    css:'saturate(1.8) contrast(1.1)' },
  { name:'Frío',      css:'hue-rotate(200deg) saturate(1.2)' },
  { name:'Cálido',    css:'sepia(0.4) saturate(1.3)' },
  { name:'Fade',      css:'opacity(0.85) saturate(0.7)' },
  { name:'Dramático', css:'contrast(1.5) saturate(0.8) brightness(0.9)' },
];

async function openEditor(index) {
  const photo = photos[index]; if (!photo) return;
  editingPhotoId = photo.id;
  let blob;
  if (window.galeriaAPI && photo.originalPath) {
    const buffer = await window.galeriaAPI.readMediaFile(photo.originalPath);
    if (buffer) blob = new Blob([buffer]);
  } else {
    const url = await DB.getMediaUrl(photo, 'original');
    if (url) {
      const res = await fetch(url);
      blob = await res.blob();
    }
  }
  if (!blob) { showToast('Error al cargar la imagen'); return; }
  editorOrigBlob = blob;
  editorState = { brightness:0, contrast:0, saturation:0, sharpness:0, warmth:0,
                  rotation:0, flipH:false, flipV:false, filterIdx:0, zoom:1, cropMode:false, cropSelect:null, _cropBlob:null };

  // Reset sliders
  ['slBrightness','slContrast','slSaturation','slSharpness','slWarmth'].forEach(id => {
    const sl = $(id); if (sl) sl.value = 0;
  });
  ['brightnessVal','contrastVal','saturationVal','sharpnessVal','warmthVal'].forEach(id => {
    const el = $(id); if (el) el.textContent = '0';
  });
  if (zoomSlider) zoomSlider.value = 100;
  if (zoomVal) zoomVal.textContent = '100%';

  renderFiltersThumbs();
  drawEditor();
  editorModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function renderFiltersThumbs() {
  if (!filtersGrid || !editorOrigBlob) return;
  filtersGrid.innerHTML = '';
  const url = URL.createObjectURL(editorOrigBlob);
  FILTERS.forEach((f, i) => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (i === editorState.filterIdx ? ' active' : '');
    btn.innerHTML = `<img src="${url}" style="filter:${f.css};width:60px;height:60px;object-fit:cover;border-radius:4px"><span>${f.name}</span>`;
    btn.addEventListener('click', () => {
      editorState.filterIdx = i;
      filtersGrid.querySelectorAll('.filter-btn').forEach((b,j) => b.classList.toggle('active', j===i));
      drawEditor();
    });
    filtersGrid.appendChild(btn);
  });
  // revocar url del thumb cuando se cierre el modal
  closeEditor?.addEventListener('click', () => URL.revokeObjectURL(url), { once: true });
}

function drawEditor() {
  if (!editorCanvas || !editorOrigBlob) return;
  const img = new Image();
  const isCropBlob = !!editorState._cropBlob;
  img.onload = () => {
    const s = editorState;
    const rot = s.rotation % 180 !== 0;
    const w = rot ? img.naturalHeight : img.naturalWidth;
    const h = rot ? img.naturalWidth  : img.naturalHeight;
    editorCanvas.width  = w;
    editorCanvas.height = h;
    const ctx = editorCanvas.getContext('2d');
    ctx.save();
    ctx.translate(w/2, h/2);
    ctx.rotate(s.rotation * Math.PI / 180);
    ctx.scale((s.flipH ? -1 : 1) * s.zoom, (s.flipV ? -1 : 1) * s.zoom);
    ctx.filter = buildCssFilter(s);
    ctx.drawImage(img, -img.naturalWidth/2, -img.naturalHeight/2);
    ctx.restore();
    if (editorState.cropMode) drawCropOverlay(ctx, w, h);
    if (isCropBlob) URL.revokeObjectURL(img.src);
  };
  if (isCropBlob) {
    img.src = URL.createObjectURL(editorState._cropBlob);
  } else {
    img.src = getUrl(photos.find(p => p.id === editingPhotoId));
  }
}

function buildCssFilter(s) {
  const base = FILTERS[s.filterIdx]?.css || '';
  const adj = `brightness(${1 + s.brightness/100}) contrast(${1 + (s.contrast + s.sharpness * 0.3)/100}) saturate(${1 + s.saturation/100}) hue-rotate(${s.warmth * 1.2}deg)`;
  return base ? `${base} ${adj}` : adj;
}

function resetEditor() {
  editorState = { brightness:0, contrast:0, saturation:0, sharpness:0, warmth:0,
                  rotation:0, flipH:false, flipV:false, filterIdx:0, zoom:1, cropMode:false, cropSelect:null, _cropBlob:null };
  cropBtn.textContent = 'Recortar';
  cropBtn.classList.remove('active');
  editorCanvas.style.cursor = 'default';
  ['slBrightness','slContrast','slSaturation','slSharpness','slWarmth'].forEach(id => { const s=$(id); if(s) s.value=0; });
  if (zoomSlider) zoomSlider.value = 100;
  drawEditor();
}

async function saveEditorFn() {
  if (!editorCanvas || !editingPhotoId) return;
  editorCanvas.toBlob(blob => {
    if (!blob) return;
    (async () => {
      try {
        const photo = photos.find(p => p.id === editingPhotoId);
        if (!photo) return;
        await DB.replacePhotoBlob(photo.id, blob);
        photo.size = blob.size;
        syncPushPhoto(photo);
        revokeUrl(photo.id);
        await hydrateItemUrl(photo);
        closeModal(editorModal);
        renderGallery(); renderFavoritos();
        showToast('✓ Edición guardada');
      } catch (err) { console.error('Error al guardar edición:', err); showToast('Error al guardar', 'error'); }
    })();
  }, 'image/jpeg', 0.92);
}

function toggleCropMode() {
  if (!editorState.cropMode) {
    editorState.cropMode = true;
    editorState.cropSelect = null;
    editorState._cropApplying = false;
    cropBtn.textContent = 'Aplicar';
    cropBtn.classList.add('active');
    editorCanvas.style.cursor = 'crosshair';
    drawEditor();
    showToast('Arrastrá sobre la imagen para recortar');
  } else {
    applyCropSelection();
    editorState.cropMode = false;
    editorState.cropSelect = null;
    editorState._cropApplying = false;
    cropBtn.textContent = 'Recortar';
    cropBtn.classList.remove('active');
    editorCanvas.style.cursor = 'default';
    drawEditor();
  }
}

function applyCropSelection() {
  const sel = editorState.cropSelect;
  if (!sel) return;
  const x = Math.min(sel.x1, sel.x2);
  const y = Math.min(sel.y1, sel.y2);
  const w = Math.abs(sel.x2 - sel.x1);
  const h = Math.abs(sel.y2 - sel.y1);
  if (w < 10 || h < 10) { showToast('Selección muy pequeña'); return; }

  const canvas = editorCanvas;
  const ctx = canvas.getContext('2d');
  let imageData;
  try { imageData = ctx.getImageData(x, y, w, h); }
  catch(e) { showToast('Error al recortar'); return; }

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = w;
  cropCanvas.height = h;
  cropCanvas.getContext('2d').putImageData(imageData, 0, 0);

  cropCanvas.toBlob(blob => {
    if (!blob) return;
    editorState._cropBlob = blob;
    editorState.brightness = 0;
    editorState.contrast = 0;
    editorState.saturation = 0;
    editorState.sharpness = 0;
    editorState.warmth = 0;
    editorState.rotation = 0;
    editorState.flipH = false;
    editorState.flipV = false;
    editorState.filterIdx = 0;
    editorState.zoom = 1;
    editorState.cropSelect = null;
    ['slBrightness','slContrast','slSaturation','slSharpness','slWarmth'].forEach(id => {
      const sl = $(id); if (sl) sl.value = 0;
    });
    ['brightnessVal','contrastVal','saturationVal','sharpnessVal','warmthVal'].forEach(id => {
      const el = $(id); if (el) el.textContent = '0';
    });
    if (zoomSlider) zoomSlider.value = 100;
    if (zoomVal) zoomVal.textContent = '100%';
    drawEditor();
    showToast('✓ Recorte aplicado');
  }, 'image/jpeg', 0.92);
}

function drawCropOverlay(ctx, cw, ch) {
  const sel = editorState.cropSelect;
  if (!sel) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, cw, ch);
    return;
  }
  const x = Math.min(sel.x1, sel.x2);
  const y = Math.min(sel.y1, sel.y2);
  const w = Math.abs(sel.x2 - sel.x1);
  const h = Math.abs(sel.y2 - sel.y1);
  if (w < 1 || h < 1) return;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, cw, y);
  ctx.fillRect(0, y + h, cw, ch - y - h);
  ctx.fillRect(0, y, x, h);
  ctx.fillRect(x + w, y, cw - x - w, h);

  ctx.strokeStyle = 'white';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);

  const hs = 8;
  ctx.fillStyle = 'white';
  [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([hx, hy]) => {
    ctx.fillRect(hx - hs/2, hy - hs/2, hs, hs);
  });
}

function onEditorCropStart(e) {
  if (!editorState.cropMode) return;
  const rect = editorCanvas.getBoundingClientRect();
  const sx = editorCanvas.width / rect.width;
  const sy = editorCanvas.height / rect.height;
  const x = (e.clientX - rect.left) * sx;
  const y = (e.clientY - rect.top) * sy;
  editorState.cropSelect = { x1: x, y1: y, x2: x, y2: y };
  editorState._cropApplying = true;
  editorCanvas.setPointerCapture(e.pointerId);
  editorCanvas.addEventListener('pointermove', onEditorCropMove);
  editorCanvas.addEventListener('pointerup', onEditorCropEnd, { once: true });
}

function onEditorCropMove(e) {
  if (!editorState._cropApplying || !editorState.cropSelect) return;
  const rect = editorCanvas.getBoundingClientRect();
  const sx = editorCanvas.width / rect.width;
  const sy = editorCanvas.height / rect.height;
  editorState.cropSelect.x2 = (e.clientX - rect.left) * sx;
  editorState.cropSelect.y2 = (e.clientY - rect.top) * sy;
  drawEditor();
}

function onEditorCropEnd() {
  editorState._cropApplying = false;
  editorCanvas.removeEventListener('pointermove', onEditorCropMove);
}

// ─── ALBUMS ───────────────────────────────────────────────────
let selectedCoverPhoto = null;
let editingAlbumId = null;
let selectedEditCoverPhoto = null;

function openEditAlbumModal() {
  if (!albumActualId) return;
  const album = albums.find(a => a.id === albumActualId);
  if (!album) return;
  
  editingAlbumId = album.id;
  selectedEditCoverPhoto = null;
  
  // Cargar datos actuales
  editAlbumNameInput.value = album.name;
  if (editCharCount) editCharCount.textContent = `${album.name.length} / 40`;
  
  // Cargar portada actual
  if (album.coverPhotoId) {
    const coverPhoto = photos.find(p => p.id === album.coverPhotoId);
    if (coverPhoto) {
      selectedEditCoverPhoto = coverPhoto;
      editCoverPreview.src = getUrl(coverPhoto);
      editCoverPreview.style.display = 'block';
      editCoverPlaceholder.style.display = 'none';
    }
  } else {
    editCoverPreview.style.display = 'none';
    editCoverPlaceholder.style.display = '';
  }
  
  // Cargar miniaturas del álbum para selección
  renderEditCoverGrid();
  
  // Validar nombre
  validateEditAlbumName();
  
  editAlbumModal.classList.add('open');
}

function renderEditCoverGrid() {
  if (!albumActualId) return;
  
  const album = albums.find(a => a.id === albumActualId);
  if (!album) return;
  
  const grid = $('editCoverGrid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  // Obtener todos los elementos del álbum (fotos y videos)
  const albumPhotos = photos.filter(p => (album.photoIds||[]).includes(p.id));
  
  albumPhotos.forEach(photo => {
    const thumb = document.createElement('div');
    thumb.className = 'cover-thumb';
    thumb.dataset.photoId = photo.id;
    
    const img = document.createElement('img');
    img.src = getUrl(photo);
    img.alt = photo.name;
    img.loading = 'lazy';
    
    thumb.appendChild(img);
    
    // Marcar como seleccionado si es la portada actual
    if (selectedEditCoverPhoto?.id === photo.id) {
      thumb.classList.add('selected');
    }
    
    thumb.addEventListener('click', () => {
      // Quitar selección anterior
      grid.querySelectorAll('.cover-thumb').forEach(t => t.classList.remove('selected'));
      
      // Seleccionar esta foto
      thumb.classList.add('selected');
      selectedEditCoverPhoto = photo;
      
      // Actualizar preview
      editCoverPreview.src = getUrl(photo);
      editCoverPreview.style.display = 'block';
      editCoverPlaceholder.style.display = 'none';
      
      // Cerrar selector
      $('editCoverSelection').style.display = 'none';
    });
    
    grid.appendChild(thumb);
  });
}

function validateEditAlbumName() {
  const val = editAlbumNameInput?.value || '';
  if (editCharCount) editCharCount.textContent = `${val.length} / 40`;
  
  const album = albums.find(a => a.id === editingAlbumId);
  const isDuplicate = albums.some(a => a.id !== editingAlbumId && a.name.toLowerCase() === val.trim().toLowerCase());
  
  const ok = val.trim().length >= 2 && !/[/\\:*?"<>|]/.test(val) && !val.startsWith('.') && !val.startsWith(' ') && !isDuplicate;
  
  if (confirmEditAlbum) confirmEditAlbum.disabled = !ok;
  if (editNameError) editNameError.textContent = !ok && val.trim().length > 1 ? 'Nombre inválido o ya existe' : '';
  
  // hints
  const set = (id, ok) => $(id)?.classList.toggle('ok', ok);
  set('edit-hint-len',   val.trim().length >= 2);
  set('edit-hint-chars', !/[/\\:*?"<>|]/.test(val));
  set('edit-hint-start', !val.startsWith('.') && !val.startsWith(' '));
  set('edit-hint-dup',   !isDuplicate);
}

async function saveEditAlbum() {
  const name = editAlbumNameInput?.value.trim();
  if (!name || !editingAlbumId) return;
  
  const album = albums.find(a => a.id === editingAlbumId);
  if (!album) return;
  
  // Actualizar datos
  album.name = name;
  album.coverPhotoId = selectedEditCoverPhoto?.id || null;
  
  await DB.updateAlbum(album.id, { name: album.name, coverPhotoId: album.coverPhotoId });
  syncPushAlbum(album);
  
  closeModal(editAlbumModal);
  renderAlbumes();
  renderAlbumContent();
  showToast(`✓ Álbum "${name}" actualizado`);
}

function openAlbumModal() {
  albumNameInput.value = ''; albumDesc.value = '';
  coverPreview.style.display = 'none'; coverPlaceholder.style.display = '';
  if (charCount) charCount.textContent = '0 / 40';
  if (descCount) descCount.textContent = '0 / 120';
  confirmAlbum.disabled = true;
  selectedCoverPhoto = null;
  
  // Cargar miniaturas de fotos para selección de portada
  renderCoverGrid();
  
  albumModal.classList.add('open');
}

function renderCoverGrid() {
  if (!photos.length) return;
  
  const grid = $('coverGrid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  photos.forEach(photo => {
    const thumb = document.createElement('div');
    thumb.className = 'cover-thumb';
    thumb.dataset.photoId = photo.id;
    
    const img = document.createElement('img');
    img.src = getUrl(photo);
    img.alt = photo.name;
    img.loading = 'lazy';
    
    thumb.appendChild(img);
    
    thumb.addEventListener('click', () => {
      // Quitar selección anterior
      grid.querySelectorAll('.cover-thumb').forEach(t => t.classList.remove('selected'));
      
      // Seleccionar esta foto
      thumb.classList.add('selected');
      selectedCoverPhoto = photo;
      
      // Actualizar preview
      coverPreview.src = getUrl(photo);
      coverPreview.style.display = 'block';
      coverPlaceholder.style.display = 'none';
      
      // Cerrar selector
      $('coverSelection').style.display = 'none';
    });
    
    grid.appendChild(thumb);
  });
}

function validateAlbumName() {
  const val = albumNameInput?.value || '';
  if (charCount) charCount.textContent = `${val.length} / 40`;
  const ok = val.trim().length >= 2 && !/[/\\:*?"<>|]/.test(val) && !val.startsWith('.') && !val.startsWith(' ')
          && !albums.some(a => a.name.toLowerCase() === val.trim().toLowerCase());
  confirmAlbum.disabled = !ok;
  if (nameError) nameError.textContent = !ok && val.trim().length > 1 ? 'Nombre inválido o ya existe' : '';
  // hints
  const set = (id, ok) => $(id)?.classList.toggle('ok', ok);
  set('hint-len',   val.trim().length >= 2);
  set('hint-chars', !/[/\\:*?"<>|]/.test(val));
  set('hint-start', !val.startsWith('.') && !val.startsWith(' '));
  set('hint-dup',   !albums.some(a => a.name.toLowerCase() === val.trim().toLowerCase()));
}

async function createAlbumFn() {
  const name = albumNameInput?.value.trim(); if (!name) return;
  
  // Usar foto seleccionada como portada, o null si no se seleccionó
  let coverPhotoId = selectedCoverPhoto?.id || null;
  
  const album = {
    id: generateId(), name, desc: albumDesc?.value.trim() || '',
    coverPhotoId, createdAt: Date.now(), photoIds: [], videoIds: [], trackIds: []
  };
  await DB.addAlbum(album);
  albums.push(album);
  syncPushAlbum(album);
  closeModal(albumModal);
  renderAlbumes();
  showToast(`✓ Álbum "${name}" creado`);
}

async function renameAlbum(id) {
  const album = albums.find(a => a.id === id); if (!album) return;
  const name = prompt('Nuevo nombre:', album.name);
  if (!name?.trim() || name.trim() === album.name) return;
  album.name = name.trim();
  await DB.updateAlbum(id, { name: album.name });
  renderAlbumes();
  showToast('✓ Álbum renombrado');
}

async function deleteAlbumFn(id) {
  const album = albums.find(a => a.id === id); if (!album) return;
  if (!(await showConfirm('Eliminar álbum', `¿Eliminar álbum "${album.name}"? Las fotos no se borrarán.`))) return;
  albums = albums.filter(a => a.id !== id);
  await DB.deleteAlbum(id);
  syncDeleteAlbum(id);
  renderAlbumes(); updateCounts();
  showToast('Álbum eliminado');
}

function handleCoverChange(e) {
  const f = e.target.files[0]; if (!f) return;
  const url = URL.createObjectURL(f);
  coverPreview.src = url; coverPreview.style.display = 'block';
  coverPlaceholder && (coverPlaceholder.style.display = 'none');
  coverPreview.onload = () => URL.revokeObjectURL(url);
}

function openAlbum(id) {
  albumActualId = id;
  const album = albums.find(a => a.id === id); if (!album) return;
  tituloAlbum.textContent = album.name;
  listaAlbumes.style.display = 'none';
  vistaAlbum.style.display = 'block';
  $('albumesHeader').style.display = 'none';
  renderAlbumContent();
}

function volverAAlbumes() {
  vistaAlbum.style.display = 'none';
  listaAlbumes.style.display = '';
  $('albumesHeader').style.display = '';
  albumActualId = null;
}

function renderAlbumContent() {
  if (!contenidoAlbum || !albumActualId) return;
  const album = albums.find(a => a.id === albumActualId); if (!album) return;
  
  // Obtener fotos y videos del álbum
  const albumPhotos = getAlbumPhotos();
  const albumVideos = videos.filter(v => (album.videoIds||[]).includes(v.id));
  const allItems = [...albumPhotos, ...albumVideos];
  
  if (!allItems.length) {
    contenidoAlbum.innerHTML = '<div class="empty-state">Álbum vacío — haz clic en "+ Agregar"</div>';
    return;
  }
  contenidoAlbum.innerHTML = '';
  
  // Agregar fotos
  albumPhotos.forEach(p => contenidoAlbum.appendChild(crearCard(p, photos.indexOf(p), 'album')));
  
  // Agregar videos
  albumVideos.forEach(v => contenidoAlbum.appendChild(crearVideoCard(v)));
}

async function exportAlbumFn() {
  if (!albumActualId) return;
  const album = albums.find(a => a.id === albumActualId);
  const items = getAlbumPhotos();
  if (!items.length) { showToast('El álbum está vacío'); return; }

  showToast('Preparando ZIP…');
  try {
    // Intentar con JSZip si está disponible
    if (typeof JSZip !== 'undefined') {
      const zip = new JSZip();
      for (const p of items) {
        const blob = await fetchItemBlob(p);
        if (blob) zip.file(p.name, blob);
      }
      const blob = await zip.generateAsync({ type:'blob', compression:'DEFLATE' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `${album.name}.zip`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      showToast('✓ ZIP descargado');
    } else {
      // Sin JSZip: descargar individualmente
      for (const p of items) {
        const a = document.createElement('a');
        a.href = getUrl(p); a.download = p.name; a.click();
        await new Promise(r => setTimeout(r, 200));
      }
      showToast('✓ Fotos descargadas individualmente');
    }
  } catch(e) { showToast('Error al exportar'); console.error(e); }
}

// ─── SELECTOR MODAL ───────────────────────────────────────────
let selectorContext = null;  // 'album'

function openSelectorModal(ctx = 'album') {
  selectorContext = ctx;
  selectorSelectedIds.clear(); selectorPendingFiles = [];
  renderSelGrid();
  selectorModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  if (selCount) selCount.textContent = '0 seleccionados';
  confirmSelector.disabled = true;
}

function switchSelTab(tab) {
  document.querySelectorAll('.sel-tab').forEach(b => b.classList.remove('active'));
  document.querySelector(`.sel-tab[data-sel="${tab}"]`)?.classList.add('active');
  document.querySelectorAll('.sel-panel').forEach(p => p.classList.remove('active'));
  $(`sel${tab}`)?.classList.add('active');
}

function renderSelGrid() {
  if (!selGrid) return;
  
  // Limpiar el grid de forma eficiente
  while (selGrid.firstChild) {
    selGrid.removeChild(selGrid.firstChild);
  }
  
  // Función para crear un elemento de selección
  const createSelItem = (item, isVideo = false) => {
    const div = document.createElement('div');
    div.className = 'sel-item' + (selectorSelectedIds.has(item.id) ? ' sel-selected' : '');
    
    if (isVideo) {
      div.innerHTML = `
        <video src="${getUrl(item)}" muted preload="metadata"></video>
        <div class="sel-video-icon">▶</div>
      `;
    } else {
      div.innerHTML = `<img src="${getUrl(item)}" alt="">`;
    }
    
    div.addEventListener('click', () => {
      if (selectorSelectedIds.has(item.id)) {
        selectorSelectedIds.delete(item.id);
        div.classList.remove('sel-selected');
      } else {
        selectorSelectedIds.add(item.id);
        div.classList.add('sel-selected');
      }
      updateSelCount();
    });
    
    return div;
  };
  
  // Renderizar por lotes para mejor rendimiento
  const batchSize = 50;
  let currentIndex = 0;
  
  const renderBatch = () => {
    const endIndex = Math.min(currentIndex + batchSize, photos.length + videos.length);
    const fragment = document.createDocumentFragment();
    
    // Renderizar fotos del lote actual
    while (currentIndex < endIndex && currentIndex < photos.length) {
      fragment.appendChild(createSelItem(photos[currentIndex], false));
      currentIndex++;
    }
    
    // Renderizar videos del lote actual
    const videoIndex = currentIndex - photos.length;
    if (videoIndex >= 0 && videoIndex < videos.length) {
      const videoEndIndex = Math.min(videoIndex + (batchSize - (currentIndex - photos.length)), videos.length);
      for (let i = videoIndex; i < videoEndIndex && currentIndex < endIndex; i++) {
        fragment.appendChild(createSelItem(videos[i], true));
        currentIndex++;
      }
    }
    
    selGrid.appendChild(fragment);
    
    // Continuar con el siguiente lote si hay más elementos
    if (currentIndex < photos.length + videos.length) {
      requestAnimationFrame(renderBatch);
    }
  };
  
  // Iniciar renderizado por lotes
  requestAnimationFrame(renderBatch);
}

function handleSelectorUpload(e) {
  Array.from(e.target.files).forEach(f => {
    if (!f.type.startsWith('image/') && !f.type.startsWith('video/')) return;
    selectorPendingFiles.push(f);
    const div = document.createElement('div');
    div.className = 'sel-item selected';
    const url = URL.createObjectURL(f);
    div.innerHTML = f.type.startsWith('image/') ? `<img src="${url}">` : `<video src="${url}" muted></video>`;
    div.addEventListener('click', () => {
      selectorPendingFiles = selectorPendingFiles.filter(x => x !== f);
      URL.revokeObjectURL(url);
      div.remove(); updateSelCount();
    });
    selGridNuevos?.appendChild(div);
    updateSelCount();
  });
  e.target.value = '';
}

function handleSelectorDrop(files) {
  const fake = { target: { files }, value: '' };
  handleSelectorUpload(fake);
}

function updateSelCount() {
  const n = selectorSelectedIds.size + selectorPendingFiles.length;
  if (selCount) selCount.textContent = `${n} seleccionado${n!==1?'s':''}`;
  confirmSelector.disabled = n === 0;
}

async function confirmSelectorFn() {
  if (!albumActualId) { closeModal(selectorModal); return; }
  const album = albums.find(a => a.id === albumActualId); if (!album) return;

  // Elementos ya en galería (fotos y videos)
  for (const id of selectorSelectedIds) {
    // Verificar si es foto o video
    const photo = photos.find(p => p.id === id);
    const video = videos.find(v => v.id === id);
    
    if (photo && !(album.photoIds||[]).includes(id)) {
      album.photoIds = [...(album.photoIds||[]), id];
    } else if (video && !(album.videoIds||[]).includes(id)) {
      album.videoIds = [...(album.videoIds||[]), id];
    }
  }

  // Archivos nuevos
  for (const file of selectorPendingFiles) {
    if (file.type.startsWith('image/')) {
      const built = await buildPhotoRecord(file);
      const saved = await DB.addPhoto(built);
      const photo = { ...saved, kind: 'photo', url: null };
      await hydrateItemUrl(photo);
      photos.push(photo);
      syncPushPhoto(photo);
      album.photoIds = [...(album.photoIds || []), photo.id];
    } else {
      const built = await buildVideoRecord(file);
      const saved = await DB.addVideo(built);
      const vid = { ...saved, kind: 'video', type: 'video/mp4', url: null };
      await hydrateItemUrl(vid);
      videos.push(vid);
      syncPushVideo(vid);
      album.videoIds = [...(album.videoIds || []), vid.id];
    }
  }

  await DB.updateAlbum(album.id, { photoIds: album.photoIds, videoIds: album.videoIds });
  syncPushAlbum(album);
  closeModal(selectorModal);
  renderAlbumContent(); renderGallery(); renderVideos();
  updateCounts(); updateStorageBar();
  showToast('✓ Elementos agregados al álbum');
}

// ─── SLIDESHOW ────────────────────────────────────────────────
function startSlideshow(items, startIdx = 0) {
  ssItems = items.filter(i => i.kind === 'photo' || i.type?.startsWith('image/') || i.thumbPath);
  if (!ssItems.length) { showToast('Sin fotos para el slideshow'); return; }
  ssIndex = Math.min(startIdx, ssItems.length - 1);
  ssPlaying = true;
  slideshowOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  ssShow();
}

function ssShow() {
  const item = ssItems[ssIndex]; if (!item) return;
  slideshowImg.src = getUrl(item);
  if (slideshowCounter) slideshowCounter.textContent = `${ssIndex + 1} / ${ssItems.length}`;
  const trans = slideshowTransition?.value || 'fade';
  slideshowImg.className = `ss-${trans}`;
  if (ssPlaying) ssSchedule();
}

function ssSchedule() {
  clearTimeout(ssTimer);
  const speed = +(slideshowSpeed?.value || 4000);
  if (slideshowBar) {
    slideshowBar.style.transition = 'none'; slideshowBar.style.width = '0';
    requestAnimationFrame(() => {
      slideshowBar.style.transition = `width ${speed}ms linear`;
      slideshowBar.style.width = '100%';
    });
  }
  ssTimer = setTimeout(() => ssGo(1), speed);
}

function ssGo(dir) {
  ssIndex = (ssIndex + dir + ssItems.length) % ssItems.length;
  ssShow();
}

function toggleSsPlayPause() {
  ssPlaying = !ssPlaying;
  ssPlayPause.textContent = ssPlaying ? '⏸' : '▶';
  if (ssPlaying) ssSchedule();
  else { clearTimeout(ssTimer); if (slideshowBar) slideshowBar.style.width = '0'; }
}

function stopSlideshow() {
  clearTimeout(ssTimer); ssItems = [];
  slideshowOverlay.classList.remove('open');
  document.body.style.overflow = '';
  if (slideshowBar) slideshowBar.style.width = '0';
}

// ─── ALBUM CREATION BUTTON ────────────────────────────────────
newAlbumBtn?.addEventListener('click', openAlbumModal);

// ─── SYNC INTEGRATION ─────────────────────────────────────────
function initSyncUI() {
  const syncStatus = $('syncStatus');
  const syncUserInfo = $('syncUserInfo');
  const syncLoginBtn = $('syncLoginBtn');
  const syncLogoutBtn = $('syncLogoutBtn');
  const syncNowBtn = $('syncNowBtn');
  const syncInfo = $('syncInfo');
  if (!syncStatus) return;

  SyncClient.onEvent(ev => {
    if (ev.type === 'auth') {
      if (ev.user) {
        syncStatus.textContent = '✓ Conectado';
        syncStatus.className = 'bridge-badge playing';
        syncUserInfo.textContent = ev.user.email || ev.user.displayName || 'Sesión iniciada';
        syncLoginBtn.style.display = 'none';
        syncLogoutBtn.style.display = '';
        syncNowBtn.style.display = '';
        syncInfo.textContent = 'Sincronización activa. Los cambios se suben automáticamente.';
      } else {
        syncStatus.textContent = 'Desconectado';
        syncStatus.className = 'bridge-badge';
        syncUserInfo.textContent = '';
        syncLoginBtn.style.display = '';
        syncLogoutBtn.style.display = 'none';
        syncNowBtn.style.display = 'none';
        syncInfo.textContent = 'Iniciá sesión para sincronizar tu galería entre dispositivos.';
      }
    }
    if (ev.type === 'syncing') {
      syncStatus.textContent = ev.syncing ? '↻ Sincronizando…' : '✓ Conectado';
    }
    if (ev.type === 'pulled' && ev.photos) {
      mergeSyncedData(ev.photos, ev.videos, ev.albums);
    }
  });

  syncLoginBtn?.addEventListener('click', async () => {
    syncLoginBtn.textContent = 'Conectando…';
    syncLoginBtn.disabled = true;
    const user = await SyncClient.loginGoogle();
    syncLoginBtn.textContent = 'Iniciar sesión con Google';
    syncLoginBtn.disabled = false;
    if (!user) showToast('Inicio de sesión cancelado');
  });

  syncLogoutBtn?.addEventListener('click', async () => {
    await SyncClient.logout();
    showToast('Sesión cerrada');
  });

  syncNowBtn?.addEventListener('click', () => {
    pushAllToSync();
    showToast('Sincronización iniciada');
  });
}

function pushAllToSync() {
  if (!SyncClient.isConnected()) return;
  photos.forEach(p => SyncClient.pushPhoto(p));
  videos.forEach(v => SyncClient.pushVideo(v));
  albums.forEach(a => SyncClient.pushAlbum(a));
}

function mergeSyncedData(syncedPhotos, syncedVideos, syncedAlbums) {
  if (!syncedPhotos?.length && !syncedVideos?.length && !syncedAlbums?.length) return;

  let changed = false;
  const existingPhotoIds = new Set(photos.map(p => p.id));
  for (const sp of syncedPhotos) {
    if (!existingPhotoIds.has(sp.id)) {
      photos.push({ ...sp, kind: 'photo', _cachedUrl: null });
      changed = true;
    }
  }
  const existingVideoIds = new Set(videos.map(v => v.id));
  for (const sv of syncedVideos) {
    if (!existingVideoIds.has(sv.id)) {
      videos.push({ ...sv, kind: 'video', _cachedUrl: null });
      changed = true;
    }
  }
  const existingAlbumIds = new Set(albums.map(a => a.id));
  for (const sa of syncedAlbums) {
    if (!existingAlbumIds.has(sa.id)) {
      albums.push(sa);
      changed = true;
    }
  }

  if (changed) {
    hydrateAllMedia().then(() => {
      renderAll();
      updateStorageBar();
      showToast('✓ Datos sincronizados desde la nube');
    }).catch(err => console.error('Error al hidratar datos sincronizados:', err));
  }
}

function syncPushPhoto(photo) {
  if (typeof SyncClient !== 'undefined' && SyncClient?.isConnected()) SyncClient.pushPhoto(photo);
}
function syncPushVideo(video) {
  if (typeof SyncClient !== 'undefined' && SyncClient?.isConnected()) SyncClient.pushVideo(video);
}
function syncPushAlbum(album) {
  if (typeof SyncClient !== 'undefined' && SyncClient?.isConnected()) SyncClient.pushAlbum(album);
}
function syncDeletePhoto(id) {
  if (typeof SyncClient !== 'undefined' && SyncClient?.isConnected()) SyncClient.deletePhoto(id);
}
function syncDeleteVideo(id) {
  if (typeof SyncClient !== 'undefined' && SyncClient?.isConnected()) SyncClient.deleteVideo(id);
}
function syncDeleteAlbum(id) {
  if (typeof SyncClient !== 'undefined' && SyncClient?.isConnected()) SyncClient.deleteAlbum(id);
}

// ─── COUNTS & STORAGE ─────────────────────────────────────────
function updateCounts() {
  if (fotosCount)   fotosCount.textContent   = photos.length;
  if (videosCount)  videosCount.textContent  = videos.length;
  if (albumesCount) albumesCount.textContent = albums.length;
  if (favCount)     favCount.textContent     = photos.filter(p=>p.fav).length + videos.filter(v=>v.fav).length;
}

// ─── PROMISE CONFIRM ──────────────────────────────────────────
function showConfirm(title, message) {
  confirmTitle.textContent = title;
  confirmMessage.textContent = message;
  confirmModal.classList.add('open');
  return new Promise(res => {
    const close = val => {
      confirmModal.classList.remove('open');
      confirmOk.onclick = null; confirmCancel.onclick = null;
      res(val);
    };
    confirmOk.onclick = () => close(true);
    confirmCancel.onclick = () => close(false);
    $('confirmModalClose').onclick = () => close(false);
  });
}
async function updateStorageBar() {
  const info = await DB.getStorageInfo();
  const MAX_BYTES = 500 * 1024 * 1024; // 500 MB referencia visual
  const pct = Math.min(100, (info.bytes / MAX_BYTES) * 100);
  if (storageFill)  storageFill.style.width = pct + '%';
  if (storageCount) storageCount.textContent = `${info.count} archivos · ${formatBytes(info.bytes)}`;
}

// ─── KEYBOARD ─────────────────────────────────────────────────
function handleKeyboard(e) {
  if (slideshowOverlay?.classList.contains('open')) {
    if (e.key === 'ArrowLeft')  ssGo(-1);
    if (e.key === 'ArrowRight') ssGo(1);
    if (e.key === ' ')          toggleSsPlayPause();
    if (e.key === 'Escape')     stopSlideshow();
    return;
  }
  if (visor?.classList.contains('open')) {
    if (e.key === 'Escape')      cerrarVisor();
    if (e.key === 'ArrowLeft')   navigateVisor(-1);
    if (e.key === 'ArrowRight')  navigateVisor(1);
    if (e.key === 'f' || e.key === 'F') toggleFav();
    if (e.key === 'd' || e.key === 'D') downloadCurrent();
    return;
  }
  if (e.key === 'Escape') {
    if (editorModal?.classList.contains('open'))  closeModal(editorModal);
    if (tagsModal?.classList.contains('open'))    closeModal(tagsModal);
    if (shareModal?.classList.contains('open'))   closeShareModalFn();
    if (albumModal?.classList.contains('open'))   closeModal(albumModal);
    if (selectorModal?.classList.contains('open'))closeModal(selectorModal);
  }
}

// ─── DRAG SELECTION ───────────────────────────────────────────
// Coordenadas en espacio del contenedor .content (absolute position).
// Para el hit-test convertimos a viewport (getBoundingClientRect).

function toContentCoords(clientX, clientY) {
  const content = document.querySelector('.content');
  if (!content) return { x: clientX, y: clientY };
  const rect = content.getBoundingClientRect();
  return {
    x: clientX - rect.left + content.scrollLeft,
    y: clientY - rect.top + content.scrollTop
  };
}

function startDragSelection(e) {
  if (e.button !== 0) return;
  // No iniciar en elementos interactivos
  if (e.target.closest(
    '.card-action, .sidebar, .topbar, button, select, input, a, ' +
    '.cover-thumb, .cover-grid, .album-cover, .album-nav, .album-info, ' +
    '.album-card, .modal, [data-no-drag]'
  )) return;

  // Si el click es DENTRO de una card, no arrastrar (solo seleccionar con Ctrl/Shift)
  if (e.target.closest('.photo-card, .video-card')) return;

  // Verificar que estemos en un área de galería
  const inGallery = e.target.closest('.galeria, #galeria, #galeriaVideos, #galeriaFavoritos, #contenidoAlbum, .content, #timelineContent, .timeline-group');
  if (!inGallery) return;

  // NO llamamos e.preventDefault() aquí — eso bloquearía loading="lazy" de imágenes.
  // El drag nativo se bloquea vía CSS (-webkit-user-drag:none) y con draggable="false".

  console.log('[DRAG] start', { clientX: e.clientX, clientY: e.clientY });
  const cc = toContentCoords(e.clientX, e.clientY);
  dragState.startClientX  = e.clientX;
  dragState.startClientY  = e.clientY;
  dragState.startContentX = cc.x;
  dragState.startContentY = cc.y;
  dragState.lastClientX   = e.clientX;
  dragState.lastClientY   = e.clientY;
  dragState.pointerId     = e.pointerId;
  dragState.potentialDrag  = true;
  dragState.active  = false;
  dragState.dragged = false;

  document.addEventListener('pointermove', onDragPointerMove, { passive: true });
  document.addEventListener('pointerup',   onDragPointerUp,   { once: true });
  document.addEventListener('pointercancel', onDragPointerUp, { once: true });
}

function onDragPointerMove(e) {
  if (!dragState.potentialDrag && !dragState.active) return;

  const dx = e.clientX - dragState.startClientX;
  const dy = e.clientY - dragState.startClientY;

  if (!dragState.active) {
    // Umbral de 6px para activar el modo arrastre
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    // Activar drag: re-registrar con listener no-pasivo para poder llamar preventDefault
    document.removeEventListener('pointermove', onDragPointerMove);
    document.addEventListener('pointermove', onDragPointerMoveActive, { passive: false });
    activateDragSelection();
    return;
  }
}

function onDragPointerMoveActive(e) {
  if (!dragState.active) return;
  e.preventDefault();
  dragState.dragged = true;
  dragState.lastClientX = e.clientX;
  dragState.lastClientY = e.clientY;
  updateDragBox();
}

function onDragContentScroll() {
  if (!dragState.active) return;
  updateDragBox();
}

function updateDragBox() {
  const cc = toContentCoords(dragState.lastClientX, dragState.lastClientY);
  const cx1 = Math.min(dragState.startContentX, cc.x);
  const cy1 = Math.min(dragState.startContentY, cc.y);
  const cx2 = Math.max(dragState.startContentX, cc.x);
  const cy2 = Math.max(dragState.startContentY, cc.y);

  if (selectionBox) {
    selectionBox.style.left   = cx1 + 'px';
    selectionBox.style.top    = cy1 + 'px';
    selectionBox.style.width  = (cx2 - cx1) + 'px';
    selectionBox.style.height = (cy2 - cy1) + 'px';
  }

  // Convertir a viewport para hit-test con getBoundingClientRect()
  const content = document.querySelector('.content');
  const cRect = content ? content.getBoundingClientRect() : { left: 0, top: 0 };
  const sl = content ? content.scrollLeft : 0;
  const st = content ? content.scrollTop : 0;
  const vx1 = cx1 - sl + cRect.left;
  const vy1 = cy1 - st + cRect.top;
  const vx2 = cx2 - sl + cRect.left;
  const vy2 = cy2 - st + cRect.top;

  document.querySelectorAll('.photo-card, .video-card').forEach(card => {
    const r = card.getBoundingClientRect();
    const hit = r.right > vx1 && r.left < vx2 && r.bottom > vy1 && r.top < vy2;
    card.classList.toggle('selected', hit);
    const id = card.dataset.id;
    if (hit) selectedIds.add(id);
    else     selectedIds.delete(id);
  });
}

function activateDragSelection() {
  dragState.active = true;
  dragState.potentialDrag = false;
  document.body.classList.add('dragging');

  const content = document.querySelector('.content');
  if (content) content.addEventListener('scroll', onDragContentScroll, { passive: true });
  window.addEventListener('scroll', onDragContentScroll, { passive: true, capture: true });

  // Limpiar selección previa
  selectedIds.clear();
  document.querySelectorAll('.photo-card.selected, .video-card.selected')
    .forEach(c => c.classList.remove('selected'));

  // Mostrar caja de selección (position:absolute dentro de .content)
  if (selectionBox) {
    selectionBox.style.cssText =
      `display:block; left:${dragState.startContentX}px; top:${dragState.startContentY}px; width:0; height:0;`;
  }
}

function onDragPointerUp() {
  document.removeEventListener('pointermove', onDragPointerMove);
  document.removeEventListener('pointermove', onDragPointerMoveActive);
  const content = document.querySelector('.content');
  if (content) content.removeEventListener('scroll', onDragContentScroll);
  window.removeEventListener('scroll', onDragContentScroll, { capture: true });

  if (dragState.active) {
    dragState.active  = false;
    dragState.potentialDrag = false;
    document.body.classList.remove('dragging');
    if (selectionBox) selectionBox.style.display = 'none';

    if (dragState.dragged) {
      dragState.justDragged = true;
      setTimeout(() => { dragState.justDragged = false; }, 300);
    }
    dragState.dragged = false;
  } else {
    // Fue solo un click sin arrastre real
    dragState.potentialDrag = false;
  }
}

// ─── HELPERS ──────────────────────────────────────────────────
function closeModal(modal) {
  modal?.classList.remove('open');
  document.body.style.overflow = '';
}

function generateId() {
  return crypto.randomUUID();
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('es-AR', { year:'numeric', month:'short', day:'numeric' });
}

function formatDuration(s) {
  if (!s) return '';
  const m = Math.floor(s/60), sec = Math.floor(s%60);
  return `${m}:${sec.toString().padStart(2,'0')}`;
}

function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024*1024) return (b/1024).toFixed(1) + ' KB';
  return (b/(1024*1024)).toFixed(1) + ' MB';
}

function escHtml(s) {
  return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function showToast(msg, dur = 3000) {
  if (!toast) return;
  
  // Limpiar HTML seguro
  const cleanMsg = msg.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  
  // Determinar tipo de mensaje para estilos
  let toastType = 'info';
  if (cleanMsg.includes('✓') || cleanMsg.includes('correcto') || cleanMsg.includes('guardado')) toastType = 'success';
  else if (cleanMsg.includes('⚠') || cleanMsg.includes('Error') || cleanMsg.includes('❌')) toastType = 'error';
  else if (cleanMsg.includes('♡') || cleanMsg.includes('Favorito')) toastType = 'favorite';
  
  // Estilos inline para asegurar que sea compacta y pequeña
  toast.style.width = 'fit-content';
  toast.style.maxWidth = '350px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';

  // Actualizar contenido y clases
  toast.innerHTML = `<span class="toast-icon">${getToastIcon(toastType)}</span><span class="toast-message">${cleanMsg}</span>`;
  toast.className = `toast show toast-${toastType}`;
  
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), dur);
}

function getToastIcon(type) {
  const icons = {
    'success': '✓',
    'error': '⚠',
    'favorite': '♡',
    'info': 'ℹ'
  };
  return icons[type] || 'ℹ';
}

console.log('GaleriaPro v4 cargado ✓');