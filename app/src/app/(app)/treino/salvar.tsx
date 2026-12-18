import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Href, Redirect, router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { postWorkout, useMyGroups } from '@/features/workout/api';
import { parseNum, sessionTotals, useWorkoutStore } from '@/features/workout/store';
import { formatNumber } from '@/lib/format';
import { cardShadow, type, useTheme } from '@/theme';

function say(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(msg);
  else Alert.alert(title, msg);
}

export default function SaveWorkout() {
  const t = useTheme();
  const qc = useQueryClient();
  const session = useWorkoutStore((s) => s.session);
  const setTitle = useWorkoutStore((s) => s.setTitle);
  const discard = useWorkoutStore((s) => s.discard);
  const groups = useMyGroups();
  const [caption, setCaption] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [posting, setPosting] = useState(false);
  const [openedAt] = useState(() => Date.now());

  if (!session) return <Redirect href={'/treinos' as Href} />;

  const totals = sessionTotals(session);
  const durationMin = Math.max(1, Math.round((openedAt - new Date(session.startedAt).getTime()) / 60000));
  const myGroups = groups.data?.groups ?? [];

  async function pick() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  }

  async function post() {
    if (!session) return;
    const exercises = session.exercises
      .map((e) => ({
        name: e.name,
        muscle: e.muscle,
        sets: e.sets
          .filter((s) => s.done)
          .map((s) => ({ warmup: s.warmup, weightKg: parseNum(s.weight), reps: parseNum(s.reps) })),
      }))
      .filter((e) => e.sets.length > 0);
    if (!exercises.length) {
      say('Nenhuma série feita', 'Marque pelo menos uma série como feita.');
      return;
    }
    setPosting(true);
    try {
      const { id, photoError } = await postWorkout(
        {
          title: session.title.trim() || 'Treino',
          caption: caption.trim() || null,
          startedAt: session.startedAt,
          durationMin,
          exercises,
        },
        photo,
        selected,
      );
      if (photoError) say('Foto não enviada', `O treino foi salvo, mas a foto não: ${photoError}`);
      discard();
      for (const key of ['feed', 'streak', 'history', 'calendar', 'profile', 'records', 'groups', 'previous'])
        qc.invalidateQueries({ queryKey: [key] });
      router.dismissAll();
      router.replace(`/post/${id}` as Href);
    } catch (e) {
      setPosting(false);
      say('Não foi possível postar', e instanceof Error ? e.message : 'Tente de novo.');
    }
  }

  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => router.back()}
          style={styles.iconBtn}>
          <MaterialIcons name="arrow-back" size={22} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineSm, { color: t.ink }]}>Salvar treino</Text>
        <Pressable
          accessibilityRole="button"
          onPress={post}
          disabled={posting}
          style={[styles.postBtn, { backgroundColor: t.gold }, cardShadow(t)]}>
          {posting ? (
            <ActivityIndicator color="#1B1C1A" />
          ) : (
            <Text style={[type.labelLg, { color: '#1B1C1A' }]}>Postar</Text>
          )}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={card}>
          <View style={styles.titleRow}>
            {editing ? (
              <TextInput
                value={session.title}
                onChangeText={setTitle}
                autoFocus
                onBlur={() => setEditing(false)}
                maxLength={80}
                style={[type.headlineMd, styles.titleInput, { color: t.ink, borderColor: t.hairline }]}
              />
            ) : (
              <Text style={[type.headlineMd, styles.flex, { color: t.ink }]}>{session.title}</Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Editar nome do treino"
              onPress={() => setEditing((v) => !v)}
              hitSlop={8}>
              <MaterialIcons name={editing ? 'check' : 'edit'} size={18} color={t.muted} />
            </Pressable>
          </View>
          <View style={[styles.divider, { backgroundColor: t.line }]} />
          <Text style={[type.bodyMd, { color: t.muted }]}>
            {[`Duração ${durationMin} min`, `Volume ${formatNumber(totals.volume)} kg`, `Séries ${totals.sets}`].join(
              '  ·  ',
            )}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photo ? 'Trocar foto do treino' : 'Adicionar foto do treino'}
          onPress={pick}
          style={[styles.photo, { borderColor: t.hairline, backgroundColor: t.surfaceLow }]}>
          {photo ? (
            <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <>
              <View style={[styles.photoIcon, { backgroundColor: t.surfaceAlt }]}>
                <MaterialIcons name="photo-camera" size={22} color={t.muted} />
              </View>
              <Text style={[type.bodyMd, { color: t.muted }]}>Adicionar foto do treino</Text>
            </>
          )}
        </Pressable>

        <View style={card}>
          <TextInput
            value={caption}
            onChangeText={setCaption}
            placeholder="Como foi o treino?"
            placeholderTextColor={t.subtle}
            multiline
            maxLength={500}
            style={[type.bodyLg, styles.caption, { color: t.ink }]}
          />
        </View>

        {myGroups.length ? (
          <View style={{ gap: 8 }}>
            <Text style={[type.labelLg, { color: t.muted, paddingHorizontal: 4 }]}>Postar também nos grupos</Text>
            <View
              style={[
                styles.card,
                styles.groupList,
                { backgroundColor: t.surface, borderColor: t.line },
                cardShadow(t),
              ]}>
              {myGroups.map((g, i) => {
                const on = selected.includes(g.id);
                return (
                  <View key={g.id} style={[styles.groupRow, i > 0 && { borderTopWidth: 1, borderTopColor: t.line }]}>
                    <View style={styles.flex}>
                      <Text style={[type.titleMd, { color: t.ink }]}>{g.name}</Text>
                      {on || !photo || g.postedToday ? (
                        <Text style={[type.bodyMd, { color: on ? t.goldText : t.subtle }]}>
                          {on
                            ? 'vale como foto do dia'
                            : !photo
                              ? 'adicione uma foto para postar'
                              : 'você já postou hoje'}
                        </Text>
                      ) : null}
                    </View>
                    <Switch
                      value={on}
                      disabled={!photo}
                      onValueChange={(v) =>
                        setSelected((list) => (v ? [...list, g.id] : list.filter((x) => x !== g.id)))
                      }
                      trackColor={{ false: t.hairline, true: t.gold }}
                      thumbColor="#FFFFFF"
                      {...(Platform.OS === 'web' ? ({ activeThumbColor: '#FFFFFF' } as object) : null)}
                    />
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>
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
  postBtn: { borderRadius: 999, paddingHorizontal: 18, paddingVertical: 8, minWidth: 72, alignItems: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  divider: { height: 1, marginTop: 12, marginBottom: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titleInput: { flex: 1, borderBottomWidth: 1, padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
  photo: {
    height: 136,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  photoIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  caption: {
    minHeight: 64,
    textAlignVertical: 'top',
    padding: 0,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  groupList: { padding: 0 },
  groupRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
});
