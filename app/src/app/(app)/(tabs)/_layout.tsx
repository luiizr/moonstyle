import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';

import { useTheme } from '@/theme';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.ink,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.bg, borderTopColor: t.line },
        tabBarLabelStyle: { fontSize: 10 },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', tabBarIcon: ({ color }) => <Feather name="home" size={21} color={String(color)} /> }}
      />
      <Tabs.Screen
        name="treinos"
        options={{
          title: 'Treinos',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="dumbbell" size={22} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="exercicios"
        options={{ title: 'Exercícios', tabBarIcon: ({ color }) => <Feather name="list" size={21} color={String(color)} /> }}
      />
      <Tabs.Screen
        name="grupos"
        options={{ title: 'Grupos', tabBarIcon: ({ color }) => <Feather name="users" size={21} color={String(color)} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Feather name="user" size={21} color={String(color)} /> }}
      />
    </Tabs>
  );
}
