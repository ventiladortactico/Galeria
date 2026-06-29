import { useCallback, useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useVideos } from '../../src/store/useVideos';
import { storage } from '../../src/storage';
import { TagModal } from '../../src/components/TagModal';

export default function VideoViewer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const videos = useVideos((s) => s.videos);
  const { update, remove } = useVideos();
  const [uiVisible, setUiVisible] = useState(true);
  const [tagModalVisible, setTagModalVisible] = useState(false);
  const videoRef = useRef<any>(null);

  const video = videos.find((v) => v.id === id);
  const index = videos.findIndex((v) => v.id === id);
  const prevId = index > 0 ? videos[index - 1]?.id : null;
  const nextId = index < videos.length - 1 ? videos[index + 1]?.id : null;

  const allUsedTags = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => (v.tags || []).forEach((t) => set.add(t)));
    return Array.from(set);
  }, [videos]);

  const toggleFav = useCallback(async () => {
    if (!video) return;
    await update(id!, { fav: !video.fav });
  }, [video, id, update]);

  const handleDelete = useCallback(() => {
    Alert.alert('Eliminar', `¿Eliminar "${video?.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await storage.deleteFile(video!.originalUri);
        if (video!.thumbUri) await storage.deleteFile(video!.thumbUri);
        await remove(id!);
        router.back();
      }},
    ]);
  }, [video, id, remove]);

  const handleShare = useCallback(async () => {
    if (!video) return;
    try {
      await storage.shareFile(video.originalUri, video.name);
    } catch {
      Alert.alert('Compartir', 'No se pudo compartir.');
    }
  }, [video]);

  const handleSaveTags = useCallback(async (tags: string[]) => {
    if (!video) return;
    await update(id!, { tags });
  }, [video, id, update]);

  if (!video) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 80 }}>
          Video no encontrado
        </Text>
      </View>
    );
  }

  const displayUri = storage.getDisplayUri(video.originalUri);

  return (
    <View style={styles.container}>
      <Pressable style={styles.videoWrap} onPress={() => setUiVisible(!uiVisible)}>
        <video
          ref={videoRef}
          src={displayUri}
          controls
          style={styles.video}
          autoPlay
        />
      </Pressable>

      {uiVisible && (
        <>
          <View style={styles.topBar}>
            <Pressable onPress={() => router.back()}>
              <Text style={styles.closeBtn}>✕</Text>
            </Pressable>
            <Text style={styles.counter} numberOfLines={1}>
              {index + 1} / {videos.length}
            </Text>
            <Text style={styles.filename} numberOfLines={1}>{video.name}</Text>
          </View>

          <View style={styles.bottomBar}>
            <View style={styles.navRow}>
              {prevId ? (
                <Pressable onPress={() => (router as any).replace(`/video/${prevId}`)}>
                  <Text style={styles.navBtn}>‹ Anterior</Text>
                </Pressable>
              ) : <View />}
              {nextId ? (
                <Pressable onPress={() => (router as any).replace(`/video/${nextId}`)}>
                  <Text style={styles.navBtn}>Siguiente ›</Text>
                </Pressable>
              ) : <View />}
            </View>
            {video.tags && video.tags.length > 0 && (
              <View style={styles.tagsRow}>
                {video.tags.map((t) => (
                  <View key={t} style={styles.tagChip}>
                    <Text style={styles.tagLabel}>{t}</Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.actionRow}>
              <Pressable style={styles.actionBtn} onPress={toggleFav}>
                <Text style={[styles.actionIcon, video.fav && { color: '#E0409A' }]}>
                  {video.fav ? '♥' : '♡'}
                </Text>
              </Pressable>
              <Pressable style={styles.actionBtn} onPress={() => setTagModalVisible(true)}>
                <Text style={styles.actionIcon}>#</Text>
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
        currentTags={video.tags || []}
        allUsedTags={allUsedTags}
        onSave={handleSaveTags}
        onClose={() => setTagModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#08050E' },
  videoWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  video: { width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%' },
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
