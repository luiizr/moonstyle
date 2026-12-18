import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { Href, Redirect, router } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { useDeleteRoutine, useSaveRoutine } from '@/features/workout/api';
import { useWorkoutStore } from '@/features/workout/store';
import { cardShadow, type, useTheme } from '@/theme';

// Monta ou edita uma rotina: nome, exercícios, séries e repetições.
export default function RoutineEditor() {
  const t = useTheme();
  const draft = useWorkoutStore((s) => s.draft);
  const setDraft = useWorkoutStore((s) => s.setDraft);
  const save = useSaveRoutine();
  const remove = useDeleteRoutine();

  if (!draft) return <Redirect href={'/treinos' as Href} />;

  const update = (i: number, patch: Partial<(typeof draft.exercises)[number]>) =>
    setDraft({ ...draft, exercises: draft.exercises.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  const move = (i: number, d: number) => {
    const list = [...draft.exercises];
    const [x] = list.splice(i, 1);
    list.splice(Math.max(0, Math.min(list.length, i + d)), 0, x);
    setDraft({ ...draft, exercises: list });
  };
  const canSave = draft.name.trim().length > 0 && draft.exercises.length > 0;

  const submit = () =>
    save.mutate(
      {
        id: draft.id,
        name: draft.name.trim(),
        exercises: draft.exercises.map((e) => ({ name: e.name, muscle: e.muscle, sets: e.sets, reps: e.reps || '10' })),
      },
      {
        onSuccess: () => {
          setDraft(null);
          router.back();
        },
      },
    );

  const destroy = () => {
    const go = () =>
      remove.mutate(draft.id!, {
        onSuccess: () => {
          setDraft(null);
          router.back();
        },
      });
    if (Platform.OS === 'web') {
      if (window.confirm('Excluir esta rotina?')) go();
      return;
    }
    Alert.alert('Excluir esta rotina?', undefined, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => {
            setDraft(null);
            router.back();
          }}
          style={styles.iconBtn}>
          <MaterialIcons name="arrow-back" size={22} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineSm, { color: t.ink }]}>{draft.id ? 'Editar rotina' : 'Nova rotina'}</Text>
        {draft.id ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Excluir rotina"
            onPress={destroy}
            style={styles.iconBtn}>
            <MaterialIcons name="delete-outline" size={22} color={t.danger} />
          </Pressable>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
          <Text style={[type.labelLg, { color: t.ink, marginBottom: 4 }]}>Nome da rotina</Text>
          <TextInput
            value={draft.name}
            onChangeText={(name) => setDraft({ ...draft, name })}
            placeholder="Ex.: Treino A · Peito e tríceps"
            placeholderTextColor={t.subtle}
            maxLength={60}
            style={[type.headlineSm, styles.name, { color: t.ink, borderColor: t.hairline }]}
          />
        </View>

        {draft.exercises.map((e, i) => (
          <View
            key={`${e.name}-${i}`}
            style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <View style={styles.exHead}>
              <View style={[styles.thumb, { backgroundColor: t.surfaceAlt }]}>
                {e.image ? (
                  <Image source={{ uri: e.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                ) : (
                  <MaterialIcons name="fitness-center" size={20} color={t.subtle} />
                )}
              </View>
              <View style={styles.flex}>
                <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
                  {e.name}
                </Text>
                {e.muscle ? <Text style={[type.labelSm, { color: t.subtle }]}>{e.muscle}</Text> : null}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Subir" onPress={() => move(i, -1)} hitSlop={6}>
                <MaterialIcons name="keyboard-arrow-up" size={22} color={i === 0 ? t.hairline : t.muted} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Descer" onPress={() => move(i, 1)} hitSlop={6}>
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={22}
                  color={i === draft.exercises.length - 1 ? t.hairline : t.muted}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Remover exercício"
                onPress={() => setDraft({ ...draft, exercises: draft.exercises.filter((_, j) => j !== i) })}
                hitSlop={6}>
                <MaterialIcons name="close" size={20} color={t.muted} />
              </Pressable>
            </View>
            <View style={styles.planRow}>
              <View style={styles.stepper}>
                <Text style={[type.labelSm, { color: t.subtle }]}>SÉRIES</Text>
                <View style={styles.stepperRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Menos uma série"
                    onPress={() => update(i, { sets: Math.max(1, e.sets - 1) })}
                    style={[styles.stepBtn, { backgroundColor: t.surfaceLow }]}>
                    <MaterialIcons name="remove" size={18} color={t.ink} />
                  </Pressable>
                  <Text style={[type.titleMd, styles.stepValue, { color: t.ink }]}>{e.sets}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Mais uma série"
                    onPress={() => update(i, { sets: Math.min(20, e.sets + 1) })}
                    style={[styles.stepBtn, { backgroundColor: t.surfaceLow }]}>
                    <MaterialIcons name="add" size={18} color={t.ink} />
                  </Pressable>
                </View>
              </View>
              <View style={styles.flex}>
                <Text style={[type.labelSm, { color: t.subtle }]}>REPETIÇÕES</Text>
                <TextInput
                  value={e.reps}
                  onChangeText={(v) => update(i, { reps: v.replace(/[^0-9\-–]/g, '').slice(0, 7) })}
                  placeholder="10 ou 8-12"
                  placeholderTextColor={t.subtle}
                  style={[
                    type.titleMd,
                    styles.reps,
                    { color: t.ink, backgroundColor: t.surfaceLow, borderColor: t.line },
                  ]}
                />
              </View>
            </View>
          </View>
        ))}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/treino/adicionar?alvo=rotina' as Href)}
          style={[styles.add, { backgroundColor: t.surface, borderColor: t.hairline }]}>
          <Text style={[type.labelLg, { color: t.ink }]}>+ Adicionar exercício</Text>
        </Pressable>
        {save.isError ? (
          <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{save.error.message}</Text>
        ) : null}
      </ScrollView>
      <View style={styles.bottom}>
        <Button title="Salvar rotina" onPress={submit} disabled={!canSave} loading={save.isPending} />
      </View>
    </SafeAreaView>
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
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  name: { borderBottomWidth: 1, paddingVertical: 6, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
  exHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 44, height: 44, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  planRow: { flexDirection: 'row', gap: 16, marginTop: 14, alignItems: 'flex-end' },
  stepper: { gap: 4 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 24, textAlign: 'center' },
  reps: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 4,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  add: { borderWidth: 1, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  bottom: { padding: 16 },
});
