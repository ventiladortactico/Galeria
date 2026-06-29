import { Pressable, Text, StyleSheet } from 'react-native';

interface TagChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  removable?: boolean;
  onRemove?: () => void;
}

export function TagChip({ label, selected, onPress, removable, onRemove }: TagChipProps) {
  return (
    <Pressable style={[styles.chip, selected && styles.selected]} onPress={onPress}>
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
      {removable && (
        <Pressable onPress={onRemove} style={styles.remove}>
          <Text style={styles.removeIcon}>×</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6,
  },
  selected: { backgroundColor: '#C0267A' },
  label: { fontSize: 12, color: 'rgba(240,234,248,0.65)' },
  selectedLabel: { color: '#fff', fontWeight: '600' },
  remove: { marginLeft: 6, width: 16, height: 16, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  removeIcon: { fontSize: 12, color: '#F0EAF8', lineHeight: 14 },
});
