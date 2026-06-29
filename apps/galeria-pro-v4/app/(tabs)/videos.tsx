import { useCallback, useState, useMemo } from 'react';
import {
  View, Text, FlatList, StyleSheet, Pressable, useWindowDimensions, ActivityIndicator, ScrollView,
} from 'react-native';
import { useVideos } from '../../src/store/useVideos';
import { useMediaImport } from '../../src/hooks/useMediaImport';
import { PhotoCard } from '../../src/components/PhotoCard';
import { storage } from '../../src/storage';
import type { Video } from '../../src/db/database';

const NUM_COLS = 3;
const SPACING = 2;

export default function VideosScreen() {
  const { videos, loading, update, remove } = useVideos();
  const { importMedia } = useMediaImport();
  const { width } = useWindowDimensions();
  const itemSize = (width - SPACING * (NUM_COLS + 1)) / NUM_COLS;
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => (v.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [videos]);

  const filtered = useMemo(() => {
    if (!activeTag) return videos;
    return videos.filter((v) => (v.tags || []).includes(activeTag));
  }, [videos, activeTag]);

  const handleFavToggle = useCallback((id: string) => {
    const video = videos.find((v) => v.id === id);
    if (video) update(id, { fav: !video.fav });
  }, [videos, update]);

  const handleShare = useCallback(async (id: string) => {
    const video = videos.find((v) => v.id === id);
    if (!video) return;
    await storage.shareFile(video.originalUri, video.name);
  }, [videos]);

  const handleDelete = useCallback(async (id: string) => {
    const video = videos.find((v) => v.id === id);
    if (!video) return;
    await storage.deleteFile(video.originalUri);
    if (video.thumbUri) await storage.deleteFile(video.thumbUri);
    await remove(id);
  }, [videos, remove]);

  const renderItem = useCallback(({ item }: { item: Video }) => (
    <PhotoCard
      id={item.id}
      uri={item.thumbUri || item.originalUri}
      size={itemSize}
      fav={item.fav}
      isVideo
      onFavToggle={handleFavToggle}
      onShare={handleShare}
      onDelete={handleDelete}
    />
  ), [itemSize, handleFavToggle, handleShare, handleDelete]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Videos</Text>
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
          keyExtractor={(v) => v.id}
          numColumns={NUM_COLS}
          contentContainerStyle={{ padding: SPACING }}
          columnWrapperStyle={{ gap: SPACING }}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {activeTag ? 'Sin videos con esa etiqueta' : 'Sin videos aún'}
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
