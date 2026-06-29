import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { usePhotos } from '../../src/store/usePhotos';
import { useVideos } from '../../src/store/useVideos';
import { useAlbums } from '../../src/store/useAlbums';

export default function SettingsScreen() {
  const photos = usePhotos((s) => s.photos);
  const videos = useVideos((s) => s.videos);
  const albums = useAlbums((s) => s.albums);

  const totalBytes = [...photos, ...videos].reduce((s, i) => s + (i.size || 0), 0);
  const formatBytes = (b: number) => {
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 56 }}>
      <Text style={styles.title}>Ajustes</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Almacenamiento</Text>
        <Text style={styles.stat}>{photos.length + videos.length} archivos</Text>
        <Text style={styles.stat}>{formatBytes(totalBytes)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Biblioteca</Text>
        <Text style={styles.stat}>{photos.length} fotos</Text>
        <Text style={styles.stat}>{videos.length} videos</Text>
        <Text style={styles.stat}>{albums.length} álbumes</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sync (Firestore)</Text>
        <Text style={styles.stat}>Próximamente: inicio de sesión con Google</Text>
        <Text style={styles.stat}>y sincronización automática entre dispositivos.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Acerca de</Text>
        <Text style={styles.stat}>GaleriaPro v4.0.0</Text>
        <Text style={styles.stat}>React Native / Expo</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E0A14' },
  title: { fontFamily: 'Playfair Display', fontSize: 28, fontWeight: '700', color: '#F0EAF8', marginBottom: 20 },
  card: {
    backgroundColor: '#1C1228', borderRadius: 14, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#E0409A', marginBottom: 8 },
  stat: { fontSize: 13, color: 'rgba(240,234,248,0.65)', marginBottom: 4, lineHeight: 20 },
});
