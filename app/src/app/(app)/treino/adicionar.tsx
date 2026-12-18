import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { useExerciseSearch } from '@/features/workout/api';
import { PickedExercise, useWorkoutStore } from '@/features/workout/store';
import { type, useTheme } from '@/theme';

// Escolhe exercícios da biblioteca para o treino em andamento ou para a rotina que está sendo montada.
export default function AddExercises() {
  const t = useTheme();
  const { alvo } = useLocalSearchParams<{ alvo?: string }>();
  const addExercises = useWorkoutStore((s) => s.addExercises);
  const addToDraft = useWorkoutStore((s) => s.addToDraft);
  const [q, setQ] = useState('');
  const query = useDeferredValue(q.trim());
  const search = useExerciseSearch(query);
  const [picked, setPicked] = useState<PickedExercise[]>([]);
  const items = search.data?.items ?? [];
  const custom = q.trim().length >= 3 && !items.some((x) => x.name.toLowerCase() === q.trim().toLowerCase());

  const toggle = (p: PickedExercise) =>
    setPicked((list) => (list.some((x) => x.name === p.name) ? list.filter((x) => x.name !== p.name) : [...list, p]));

  const confirm = () => {
    if (alvo === 'rotina') addToDraft(picked);
    else addExercises(picked);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => router.back()}
          style={styles.iconBtn}>
          <MaterialIcons name="arrow-back" size={22} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineSm, { color: t.ink }]}>Adicionar exercícios</Text>
        <View style={styles.iconBtn} />
      </View>
      <View style={[styles.search, { backgroundColor: t.surface, borderColor: t.hairline }]}>
        <MaterialIcons name="search" size={20} color={t.subtle} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Buscar exercício"
          placeholderTextColor={t.subtle}
          autoFocus
          style={[type.bodyLg, styles.searchInput, { color: t.ink }]}
        />
      </View>
      <FlatList
        data={items}
        keyExtractor={(x) => x.slug}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          custom ? (
            <Row
              t={t}
              title={`Usar "${q.trim()}"`}
              subtitle="Exercício que não está na biblioteca"
              image={null}
              on={picked.some((x) => x.name === q.trim())}
              onPress={() => toggle({ name: q.trim(), muscle: null, image: null })}
            />
          ) : undefined
        }
        ListEmptyComponent={search.isPending ? <ActivityIndicator style={{ marginTop: 24 }} color={t.muted} /> : undefined}
        renderItem={({ item }) => (
          <Row
            t={t}
            title={item.name}
            subtitle={[item.primaryName, item.equipmentName].filter(Boolean).join(' · ')}
            image={item.image}
            on={picked.some((x) => x.name === item.name)}
            onPress={() => toggle({ name: item.name, muscle: item.primaryName, image: item.image })}
          />
        )}
      />
      <View style={styles.bottom}>
        <Button
          title={
            picked.length
              ? `Adicionar ${picked.length} ${picked.length === 1 ? 'exercício' : 'exercícios'}`
              : 'Adicionar'
          }
          onPress={confirm}
          disabled={!picked.length}
        />
      </View>
    </SafeAreaView>
  );
}

function Row({
  t,
  title,
  subtitle,
  image,
  on,
  onPress,
}: {
  t: ReturnType<typeof useTheme>;
  title: string;
  subtitle: string;
  image: string | null;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[styles.row, { backgroundColor: t.surface, borderColor: on ? t.ink : t.line, borderWidth: on ? 1.5 : 1 }]}>
      <View style={[styles.thumb, { backgroundColor: t.surfaceAlt }]}>
        {image ? (
          <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <MaterialIcons name="fitness-center" size={20} color={t.subtle} />
        )}
      </View>
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[type.bodyMd, { color: t.muted }]}>
          {subtitle}
        </Text>
      </View>
      <View style={[styles.check, on ? { backgroundColor: t.gold } : { borderWidth: 1.5, borderColor: t.hairline }]}>
        {on ? <MaterialIcons name="check" size={16} color="#1B1C1A" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
  list: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, padding: 12 },
  thumb: { width: 48, height: 48, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  bottom: { padding: 16 },
});
