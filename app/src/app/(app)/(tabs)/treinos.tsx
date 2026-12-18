import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Href, router } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { Routine, useHistory, useRoutines } from '@/features/workout/api';
import { useWorkoutStore } from '@/features/workout/store';
import { useElapsed } from '@/features/workout/use-elapsed';
import { relativeDay } from '@/lib/format';
import { useMe } from '@/lib/me';
import { cardShadow, muscleTag, Theme, type, useTheme } from '@/theme';

function notify(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(msg);
  else Alert.alert(title, msg);
}

export default function Treinos() {
  const t = useTheme();
  const me = useMe();
  const routines = useRoutines();
  const history = useHistory(me.data?.profile?.username);
  const session = useWorkoutStore((s) => s.session);
  const start = useWorkoutStore((s) => s.start);
  const setDraft = useWorkoutStore((s) => s.setDraft);
  const elapsed = useElapsed(session?.startedAt ?? null);
  const recent = history.data?.pages[0]?.items.slice(0, 3) ?? [];

  const open = () => router.push('/treino' as Href);
  const begin = (title: string, r?: Routine) => {
    if (session) {
      notify('Treino em andamento', 'Termine ou descarte o treino atual antes de começar outro.');
      open();
      return;
    }
    start(
      title,
      r?.id ?? null,
      r?.exercises.map((e) => ({ name: e.name, muscle: e.muscle, image: e.image, sets: e.sets, reps: e.reps })),
    );
    open();
  };
  const newRoutine = () => {
    setDraft({ id: null, name: '', exercises: [] });
    router.push('/rotina' as Href);
  };
  const editRoutine = (r: Routine) => {
    setDraft({
      id: r.id,
      name: r.name,
      exercises: r.exercises.map((e) => ({
        name: e.name,
        muscle: e.muscle,
        image: e.image,
        sets: e.sets,
        reps: e.reps,
      })),
    });
    router.push('/rotina' as Href);
  };
  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top']}>
      <AppHeader
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notificações"
            onPress={() => notify('Notificações', 'Você não tem notificações novas.')}
            style={styles.iconBtn}>
            <MaterialIcons name="notifications-none" size={22} color={t.ink} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.headlineLgMobile, { color: t.ink }]}>Treinos</Text>

        {session ? (
          <Pressable
            accessibilityRole="button"
            onPress={open}
            style={[styles.cta, { backgroundColor: t.gold }, goldShadow]}>
            <MaterialIcons name="timer" size={22} color="#1B1C1A" />
            <Text style={[type.titleMd, { color: '#1B1C1A' }]}>Continuar treino · {elapsed}</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => begin('Treino livre')}
            style={({ pressed }) => [styles.cta, { backgroundColor: pressed ? t.goldStrong : t.gold }, goldShadow]}>
            <MaterialIcons name="play-arrow" size={24} color="#1B1C1A" />
            <Text style={[type.titleMd, { color: '#1B1C1A' }]}>Começar treino vazio</Text>
          </Pressable>
        )}

        <View style={styles.grid}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              notify('Em breve', 'A leitura da ficha pela foto chega quando a chave de IA estiver configurada na API.')
            }
            style={[card, styles.tile]}>
            <View style={[styles.tileIcon, { backgroundColor: t.goldSoft }]}>
              <MaterialIcons name="photo-camera" size={22} color={t.goldText} />
            </View>
            <View>
              <Text style={[type.titleMd, { color: t.ink }]}>Fotografar ficha</Text>
              <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>A IA monta seus treinos</Text>
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={newRoutine} style={[card, styles.tile]}>
            <View style={[styles.tileIcon, { backgroundColor: t.surfaceLow }]}>
              <MaterialIcons name="add" size={22} color={t.ink} />
            </View>
            <Text style={[type.titleMd, { color: t.ink }]}>Nova rotina</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={[type.headlineSm, { color: t.ink }]}>Minhas rotinas</Text>
          {routines.data?.length ? (
            routines.data.map((r) => (
              <RoutineCard key={r.id} r={r} t={t} onStart={() => begin(r.name, r)} onEdit={() => editRoutine(r)} />
            ))
          ) : (
            <View style={card}>
              <Text style={[type.bodyMd, { color: t.muted }]}>
                {routines.isPending
                  ? 'Carregando…'
                  : 'Monte sua primeira rotina com os exercícios que você faz e comece com um toque.'}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.section, { gap: 8 }]}>
          <View style={styles.between}>
            <Text style={[type.headlineSm, { color: t.ink }]}>Histórico</Text>
            <Pressable accessibilityRole="link" onPress={() => router.push('/perfil' as Href)}>
              <Text style={[type.labelLg, { color: t.goldText }]}>Ver tudo</Text>
            </Pressable>
          </View>
          {recent.length ? (
            recent.map((w) => (
              <Pressable
                key={w.id}
                accessibilityRole="button"
                onPress={() => router.push(`/post/${w.id}` as Href)}
                style={[card, styles.historyRow]}>
                <View style={styles.flex}>
                  <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
                    {w.title}
                  </Text>
                  <Text style={[type.bodyMd, { color: t.muted, marginTop: 2 }]}>
                    {relativeDay(w.startedAt)} · {w.durationMin} min · {w.setsCount} séries
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={t.muted} />
              </Pressable>
            ))
          ) : (
            <View style={card}>
              <Text style={[type.bodyMd, { color: t.muted }]}>
                {history.isPending ? 'Carregando…' : 'Seus treinos concluídos aparecem aqui.'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function RoutineCard({ r, t, onStart, onEdit }: { r: Routine; t: Theme; onStart: () => void; onEdit: () => void }) {
  const n = r.exercises.length;
  return (
    <View style={[styles.card, styles.routine, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Editar rotina ${r.name}`}
        onPress={onEdit}
        style={[styles.flex, { gap: 8 }]}>
        <View>
          <Text numberOfLines={1} style={[type.headlineSm, { color: t.ink }]}>
            {r.name}
          </Text>
          <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>
            {n} {n === 1 ? 'exercício' : 'exercícios'}
            {n ? ` · ~${r.estimatedMin} min` : ''}
          </Text>
        </View>
        {r.muscles.length ? (
          <View style={styles.tags}>
            {r.muscles.map((m) => {
              const c = muscleTag(m, t.dark);
              return (
                <Text key={m} style={[type.labelSm, styles.tag, { backgroundColor: c.bg, color: c.fg }]}>
                  {m}
                </Text>
              );
            })}
          </View>
        ) : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Começar ${r.name}`}
        onPress={onStart}
        style={[styles.startBtn, { backgroundColor: t.gold }]}>
        <Text style={[type.labelLg, { color: '#1B1C1A' }]}>Começar</Text>
      </Pressable>
    </View>
  );
}

const goldShadow = Platform.select({
  web: { boxShadow: '0 8px 20px -6px rgba(240,192,56,0.55)' },
  default: {
    shadowColor: '#F0C038',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
}) as object;

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 24 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  grid: { flexDirection: 'row', gap: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  tile: { flex: 1, minHeight: 116, justifyContent: 'space-between', gap: 8 },
  tileIcon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  section: { gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  startBtn: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
