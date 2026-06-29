import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, Image, Animated,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { usePhotos } from '../../src/store/usePhotos';
import { storage } from '../../src/storage';

const SPEEDS = [
  { label: 'Rápido (2s)', value: 2000 },
  { label: 'Normal (4s)', value: 4000 },
  { label: 'Lento (7s)', value: 7000 },
];

export default function SlideshowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const photos = usePhotos((s) => s.photos);
  const [playing, setPlaying] = useState(true);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [index, setIndex] = useState(0);
  const barAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressRef = useRef(0);

  const startIdx = useMemo(() => {
    const found = photos.findIndex((p) => p.id === id);
    return found >= 0 ? found : 0;
  }, [photos, id]);

  useEffect(() => {
    setIndex(startIdx);
  }, [startIdx]);

  const schedule = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const speed = SPEEDS[speedIdx].value;
    progressRef.current = 0;
    barAnim.setValue(0);
    Animated.timing(barAnim, {
      toValue: 1,
      duration: speed,
      useNativeDriver: false,
    }).start();
    timerRef.current = setTimeout(() => {
      setIndex((prev) => (prev + 1) % photos.length);
    }, speed);
  }, [speedIdx, photos.length, barAnim]);

  useEffect(() => {
    if (playing && photos.length > 1) {
      schedule();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [playing, index, schedule, photos.length]);

  const goTo = useCallback((dir: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIndex((prev) => (prev + dir + photos.length) % photos.length);
  }, [photos.length]);

  const togglePlay = useCallback(() => {
    setPlaying((prev) => !prev);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!playing) {
      barAnim.setValue(0);
    }
  }, [playing, barAnim]);

  const current = photos[index];
  if (!current) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 80 }}>
          Sin fotos para slideshow
        </Text>
        <Pressable style={{ alignItems: 'center', marginTop: 16 }} onPress={() => router.back()}>
          <Text style={{ color: '#E0409A', fontSize: 15 }}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: storage.getDisplayUri(current.originalUri) }}
        style={styles.image}
        resizeMode="contain"
      />

      <View style={styles.topBar}>
        <Text style={styles.counter}>
          {index + 1} / {photos.length}
        </Text>
        <View style={styles.topRight}>
          {SPEEDS.map((s, i) => (
            <Pressable
              key={s.label}
              style={[styles.speedBtn, speedIdx === i && styles.speedBtnActive]}
              onPress={() => setSpeedIdx(i)}
            >
              <Text style={[styles.speedLabel, speedIdx === i && styles.speedLabelActive]}>
                {s.label.split(' ')[0]}
              </Text>
            </Pressable>
          ))}
          <Pressable style={styles.closeX} onPress={() => router.back()}>
            <Text style={{ color: '#F0EAF8', fontSize: 18 }}>✕</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.bottomBar}>
        <View style={styles.controls}>
          <Pressable style={styles.ctrlBtn} onPress={() => goTo(-1)}>
            <Text style={styles.ctrlIcon}>‹</Text>
          </Pressable>
          <Pressable style={styles.playBtn} onPress={togglePlay}>
            <Text style={styles.playIcon}>{playing ? '⏸' : '▶'}</Text>
          </Pressable>
          <Pressable style={styles.ctrlBtn} onPress={() => goTo(1)}>
            <Text style={styles.ctrlIcon}>›</Text>
          </Pressable>
        </View>
        <View style={styles.progressWrap}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: barAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  image: { flex: 1, width: '100%', height: '100%' },
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 52, paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  counter: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  speedBtn: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  speedBtnActive: { backgroundColor: '#C0267A' },
  speedLabel: { fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  speedLabelActive: { color: '#fff', fontWeight: '600' },
  closeX: { padding: 4, marginLeft: 8 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16, paddingBottom: 32, paddingTop: 12,
  },
  controls: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginBottom: 12,
  },
  ctrlBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  ctrlIcon: { fontSize: 24, color: '#F0EAF8' },
  playBtn: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(192,38,122,0.8)',
    justifyContent: 'center', alignItems: 'center',
  },
  playIcon: { fontSize: 22, color: '#fff' },
  progressWrap: {
    height: 3, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 99, overflow: 'hidden',
  },
  progressBar: { height: '100%', backgroundColor: '#E0409A', borderRadius: 99 },
});
