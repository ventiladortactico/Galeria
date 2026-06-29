import { Pressable, Text, StyleSheet } from 'react-native';

interface FavButtonProps {
  active: boolean;
  onToggle: () => void;
  size?: number;
}

export function FavButton({ active, onToggle, size = 44 }: FavButtonProps) {
  return (
    <Pressable
      style={[styles.btn, { width: size, height: size, borderRadius: size / 2 }]}
      onPress={onToggle}
    >
      <Text style={[styles.icon, active && styles.active]}>
        {active ? '♥' : '♡'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  icon: { fontSize: 18, color: '#F0EAF8' },
  active: { color: '#E0409A' },
});
