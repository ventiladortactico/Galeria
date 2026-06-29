import { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Pressable, Image,
  TextInput, Modal, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useAlbums } from '../../src/store/useAlbums';
import { usePhotos } from '../../src/store/usePhotos';
import { storage } from '../../src/storage';
import type { Album } from '../../src/db/database';

export default function AlbumsScreen() {
  const { albums, add, remove } = useAlbums();
  const photos = usePhotos((s) => s.photos);
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await add({
      id: crypto.randomUUID?.() || `${Date.now()}`,
      name: newName.trim(),
      desc: '', coverPhotoId: null,
      photoIds: [], videoIds: [], sortOrder: 0,
      createdAt: Date.now(),
    });
    setNewName('');
    setModalVisible(false);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Eliminar álbum', `¿Eliminar "${name}"? Las fotos no se borrarán.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => remove(id) },
    ]);
  };

  const getCover = (album: Album) => {
    const firstPhotoId = album.photoIds?.[0];
    if (!firstPhotoId) return null;
    const photo = photos.find((p) => p.id === firstPhotoId);
    return photo?.thumbUri || null;
  };

  const renderAlbum = ({ item }: { item: Album }) => (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/album/${item.id}`)}
      onLongPress={() => handleDelete(item.id, item.name)}
    >
      <View style={styles.cover}>
        {getCover(item) ? (
          <Image source={{ uri: storage.getDisplayUri(getCover(item)!) }} style={styles.coverImg} />
        ) : (
          <Text style={styles.coverPlaceholder}>◫</Text>
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardCount}>
          {(item.photoIds?.length || 0) + (item.videoIds?.length || 0)} elementos
        </Text>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Álbumes</Text>
        <Pressable style={styles.createBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.createBtnText}>+ Nuevo</Text>
        </Pressable>
      </View>

      <FlatList
        data={albums}
        keyExtractor={(a) => a.id}
        numColumns={2}
        contentContainerStyle={{ padding: 12 }}
        columnWrapperStyle={{ gap: 12 }}
        renderItem={renderAlbum}
        ListEmptyComponent={
          <Text style={styles.empty}>Sin álbumes aún</Text>
        }
      />

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Nuevo álbum</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre del álbum"
              placeholderTextColor="rgba(240,234,248,0.45)"
              value={newName}
              onChangeText={setNewName}
              autoFocus
              maxLength={40}
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.confirmBtn, !newName.trim() && { opacity: 0.4 }]}
                disabled={!newName.trim()}
                onPress={handleCreate}
              >
                <Text style={styles.confirmBtnText}>Crear</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  createBtn: { backgroundColor: '#C0267A', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99 },
  createBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  card: {
    flex: 1, backgroundColor: '#1C1228', borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 12,
  },
  cover: { width: '100%', height: 140, justifyContent: 'center', alignItems: 'center' },
  coverImg: { width: '100%', height: '100%' },
  coverPlaceholder: { fontSize: 32, color: '#C0267A', opacity: 0.3 },
  info: { padding: 10 },
  cardTitle: { fontSize: 14, fontWeight: '500', color: '#F0EAF8', marginBottom: 2 },
  cardCount: { fontSize: 11, color: 'rgba(240,234,248,0.45)' },
  empty: { color: 'rgba(240,234,248,0.45)', textAlign: 'center', marginTop: 60, fontSize: 15 },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(8,5,14,0.75)', justifyContent: 'center',
    alignItems: 'center', padding: 20,
  },
  modalBox: {
    backgroundColor: '#140D1E', borderRadius: 20, padding: 24, width: '100%', maxWidth: 400,
    borderWidth: 1, borderColor: 'rgba(192,38,122,0.3)',
  },
  modalTitle: { fontFamily: 'Playfair Display', fontSize: 20, fontWeight: '700', color: '#F0EAF8', marginBottom: 16 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8, padding: 12, color: '#F0EAF8', fontSize: 14, marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  cancelBtn: { paddingVertical: 9, paddingHorizontal: 18 },
  cancelBtnText: { color: 'rgba(240,234,248,0.45)', fontSize: 13 },
  confirmBtn: { backgroundColor: '#C0267A', paddingVertical: 9, paddingHorizontal: 22, borderRadius: 8 },
  confirmBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
