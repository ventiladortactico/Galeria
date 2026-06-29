import { useCallback, useState, useMemo } from 'react';
import {
  View, Text, FlatList, StyleSheet, Pressable, useWindowDimensions, ActivityIndicator, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { usePhotos } from '../../src/store/usePhotos';
import { useMediaImport } from '../../src/hooks/useMediaImport';
import { PhotoCard } from '../../src/components/PhotoCard';
import { storage } from '../../src/storage';
import type { Photo } from '../../src/db/database';

const NUM_COLS = 4;
const SPACING = 2;

export default function PhotosScreen() {
  const { photos, loading, update, remove } = usePhotos();
  const { importMedia } = useMediaImport();
  const { width } = useWindowDimensions();
  const itemSize = (width - SPACING * (NUM_COLS + 1)) / NUM_COLS;
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => (p.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [photos]);

  const filtered = useMemo(() => {
    if (!activeTag) return photos;
    return photos.filter((p) => (p.tags || []).includes(activeTag));
  }, [photos, activeTag]);

  const handleFavToggle = useCallback((id: string) => {
    const photo = photos.find((p) => p.id === id);
    if (photo) update(id, { fav: !photo.fav });
  }, [photos, update]);

  const handleShare = useCallback(async (id: string) => {
    const photo = photos.find((p) => p.id === id);
    if (!photo) return;
    await storage.shareFile(photo.originalUri, photo.name);
  }, [photos]);

  const handleDelete = useCallback(async (id: string) => {
    const photo = photos.find((p) => p.id === id);
    if (!photo) return;
    await storage.deleteFile(photo.originalUri);
    if (photo.thumbUri && photo.thumbUri !== photo.originalUri) {
      await storage.deleteFile(photo.thumbUri);
    }
    await remove(id);
  }, [photos, remove]);

  const renderItem = useCallback(({ item }: { item: Photo }) => (
    <PhotoCard
      id={item.id}
      uri={item.thumbUri}
      size={itemSize}
      fav={item.fav}
      onFavToggle={handleFavToggle}
      onShare={handleShare}
      onDelete={handleDelete}
    />
  ), [itemSize, handleFavToggle, handleShare, handleDelete]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fotos</Text>
        <Pressable style={styles.importBtn} onPress={() => importMedia()}>
          <Text style={styles.importBtnText}>+ Importar</Text>
        </Pressable>
      </View>

      {allTags.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagBar}>
          <Pressable
            style={[styles.tagChip, !activeTag && styles.tagChipActive]}
            onPress={() => setActiveTag(null)}
          >
            <Text style={[styles.tagLabel, !activeTag && styles.tagLabelActive]}>Todas</Text>
          </Pressable>
          {allTags.map((t) => (
            <Pressable
              key={t}
              style={[styles.tagChip, activeTag === t && styles.tagChipActive]}
              onPress={() => setActiveTag(activeTag === t ? null : t)}
            >
              <Text style={[styles.tagLabel, activeTag === t && styles.tagLabelActive]}>{t}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {loading ? (
        <ActivityIndicator color="#E0409A" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => p.id}
          numColumns={NUM_COLS}
          contentContainerStyle={{ padding: SPACING }}
          columnWrapperStyle={{ gap: SPACING }}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {activeTag ? 'Sin fotos con esa etiqueta' : 'Sin fotos aún. Tocá "+ Importar"'}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E0A14' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12,
  },
  title: { fontFamily: 'Playfair Display', fontSize: 28, fontWeight: '700', color: '#F0EAF8' },
  importBtn: { backgroundColor: '#C0267A', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99 },
  importBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  tagBar: { paddingHorizontal: 16, paddingBottom: 8, flexGrow: 0 },
  tagChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.06)', marginRight: 8,
  },
  tagChipActive: { backgroundColor: '#C0267A' },
  tagLabel: { fontSize: 12, color: 'rgba(240,234,248,0.65)' },
  tagLabelActive: { color: '#fff', fontWeight: '600' },
  empty: { color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 60, fontSize: 15 },
});
