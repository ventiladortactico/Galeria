import { useCallback, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, Image, Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { usePhotos } from '../../src/store/usePhotos';
import { storage } from '../../src/storage';
import { TagModal } from '../../src/components/TagModal';

export default function PhotoViewer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const photos = usePhotos((s) => s.photos);
  const { update, remove } = usePhotos();
  const [uiVisible, setUiVisible] = useState(true);
  const [tagModalVisible, setTagModalVisible] = useState(false);

  const photo = photos.find((p) => p.id === id);
  const index = photos.findIndex((p) => p.id === id);
  const prevId = index > 0 ? photos[index - 1]?.id : null;
  const nextId = index < photos.length - 1 ? photos[index + 1]?.id : null;

  const allUsedTags = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => (p.tags || []).forEach((t) => set.add(t)));
    return Array.from(set);
  }, [photos]);

  const toggleFav = useCallback(async () => {
    if (!photo) return;
    await update(id!, { fav: !photo.fav });
  }, [photo, id, update]);

  const handleDelete = useCallback(() => {
    Alert.alert('Eliminar', `¿Eliminar "${photo?.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await storage.deleteFile(photo!.originalUri);
        if (photo!.thumbUri && photo!.thumbUri !== photo!.originalUri) {
          await storage.deleteFile(photo!.thumbUri);
        }
        await remove(id!);
        router.back();
      }},
    ]);
  }, [photo, id, remove]);

  const handleShare = useCallback(async () => {
    if (!photo) return;
    try {
      await storage.shareFile(photo.originalUri, photo.name);
    } catch {
      Alert.alert('Compartir', 'No se pudo compartir.');
    }
  }, [photo]);

  const handleSaveTags = useCallback(async (tags: string[]) => {
    if (!photo) return;
    await update(id!, { tags });
  }, [photo, id, update]);

  if (!photo) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 80 }}>Foto no encontrada</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.imageWrap} onPress={() => setUiVisible(!uiVisible)}>
        <Image
          source={{ uri: storage.getDisplayUri(photo.originalUri) }}
          style={styles.image}
          resizeMode="contain"
        />
      </Pressable>

      {uiVisible && (
        <>
          <View style={styles.topBar}>
            <Pressable onPress={() => router.back()}>
              <Text style={styles.closeBtn}>✕</Text>
            </Pressable>
            <Text style={styles.counter} numberOfLines={1}>
              {index + 1} / {photos.length}
            </Text>
            <Text style={styles.filename} numberOfLines={1}>{photo.name}</Text>
          </View>

          <View style={styles.bottomBar}>
            <View style={styles.navRow}>
              {prevId ? (
                <Pressable onPress={() => router.replace(`/photo/${prevId}`)}>
                  <Text style={styles.navBtn}>‹ Anterior</Text>
                </Pressable>
              ) : <View />}
              {nextId ? (
                <Pressable onPress={() => router.replace(`/photo/${nextId}`)}>
                  <Text style={styles.navBtn}>Siguiente ›</Text>
                </Pressable>
              ) : <View />}
            </View>
            {photo.tags && photo.tags.length > 0 && (
              <View style={styles.tagsRow}>
                {photo.tags.map((t) => (
                  <View key={t} style={styles.tagChip}>
                    <Text style={styles.tagLabel}>{t}</Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.actionRow}>
              <Pressable style={styles.actionBtn} onPress={toggleFav}>
                <Text style={[styles.actionIcon, photo.fav && { color: '#E0409A' }]}>
                  {photo.fav ? '♥' : '♡'}
                </Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={() => setTagModalVisible(true)}>
                <Text style={styles.actionIcon}>#</Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={() => (router as any).push(`/editor/${id}`)}>
                <Text style={styles.actionIcon}>✎</Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={() => (router as any).push(`/slideshow/${id}`)}>
                <Text style={styles.actionIcon}>▶</Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={handleShare}>
                <Text style={styles.actionIcon}>↗</Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={handleDelete}>
                <Text style={styles.actionIcon}>🗑</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}

      <TagModal
        visible={tagModalVisible}
        currentTags={photo.tags || []}
        allUsedTags={allUsedTags}
        onSave={handleSaveTags}
        onClose={() => setTagModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#08050E' },
  imageWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: '100%' },
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingTop: 52, paddingBottom: 12,
    backgroundColor: 'rgba(8,5,14,0.85)',
  },
  closeBtn: { fontSize: 20, color: '#F0EAF8', width: 32, height: 32, textAlign: 'center' },
  counter: { fontSize: 12, color: 'rgba(240,234,248,0.6)' },
  filename: { fontSize: 12, color: 'rgba(240,234,248,0.6)', flex: 1 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16, paddingBottom: 32, paddingTop: 12,
    backgroundColor: 'rgba(8,5,14,0.85)',
  },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  navBtn: { color: '#E0409A', fontSize: 14, fontWeight: '500' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 8 },
  tagChip: {
    backgroundColor: 'rgba(192,38,122,0.2)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(192,38,122,0.3)',
  },
  tagLabel: { fontSize: 11, color: '#E0409A' },
  actionRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  actionBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  actionIcon: { fontSize: 18, color: '#F0EAF8' },
});
