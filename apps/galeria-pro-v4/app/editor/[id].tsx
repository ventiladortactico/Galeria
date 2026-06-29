import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { usePhotos } from '../../src/store/usePhotos';
import { storage } from '../../src/storage';
import { db } from '../../src/db/database';

const FILTERS = [
  { name: 'Original', css: '' },
  { name: 'B&N', css: 'grayscale(1)' },
  { name: 'Sepia', css: 'sepia(0.8)' },
  { name: 'Vivido', css: 'saturate(1.8) contrast(1.1)' },
  { name: 'Frío', css: 'hue-rotate(200deg) saturate(1.2)' },
  { name: 'Cálido', css: 'sepia(0.4) saturate(1.3)' },
  { name: 'Fade', css: 'opacity(0.85) saturate(0.7)' },
  { name: 'Dramático', css: 'contrast(1.5) saturate(0.8) brightness(0.9)' },
];

interface EditorState {
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  filterIdx: number;
  zoom: number;
}

export default function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const photos = usePhotos((s) => s.photos);
  const { update } = usePhotos();
  const canvasRef = useRef<any>(null);
  const imageRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const photo = photos.find((p) => p.id === id);

  const [state, setState] = useState<EditorState>({
    brightness: 0, contrast: 0, saturation: 0, warmth: 0,
    rotation: 0, flipH: false, flipV: false, filterIdx: 0, zoom: 1,
  });

  const updateState = useCallback((patch: Partial<EditorState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  useEffect(() => {
    if (!canvasRef.current || !Platform.OS || !photo) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;

      const rot = state.rotation % 180 !== 0;
      const w = rot ? img.naturalHeight : img.naturalWidth;
      const h = rot ? img.naturalWidth : img.naturalHeight;
      canvas.width = w;
      canvas.height = h;

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate((state.rotation * Math.PI) / 180);
      ctx.scale((state.flipH ? -1 : 1) * state.zoom, (state.flipV ? -1 : 1) * state.zoom);

      const filter = FILTERS[state.filterIdx]?.css || '';
      const adj = `brightness(${1 + state.brightness / 100}) contrast(${1 + state.contrast / 100}) saturate(${1 + state.saturation / 100}) hue-rotate(${state.warmth * 1.2}deg)`;
      ctx.filter = filter ? `${filter} ${adj}` : adj;

      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
      setLoaded(true);
    };
    img.src = storage.getDisplayUri(photo.originalUri);
  }, [photo, state]);

  const handleSave = useCallback(async () => {
    if (!canvasRef.current || !photo) return;
    setSaving(true);
    try {
      const blob = await new Promise<Blob | null>((res) =>
        canvasRef.current.toBlob((b: Blob | null) => res(b), 'image/jpeg', 0.92),
      );
      if (!blob) return;
      const arrayBuf = await blob.arrayBuffer();
      await db.blobs.put({ id: photo.id + '-photo', data: arrayBuf, mimeType: 'image/jpeg' });
      const newUri = `blob:${photo.id}-photo`;
      await update(id as string, { originalUri: newUri, size: blob.size });
      router.back();
    } finally {
      setSaving(false);
    }
  }, [photo, id, update]);

  if (!photo) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 80 }}>
          Foto no encontrada
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.closeBtn}>✕</Text>
        </Pressable>
        <Text style={styles.title}>Editor</Text>
        <Pressable style={[styles.saveBtn, saving && { opacity: 0.5 }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? '...' : 'Guardar'}</Text>
        </Pressable>
      </View>

      <View style={styles.canvasWrap}>
        <canvas ref={canvasRef} style={styles.canvas} />
        {!loaded && <Text style={styles.loading}>Cargando...</Text>}
      </View>

      <ScrollView style={styles.controls} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.sectionTitle}>Ajustes</Text>
        {[
          { label: 'Brillo', key: 'brightness' as const },
          { label: 'Contraste', key: 'contrast' as const },
          { label: 'Saturación', key: 'saturation' as const },
          { label: 'Calidez', key: 'warmth' as const },
        ].map(({ label, key }) => (
          <View key={key} style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>{label}</Text>
            <input
              type="range"
              min="-100"
              max="100"
              value={state[key]}
              onChange={(e) => updateState({ [key]: +e.target.value })}
              style={{ flex: 1, accentColor: '#E0409A' }}
            />
            <Text style={styles.sliderVal}>{state[key]}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Filtros</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTERS.map((f, i) => (
            <Pressable
              key={f.name}
              style={[styles.filterBtn, state.filterIdx === i && styles.filterBtnActive]}
              onPress={() => updateState({ filterIdx: i })}
            >
              <Text style={[styles.filterLabel, state.filterIdx === i && styles.filterLabelActive]}>
                {f.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Transformar</Text>
        <View style={styles.transformRow}>
          <Pressable style={styles.transformBtn} onPress={() => updateState({ rotation: (state.rotation - 90 + 360) % 360 })}>
            <Text style={styles.transformIcon}>↺</Text>
            <Text style={styles.transformLabel}>-90</Text>
          </Pressable>
          <Pressable style={styles.transformBtn} onPress={() => updateState({ rotation: (state.rotation + 90) % 360 })}>
            <Text style={styles.transformIcon}>↻</Text>
            <Text style={styles.transformLabel}>+90</Text>
          </Pressable>
          <Pressable style={[styles.transformBtn, state.flipH && styles.transformBtnActive]} onPress={() => updateState({ flipH: !state.flipH })}>
            <Text style={styles.transformIcon}>⇔</Text>
            <Text style={styles.transformLabel}>Flip H</Text>
          </Pressable>
          <Pressable style={[styles.transformBtn, state.flipV && styles.transformBtnActive]} onPress={() => updateState({ flipV: !state.flipV })}>
            <Text style={styles.transformIcon}>⇕</Text>
            <Text style={styles.transformLabel}>Flip V</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E0A14' },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 52, paddingBottom: 12,
    backgroundColor: '#12101A',
  },
  closeBtn: { fontSize: 20, color: '#F0EAF8', padding: 4 },
  title: { fontFamily: 'Playfair Display', fontSize: 20, fontWeight: '700', color: '#F0EAF8' },
  saveBtn: { backgroundColor: '#C0267A', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  canvasWrap: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#08050E', minHeight: 300,
  },
  canvas: { maxWidth: '100%', maxHeight: '100%', borderRadius: 8 },
  loading: { color: 'rgba(240,234,248,0.45)', marginTop: 40 },
  controls: { maxHeight: 320, paddingHorizontal: 16, paddingTop: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#E0409A', marginBottom: 8, marginTop: 12 },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  sliderLabel: { fontSize: 12, color: 'rgba(240,234,248,0.65)', width: 72 },
  sliderVal: { fontSize: 12, color: '#F0EAF8', width: 36, textAlign: 'right' },
  filterBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.06)', marginRight: 8, marginBottom: 8,
  },
  filterBtnActive: { backgroundColor: '#C0267A' },
  filterLabel: { fontSize: 12, color: 'rgba(240,234,248,0.65)' },
  filterLabelActive: { color: '#fff', fontWeight: '600' },
  transformRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  transformBtn: {
    alignItems: 'center', justifyContent: 'center',
    padding: 10, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)',
    minWidth: 64, borderWidth: 1, borderColor: 'transparent',
  },
  transformBtnActive: { borderColor: '#E0409A' },
  transformIcon: { fontSize: 18, color: '#F0EAF8' },
  transformLabel: { fontSize: 10, color: 'rgba(240,234,248,0.5)', marginTop: 2 },
});
