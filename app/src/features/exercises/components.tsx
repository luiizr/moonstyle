import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ExerciseItem } from '@/features/exercises/api';
import { cardShadow, type, useTheme } from '@/theme';

// Filtro por equipamento: pílulas roláveis, a escolhida em preto.
export function EquipmentChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {[{ value: '', label: 'Todos' }, ...options].map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value || 'todos'}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[
              styles.chip,
              on ? { backgroundColor: t.ink, borderColor: t.ink } : { backgroundColor: t.surface, borderColor: t.line },
            ]}>
            <Text style={[type.labelLg, { color: on ? t.bg : t.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function ExerciseRow({ item }: { item: ExerciseItem }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/exercicio/${item.slug}` as Href)}
      style={[styles.row, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <View style={[styles.thumb, { backgroundColor: t.surfaceAlt }]}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <MaterialIcons name="fitness-center" size={22} color={t.subtle} />
        )}
      </View>
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
          {item.name}
        </Text>
        <Text numberOfLines={1} style={[type.bodyMd, { color: t.muted, marginTop: 2 }]}>
          {[item.equipmentName, item.primaryName].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <MaterialIcons name="chevron-right" size={22} color={t.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  chips: { gap: 8, paddingHorizontal: 16 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, borderWidth: 1, borderRadius: 12, padding: 12 },
  thumb: { width: 56, height: 56, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
