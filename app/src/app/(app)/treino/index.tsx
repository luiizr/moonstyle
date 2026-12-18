import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { Href, Redirect, router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviousSets, usePrevious } from '@/features/workout/api';
import { LiveExercise, sessionTotals, useWorkoutStore } from '@/features/workout/store';
import { useCountdown, useElapsed } from '@/features/workout/use-elapsed';
import { formatNumber } from '@/lib/format';
import { cardShadow, fonts, Theme, type, useTheme } from '@/theme';

function confirm(title: string, msg: string, ok: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${msg}`)) onOk();
    return;
  }
  Alert.alert(title, msg, [
    { text: 'Cancelar', style: 'cancel' },
    { text: ok, style: 'destructive', onPress: onOk },
  ]);
}

// Período do dia em que o treino começou (o selo ao lado dos números).
function period(iso: string) {
  const h = new Date(iso).getHours();
  if (h < 5 || h >= 18) return { label: 'Noite', icon: 'dark-mode' as const };
  if (h < 12) return { label: 'Manhã', icon: 'wb-twilight' as const };
  return { label: 'Tarde', icon: 'wb-sunny' as const };
}

export default function ActiveWorkout() {
  const t = useTheme();
  const session = useWorkoutStore((s) => s.session);
  const discard = useWorkoutStore((s) => s.discard);
  const elapsed = useElapsed(session?.startedAt ?? null);
  const names = useMemo(() => session?.exercises.map((e) => e.name) ?? [], [session?.exercises]);
  const previous = usePrevious(names);

  if (!session) return <Redirect href={'/treinos' as Href} />;

  const totals = sessionTotals(session);
  const p = period(session.startedAt);
  const finish = () => {
    if (totals.sets === 0) {
      const msg = 'Marque pelo menos uma série como feita para concluir o treino.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Nenhuma série feita', msg);
      return;
    }
    router.push('/treino/salvar' as Href);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Minimizar treino"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/treinos' as Href))}
          style={styles.iconBtn}>
          <MaterialIcons name="keyboard-arrow-down" size={28} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineMd, styles.clock, { color: t.ink }]}>{elapsed}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={finish}
          style={[styles.finish, { backgroundColor: t.gold }, cardShadow(t)]}>
          <Text style={[type.labelLg, { color: '#1B1C1A' }]}>Concluir</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.summary}>
          <Text style={[type.bodyMd, { color: t.muted }]}>
            Volume <Text style={{ fontFamily: fonts.sansSemi, color: t.ink }}>{formatNumber(totals.volume)} kg</Text> ·
            Séries <Text style={{ fontFamily: fonts.sansSemi, color: t.ink }}>{totals.sets}</Text>
          </Text>
          <View style={[styles.badge, { backgroundColor: t.dark ? t.line : t.ink }]}>
            <MaterialIcons name={p.icon} size={14} color={t.gold} />
            <Text style={[type.labelSm, { color: t.gold }]}>{p.label}</Text>
          </View>
        </View>

        {session.exercises.map((e) => (
          <ExerciseCard key={e.key} e={e} t={t} previous={previous.data} />
        ))}

        {session.exercises.length === 0 ? (
          <Text style={[type.bodyMd, { color: t.muted, textAlign: 'center', marginVertical: 24 }]}>
            Adicione o primeiro exercício para começar a registrar suas séries.
          </Text>
        ) : null}

        <RestPill t={t} />

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/treino/adicionar?alvo=treino' as Href)}
          style={[styles.addEx, { backgroundColor: t.surface, borderColor: t.hairline }]}>
          <Text style={[type.labelLg, { color: t.ink }]}>+ Adicionar exercício</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            confirm('Descartar treino?', 'As séries registradas serão perdidas.', 'Descartar', () => {
              discard();
              router.replace('/treinos' as Href);
            })
          }
          style={styles.discard}>
          <Text style={[type.labelLg, { color: t.danger }]}>Descartar treino</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ExerciseCard({ e, t, previous }: { e: LiveExercise; t: Theme; previous?: PreviousSets }) {
  const toggleCollapsed = useWorkoutStore((s) => s.toggleCollapsed);
  const setNote = useWorkoutStore((s) => s.setNote);
  const addSet = useWorkoutStore((s) => s.addSet);
  const removeExercise = useWorkoutStore((s) => s.removeExercise);
  const removeSet = useWorkoutStore((s) => s.removeSet);
  const updateSet = useWorkoutStore((s) => s.updateSet);
  const toggleDone = useWorkoutStore((s) => s.toggleDone);
  const prev = previous?.[e.name] ?? [];
  const prevWork = prev.filter((s) => !s.warmup);
  const prevWarm = prev.filter((s) => s.warmup);
  const done = e.sets.filter((s) => s.done && !s.warmup).length;

  const thumb = (
    <View style={[styles.thumb, { backgroundColor: t.surfaceAlt }]}>
      {e.image ? (
        <Image source={{ uri: e.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <MaterialIcons name="fitness-center" size={20} color={t.subtle} />
      )}
    </View>
  );

  const options = () => {
    const doRemove = () => removeExercise(e.key);
    if (Platform.OS === 'web') {
      const choice = window.prompt(`${e.name}\n1 = Adicionar série de aquecimento\n2 = Remover exercício`);
      if (choice === '1') addSet(e.key, true);
      if (choice === '2') doRemove();
      return;
    }
    Alert.alert(e.name, undefined, [
      { text: 'Adicionar aquecimento', onPress: () => addSet(e.key, true) },
      { text: 'Remover exercício', style: 'destructive', onPress: doRemove },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  if (e.collapsed) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Expandir ${e.name}`}
        onPress={() => toggleCollapsed(e.key)}
        style={[styles.card, styles.collapsed, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
        <View style={styles.exTitle}>
          {thumb}
          <View style={styles.flex}>
            <Text numberOfLines={1} style={[type.headlineSm, { color: t.ink }]}>
              {e.name}
            </Text>
            <Text style={[type.labelSm, { color: t.subtle }]}>
              {done
                ? `${done} de ${e.sets.filter((s) => !s.warmup).length} séries feitas`
                : (e.plan ?? `${e.sets.length} séries`)}
            </Text>
          </View>
        </View>
        <MaterialIcons name="expand-more" size={24} color={t.muted} />
      </Pressable>
    );
  }

  let n = 0;
  let w = 0;
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <View style={styles.exHead}>
        <Pressable accessibilityRole="button" onPress={() => toggleCollapsed(e.key)} style={styles.exTitle}>
          {thumb}
          <Text numberOfLines={1} style={[type.headlineSm, styles.flex, { color: t.ink }]}>
            {e.name}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Opções do exercício"
          onPress={options}
          style={styles.more}>
          <MaterialIcons name="more-horiz" size={20} color={t.muted} />
        </Pressable>
      </View>
      <View style={styles.notePad}>
        <TextInput
          value={e.note}
          onChangeText={(v) => setNote(e.key, v)}
          placeholder="Adicionar observação"
          placeholderTextColor={t.subtle}
          style={[type.bodyMd, styles.note, { color: t.ink, backgroundColor: t.surfaceLow }]}
        />
      </View>

      <View style={[styles.grid, styles.gridHead]}>
        <Text style={[type.labelSm, styles.cSet, { color: t.subtle }]}>SÉRIE</Text>
        <Text style={[type.labelSm, styles.cPrev, { color: t.subtle }]}>ANTERIOR</Text>
        <Text style={[type.labelSm, styles.cNum, { color: t.subtle }]}>KG</Text>
        <Text style={[type.labelSm, styles.cNum, { color: t.subtle }]}>REPS</Text>
        <View style={styles.cCheck} />
      </View>

      {e.sets.map((s) => {
        const ref = s.warmup ? prevWarm[w++] : prevWork[n];
        const label = s.warmup ? 'A' : String(++n);
        const prevText =
          ref && (ref.weightKg != null || ref.reps != null)
            ? `${formatNumber(ref.weightKg ?? 0)} x ${ref.reps ?? 0}`
            : '-';
        const tinted = s.done && !s.warmup;
        const inputBg = tinted ? t.surface : t.surfaceLow;
        return (
          <Pressable
            key={s.key}
            onLongPress={() => confirm('Remover série?', '', 'Remover', () => removeSet(e.key, s.key))}
            style={[styles.grid, styles.setRow, tinted && { backgroundColor: t.dark ? '#2A2416' : '#FFF4D2' }]}>
            <View style={styles.cSet}>
              {s.warmup ? (
                <Text style={[type.labelLg, styles.warm, { backgroundColor: t.goldSoft, color: t.goldText }]}>A</Text>
              ) : (
                <Text style={[type.titleMd, { color: s.done ? t.ink : t.muted, textAlign: 'center' }]}>{label}</Text>
              )}
            </View>
            <Text numberOfLines={1} style={[type.bodyMd, styles.cPrev, { color: ref ? t.muted : t.subtle }]}>
              {prevText}
            </Text>
            <TextInput
              value={s.weight}
              onChangeText={(v) => updateSet(e.key, s.key, { weight: v.replace(/[^0-9.,]/g, '') })}
              placeholder={ref?.weightKg != null ? String(ref.weightKg) : '-'}
              placeholderTextColor={t.subtle}
              keyboardType="decimal-pad"
              style={[
                type.titleMd,
                styles.cell,
                styles.cNum,
                { color: t.ink, backgroundColor: inputBg, borderColor: t.line },
              ]}
            />
            <TextInput
              value={s.reps}
              onChangeText={(v) => updateSet(e.key, s.key, { reps: v.replace(/[^0-9]/g, '') })}
              placeholder={ref?.reps != null ? String(ref.reps) : '-'}
              placeholderTextColor={t.subtle}
              keyboardType="number-pad"
              style={[
                type.titleMd,
                styles.cell,
                styles.cNum,
                { color: t.ink, backgroundColor: inputBg, borderColor: t.line },
              ]}
            />
            <View style={styles.cCheck}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: s.done }}
                accessibilityLabel={`Marcar série ${label}`}
                onPress={() => {
                  // Sem número digitado, usa o da última vez (o que aparece apagado no campo).
                  if (!s.done && ref)
                    updateSet(e.key, s.key, {
                      weight: s.weight || (ref.weightKg != null ? String(ref.weightKg) : ''),
                      reps: s.reps || (ref.reps != null ? String(ref.reps) : ''),
                    });
                  toggleDone(e.key, s.key);
                }}
                style={[
                  styles.check,
                  s.done
                    ? { backgroundColor: s.warmup ? t.gold : t.ink }
                    : { backgroundColor: t.surfaceLow, borderWidth: 1, borderColor: t.hairline },
                ]}>
                <MaterialIcons name="check" size={18} color={s.done ? (s.warmup ? '#1B1C1A' : t.bg) : t.subtle} />
              </Pressable>
            </View>
          </Pressable>
        );
      })}

      <View style={styles.addSetPad}>
        <Pressable
          accessibilityRole="button"
          onPress={() => addSet(e.key)}
          style={[styles.addSet, { backgroundColor: t.surfaceLow }]}>
          <Text style={[type.labelLg, { color: t.ink }]}>+ Adicionar série</Text>
        </Pressable>
      </View>
    </View>
  );
}

function RestPill({ t }: { t: Theme }) {
  const restEndsAt = useWorkoutStore((s) => s.restEndsAt);
  const restSeconds = useWorkoutStore((s) => s.restSeconds);
  const adjustRest = useWorkoutStore((s) => s.adjustRest);
  const startRest = useWorkoutStore((s) => s.startRest);
  const stopRest = useWorkoutStore((s) => s.stopRest);
  const left = useCountdown(restEndsAt);
  const running = !!restEndsAt && left > 0;

  useEffect(() => {
    if (restEndsAt && left === 0) stopRest();
  }, [left, restEndsAt, stopRest]);

  const shown = running ? left : restSeconds;
  const mmss = `${String(Math.floor(shown / 60)).padStart(2, '0')}:${String(shown % 60).padStart(2, '0')}`;
  const bg = t.dark ? t.line : t.ink;
  const fg = t.dark ? t.ink : '#FFFFFF';
  return (
    <View style={styles.restWrap}>
      <View style={[styles.rest, { backgroundColor: bg }, cardShadow(t)]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Menos 15 segundos"
          onPress={() => adjustRest(-15)}
          hitSlop={8}>
          <Text style={[type.labelLg, { color: fg, opacity: 0.7 }]}>-15</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={running ? 'Parar descanso' : 'Começar descanso'}
          onPress={running ? stopRest : startRest}
          style={styles.restMid}>
          <MaterialIcons name="timer" size={18} color={t.gold} />
          <Text style={[type.labelLg, { color: fg }]}>
            Descanso <Text style={{ color: t.gold, fontVariant: ['tabular-nums'] }}>{mmss}</Text>
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mais 15 segundos"
          onPress={() => adjustRest(15)}
          hitSlop={8}>
          <Text style={[type.labelLg, { color: fg, opacity: 0.7 }]}>+15</Text>
        </Pressable>
      </View>
    </View>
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
    paddingTop: 12,
    paddingBottom: 8,
  },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  clock: { fontVariant: ['tabular-nums'], letterSpacing: -0.3 },
  finish: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  content: { paddingHorizontal: 16, paddingBottom: 40, gap: 16 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  card: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  collapsed: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 8 },
  exHead: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16, paddingBottom: 8 },
  exTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0 },
  thumb: { width: 44, height: 44, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  more: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  notePad: { paddingHorizontal: 16, paddingBottom: 8 },
  note: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  grid: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 4 },
  gridHead: { paddingVertical: 4 },
  setRow: { paddingVertical: 8 },
  cSet: { width: 44, alignItems: 'center', textAlign: 'center' },
  cPrev: { flex: 1, paddingLeft: 4 },
  cNum: { width: 68, textAlign: 'center' },
  cCheck: { width: 40, alignItems: 'center' },
  warm: { width: 28, height: 28, borderRadius: 8, textAlign: 'center', lineHeight: 28, overflow: 'hidden' },
  cell: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 0,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  check: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  addSetPad: { padding: 16, paddingTop: 8 },
  addSet: { borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  restWrap: { alignItems: 'center', marginTop: 8 },
  rest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  restMid: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addEx: { borderWidth: 1, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  discard: { alignItems: 'center', paddingVertical: 8 },
});
