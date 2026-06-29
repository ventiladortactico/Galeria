import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { usePhotos } from '../src/store/usePhotos';
import { useVideos } from '../src/store/useVideos';
import { useAlbums } from '../src/store/useAlbums';
import { View, StyleSheet } from 'react-native';

export default function RootLayout() {
  const loadPhotos = usePhotos((s) => s.load);
  const loadVideos = useVideos((s) => s.load);
  const loadAlbums = useAlbums((s) => s.load);

  useEffect(() => {
    Promise.all([loadPhotos(), loadVideos(), loadAlbums()]);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0E0A14' },
          animation: 'slide_from_right',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E0A14' },
});
