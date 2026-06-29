import { useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, Pressable, Image,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAlbums } from '../../src/store/useAlbums';
import { usePhotos } from '../../src/store/usePhotos';
import { useVideos } from '../../src/store/useVideos';
import { storage } from '../../src/storage';

const NUM_COLS = 3;
const SPACING = 2;

export default function AlbumScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const albums = useAlbums((s) => s.albums);
  const photos = usePhotos((s) => s.photos);
  const videos = useVideos((s) => s.videos);
  const { width } = useWindowDimensions();
  const itemSize = (width - SPACING * (NUM_COLS + 1)) / NUM_COLS;

  const album = albums.find((a) => a.id === id);
  const albumPhotos = photos.filter((p) => album?.photoIds?.includes(p.id));
  const albumVideos = videos.filter((v) => album?.videoIds?.includes(v.id));
  const items = [...albumPhotos, ...albumVideos];

  const renderItem = useCallback(({ item }: any) => (
    <View style={[styles.thumb, { width: itemSize, height: itemSize }]}>
      <Image source={{ uri: storage.getDisplayUri(item.thumbUri) }} style={styles.thumbImg} />
    </View>
  ), [itemSize]);

  if (!album) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Álbum no encontrado</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Volver</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{album.name}</Text>
        <Text style={styles.count}>{items.length}</Text>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={NUM_COLS}
        contentContainerStyle={{ padding: SPACING }}
        columnWrapperStyle={{ gap: SPACING }}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>Álbum vacío</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E0A14' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12,
  },
  backBtn: { color: '#E0409A', fontSize: 15, fontWeight: '500' },
  title: { fontFamily: 'Playfair Display', fontSize: 22, fontWeight: '700', color: '#F0EAF8', flex: 1 },
  count: { fontSize: 12, color: 'rgba(240,234,248,0.45)' },
  thumb: { borderRadius: 4, overflow: 'hidden', marginBottom: SPACING },
  thumbImg: { width: '100%', height: '100%' },
  empty: { color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 60, fontSize: 15 },
});
