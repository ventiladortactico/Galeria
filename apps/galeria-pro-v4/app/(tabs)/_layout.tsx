import { Tabs } from 'expo-router';
import { Text } from 'react-native';

const TABS = [
  { name: 'index', label: 'Fotos', icon: '🖼' },
  { name: 'albums', label: 'Álbumes', icon: '📁' },
  { name: 'videos', label: 'Videos', icon: '▶' },
  { name: 'settings', label: 'Ajustes', icon: '⚙' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#12101A',
          borderTopColor: 'rgba(255,255,255,0.06)',
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#E0409A',
        tabBarInactiveTintColor: 'rgba(240,234,248,0.35)',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            tabBarLabel: tab.label,
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 18, color }}>{tab.icon}</Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
