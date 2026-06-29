import { memo, useCallback } from 'react';
import { Pressable, Image, StyleSheet, Text, View, Alert } from 'react-native';
import { router } from 'expo-router';
import { storage } from '../storage';

interface PhotoCardProps {
  id: string;
  uri: string;
  size?: number;
  fav?: boolean;
  label?: string;
  isVideo?: boolean;
  onFavToggle?: (id: string) => void;
  onShare?: (id: string) => void;
  onDelete?: (id: string) => void;
}

function PhotoCardInner({
  id, uri, size, fav, label, isVideo,
  onFavToggle, onShare, onDelete,
}: PhotoCardProps) {
  const handlePress = useCallback(() => {
    (router as any).push(isVideo ? `/video/${id}` : `/photo/${id}`);
  }, [id, isVideo]);

  const handleFav = useCallback((e: any) => {
    e.stopPropagation?.();
    onFavToggle?.(id);
  }, [id, onFavToggle]);

  const handleShare = useCallback((e: any) => {
    e.stopPropagation?.();
    onShare?.(id);
  }, [id, onShare]);

  const handleDelete = useCallback((e: any) => {
    e.stopPropagation?.();
    Alert.alert('Eliminar', '¿Eliminar este elemento?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => onDelete?.(id) },
    ]);
  }, [id, onDelete]);

  return (
    <Pressable
      style={[styles.card, { width: size, height: size }]}
      onPress={handlePress}
    >
      <Image source={{ uri: storage.getDisplayUri(uri) }} style={styles.img} />
      {isVideo && <Text style={styles.playIcon}>▶</Text>}
      {fav && <Text style={styles.favBadge}>♥</Text>}
      {label != null && <Text style={styles.label}>{label}</Text>}
      <View style={styles.overlay}>
        {onFavToggle && (
          <Pressable style={styles.actionBtn} onPress={handleFav}>
            <Text style={[styles.actionIcon, fav && { color: '#E0409A' }]}>
              {fav ? '♥' : '♡'}
            </Text>
          </Pressable>
        )}
        {onShare && (
          <Pressable style={styles.actionBtn} onPress={handleShare}>
            <Text style={styles.actionIcon}>↗</Text>
          </Pressable>
        )}
        {onDelete && (
          <Pressable style={styles.actionBtn} onPress={handleDelete}>
            <Text style={styles.actionIcon}>🗑</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

export const PhotoCard = memo(PhotoCardInner);

const styles = StyleSheet.create({
  card: { borderRadius: 4, overflow: 'hidden' },
  img: { width: '100%', height: '100%', backgroundColor: '#1C1228' },
  favBadge: { position: 'absolute', top: 4, left: 4, fontSize: 14, color: '#E0409A' },
  playIcon: {
    position: 'absolute', alignSelf: 'center', top: '40%',
    fontSize: 24, color: '#fff', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4,
  },
  label: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)', color: '#F0EAF8',
    fontSize: 11, paddingHorizontal: 6, paddingVertical: 3,
  },
  overlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'center', gap: 4,
    paddingVertical: 6, backgroundColor: 'rgba(8,5,14,0.75)',
  },
  actionBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  actionIcon: { fontSize: 14, color: '#F0EAF8' },
});
