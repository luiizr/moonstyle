import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBar } from '@/components/top-bar';
import { useExercises, useMuscles } from '@/features/exercises/api';
import { EquipmentChips, ExerciseRow } from '@/features/exercises/components';
import { cardShadow, type, useTheme } from '@/theme';

export default function MuscleList() {
  const t = useTheme();
  const { musculo } = useLocalSearchParams<{ musculo: string }>();
  const muscles = useMuscles();
  const m = muscles.data?.find((x) => x.slug === musculo);
  const [equipment, setEquipment] = useState('');
  const all = useExercises({ muscle: musculo });
  const list = useExercises({ muscle: musculo, equipment });
  // Só mostra os equipamentos que aparecem neste músculo.
  const used = new Set(all.data?.items.map((x) => x.equipment));
  const options = Object.entries(all.data?.equipment ?? {})
    .filter(([k]) => used.has(k))
    .map(([value, label]) => ({ value, label }));
  const count = all.data?.items.length ?? m?.count;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <TopBar title={m?.name ?? ''} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
          <View style={styles.flex}>
            <Text style={[type.headlineLgMobile, { color: t.ink }]}>{m?.name}</Text>
            {count != null ? (
              <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>
                {count} {count === 1 ? 'exercício' : 'exercícios'}
              </Text>
            ) : null}
          </View>
          <View style={[styles.heroImg, { backgroundColor: t.surfaceLow, borderColor: t.line }]}>
            {m?.image ? (
              <Image source={{ uri: m.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : (
              <MaterialIcons name="accessibility-new" size={32} color={t.subtle} />
            )}
          </View>
        </View>
        {options.length > 1 ? <EquipmentChips options={options} value={equipment} onChange={setEquipment} /> : null}
        <View style={styles.list}>
          {list.isPending ? <ActivityIndicator color={t.muted} /> : null}
          {list.data?.items.map((x) => (
            <ExerciseRow key={x.slug} item={x} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  content: { paddingTop: 8, paddingBottom: 32, gap: 20 },
  hero: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  heroImg: {
    width: 96,
    height: 96,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: 16, gap: 12 },
});
