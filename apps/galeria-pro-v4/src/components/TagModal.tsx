import { useState, useCallback } from 'react';
import {
  View, Text, Modal, StyleSheet, Pressable, TextInput, ScrollView,
} from 'react-native';

interface TagModalProps {
  visible: boolean;
  currentTags: string[];
  allUsedTags: string[];
  onSave: (tags: string[]) => void;
  onClose: () => void;
}

export function TagModal({ visible, currentTags, allUsedTags, onSave, onClose }: TagModalProps) {
  const [tags, setTags] = useState<string[]>([...currentTags]);
  const [input, setInput] = useState('');

  const addTag = useCallback(() => {
    const val = input.trim().replace(/[<>"']/g, '');
    if (!val || tags.includes(val)) return;
    setTags((prev) => [...prev, val]);
    setInput('');
  }, [input, tags]);

  const removeTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const suggestions = allUsedTags.filter((t) => !tags.includes(t));

  const handleSave = useCallback(() => {
    onSave(tags);
    onClose();
  }, [tags, onSave, onClose]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>Etiquetas</Text>

          <View style={styles.currentWrap}>
            {tags.length === 0 && (
              <Text style={styles.emptyText}>Sin etiquetas</Text>
            )}
            {tags.map((t) => (
              <View key={t} style={styles.tagChip}>
                <Text style={styles.tagLabel}>{t}</Text>
                <Pressable onPress={() => removeTag(t)} style={styles.removeBtn}>
                  <Text style={styles.removeIcon}>×</Text>
                </Pressable>
              </View>
            ))}
          </View>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Agregar etiqueta..."
              placeholderTextColor="rgba(240,234,248,0.35)"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={addTag}
              returnKeyType="done"
              maxLength={30}
            />
            <Pressable style={[styles.addBtn, !input.trim() && { opacity: 0.4 }]} onPress={addTag} disabled={!input.trim()}>
              <Text style={styles.addBtnText}>+</Text>
            </Pressable>
          </View>

          {suggestions.length > 0 && (
            <>
              <Text style={styles.suggestTitle}>Usadas</Text>
              <ScrollView horizontal style={styles.suggestList}>
                {suggestions.map((t) => (
                  <Pressable
                    key={t}
                    style={styles.suggestChip}
                    onPress={() => {
                      setTags((prev) => [...prev, t]);
                    }}
                  >
                    <Text style={styles.suggestLabel}>{t}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}

          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Guardar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(8,5,14,0.75)', justifyContent: 'center',
    alignItems: 'center', padding: 20,
  },
  box: {
    backgroundColor: '#140D1E', borderRadius: 20, padding: 24, width: '100%',
    maxWidth: 400, borderWidth: 1, borderColor: 'rgba(192,38,122,0.3)',
  },
  title: { fontFamily: 'Playfair Display', fontSize: 20, fontWeight: '700', color: '#F0EAF8', marginBottom: 16 },
  currentWrap: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16,
    minHeight: 40, padding: 8, backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 10,
  },
  emptyText: { color: 'rgba(240,234,248,0.3)', fontSize: 13 },
  tagChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(192,38,122,0.2)',
    borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: 'rgba(192,38,122,0.3)',
  },
  tagLabel: { fontSize: 12, color: '#E0409A', fontWeight: '500' },
  removeBtn: { marginLeft: 6, width: 16, height: 16, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  removeIcon: { fontSize: 12, color: '#F0EAF8', lineHeight: 14 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)', borderRadius: 8, padding: 10,
    color: '#F0EAF8', fontSize: 14,
  },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#C0267A', justifyContent: 'center', alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  suggestTitle: { fontSize: 12, color: 'rgba(240,234,248,0.4)', marginBottom: 8 },
  suggestList: { flexDirection: 'row', marginBottom: 16 },
  suggestChip: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 99,
    paddingHorizontal: 12, paddingVertical: 6, marginRight: 8,
  },
  suggestLabel: { fontSize: 12, color: 'rgba(240,234,248,0.65)' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
  cancelBtn: { paddingVertical: 9, paddingHorizontal: 18 },
  cancelBtnText: { color: 'rgba(240,234,248,0.45)', fontSize: 13 },
  saveBtn: { backgroundColor: '#C0267A', paddingVertical: 9, paddingHorizontal: 22, borderRadius: 8 },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
