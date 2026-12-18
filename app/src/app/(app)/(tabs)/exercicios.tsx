import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { useExercises, useMuscles } from '@/features/exercises/api';
import { EquipmentChips, ExerciseRow } from '@/features/exercises/components';
import { cardShadow, type, useTheme } from '@/theme';

export default function Exercicios() {
  const t = useTheme();
  const [q, setQ] = useState('');
  const [equipment, setEquipment] = useState('');
  const query = useDeferredValue(q.trim());
  const muscles = useMuscles();
  const filtering = query.length > 0 || equipment !== '';
  const list = useExercises({ q: query, equipment });
  const options = Object.entries(list.data?.equipment ?? {}).map(([value, label]) => ({ value, label }));

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top']}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[type.headlineLgMobile, styles.pad, { color: t.ink }]}>Exercícios</Text>
        <View style={[styles.search, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
          <MaterialIcons name="search" size={20} color={t.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Buscar exercício"
            placeholderTextColor={t.muted}
            style={[type.bodyMd, styles.searchInput, { color: t.ink }]}
          />
          {q ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              onPress={() => setQ('')}
              hitSlop={8}>
              <MaterialIcons name="close" size={18} color={t.muted} />
            </Pressable>
          ) : null}
        </View>
        <EquipmentChips options={options} value={equipment} onChange={setEquipment} />

        {filtering ? (
          <View style={[styles.pad, { gap: 12 }]}>
            {list.isPending ? <ActivityIndicator color={t.muted} /> : null}
            {list.data?.items.map((x) => (
              <ExerciseRow key={x.slug} item={x} />
            ))}
            {list.data && !list.data.items.length ? (
              <Text style={[type.bodyMd, { color: t.muted, textAlign: 'center', marginTop: 16 }]}>
                Nenhum exercício encontrado.
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={[styles.pad, { gap: 16 }]}>
            <Text style={[type.headlineSm, { color: t.ink }]}>Por músculo</Text>
            {muscles.isPending ? <ActivityIndicator color={t.muted} /> : null}
            {muscles.isError ? <Text style={[type.bodyMd, { color: t.danger }]}>{muscles.error.message}</Text> : null}
            <View style={styles.grid}>
              {muscles.data?.map((m) => (
                <Pressable
                  key={m.slug}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.name}, ${m.count} exercícios`}
                  onPress={() => router.push(`/exercicios/${m.slug}` as Href)}
                  style={[styles.tile, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
                  <View style={styles.tileImg}>
                    {m.image ? (
                      <Image
                        source={{ uri: m.image }}
                        style={[styles.tileInner, { backgroundColor: t.surfaceLow }]}
                        contentFit="cover"
                      />
                    ) : (
                      <MaterialIcons name="accessibility-new" size={36} color={t.subtle} />
                    )}
                  </View>
                  <View style={[styles.tileFoot, { borderTopColor: t.line }]}>
                    <Text numberOfLines={1} style={[type.titleMd, styles.flex, { color: t.ink }]}>
                      {m.name}
                    </Text>
                    <Text style={[type.labelSm, { color: t.muted }]}>{m.count}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  pad: { paddingHorizontal: 16 },
  content: { paddingTop: 8, paddingBottom: 32, gap: 20 },
  search: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  tile: { width: '47%', flexGrow: 1, borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  tileImg: { height: 112, padding: 8, alignItems: 'center', justifyContent: 'center' },
  tileInner: { width: '100%', height: '100%', borderRadius: 4 },
  tileFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
});
