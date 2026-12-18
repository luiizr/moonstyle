import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { useAddComment, useDeleteWorkout, useToggleLike, useWorkout, WorkoutDetail } from '@/features/feed/api';
import { authClient } from '@/lib/auth-client';
import { formatNumber, timeAgo, weekdayDateTime } from '@/lib/format';
import { cardShadow, fonts, Theme, type, useTheme } from '@/theme';

export default function Post() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: w, isPending, isError } = useWorkout(id);
  const { data: session } = authClient.useSession();
  const remove = useDeleteWorkout(id);
  const mine = !!w && session?.user.id === w.author.id;

  const menu = () => {
    if (!mine) return;
    const go = () => remove.mutate(undefined, { onSuccess: () => router.back() });
    if (Platform.OS === 'web') {
      if (window.confirm('Excluir este treino? Isso não pode ser desfeito.')) go();
      return;
    }
    Alert.alert('Excluir este treino?', 'Isso não pode ser desfeito.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <View style={styles.nav}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={8}
          onPress={() => router.back()}
          style={styles.navBtn}>
          <MaterialIcons name="arrow-back" size={22} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineSm, { color: t.ink }]}>Treino</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mais opções"
          hitSlop={8}
          onPress={menu}
          style={[styles.navBtn, { opacity: mine ? 1 : 0 }]}
          disabled={!mine}>
          <MaterialIcons name="more-horiz" size={22} color={t.ink} />
        </Pressable>
      </View>
      {isPending ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.muted} />
      ) : isError || !w ? (
        <Text style={[type.bodyMd, { color: t.muted, textAlign: 'center', marginTop: 40 }]}>
          Não foi possível abrir este treino.
        </Text>
      ) : (
        <Detail w={w} t={t} />
      )}
    </SafeAreaView>
  );
}

function Detail({ w, t }: { w: WorkoutDetail; t: Theme }) {
  const like = useToggleLike(w.id);
  const addComment = useAddComment(w.id);
  const [comment, setComment] = useState('');

  const send = () => {
    const body = comment.trim();
    if (!body) return;
    addComment.mutate(body, { onSuccess: () => setComment('') });
  };

  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];
  const barColors = [t.gold, t.goldSoft];

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.author}>
          <Avatar name={w.author.name} image={w.author.image} size={44} />
          <View style={styles.flexShrink}>
            <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
              {w.author.name}
            </Text>
            <Text numberOfLines={1} style={[type.bodyMd, { fontSize: 12, lineHeight: 16, color: t.muted }]}>
              {[w.author.username ? `@${w.author.username}` : null, weekdayDateTime(w.startedAt), w.location]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
        </View>

        <View>
          <Text style={[type.headlineMd, { color: t.ink }]}>{w.title}</Text>
          {w.caption ? <Text style={[type.bodyMd, { color: t.ink, marginTop: 6 }]}>{w.caption}</Text> : null}
        </View>

        <View style={styles.stats}>
          <Stat t={t} label="Duração" value={`${w.durationMin} min`} />
          <Stat t={t} label="Volume" value={`${formatNumber(w.volumeKg)} kg`} />
          <Stat t={t} label="Séries" value={String(w.setsCount)} />
          <Stat t={t} label="Recordes" value={String(w.prsCount)} trophy />
        </View>

        {w.photoUrl ? (
          <View style={[styles.photoWrap, { borderColor: t.line, backgroundColor: t.surface }, cardShadow(t)]}>
            <Image source={{ uri: w.photoUrl }} style={styles.photo} contentFit="cover" />
          </View>
        ) : null}

        {w.muscles.length ? (
          <View style={card}>
            <Text style={[type.titleMd, { color: t.ink, marginBottom: 14 }]}>Músculos trabalhados</Text>
            <View style={{ gap: 12 }}>
              {w.muscles.map((m, i) => (
                <View key={m.name}>
                  <View style={styles.between}>
                    <Text style={[type.bodyMd, { color: t.ink, fontFamily: fonts.sansMedium }]}>{m.name}</Text>
                    <Text style={[type.labelLg, { color: i === 0 ? t.ink : t.muted }]}>{m.percent}%</Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: t.surfaceLow }]}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${m.percent}%`, backgroundColor: barColors[i] ?? (t.dark ? t.line : t.hairline) },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {w.exercises.map((e) => {
          let n = 0;
          return (
            <View key={e.id} style={card}>
              <View style={styles.exHead}>
                <View style={[styles.thumb, { borderColor: t.line, backgroundColor: t.surfaceLow }]}>
                  {e.image ? (
                    <Image source={{ uri: e.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                  ) : (
                    <MaterialIcons name="fitness-center" size={20} color={t.subtle} />
                  )}
                </View>
                <Text style={[type.titleMd, { color: t.ink, flex: 1 }]}>{e.name}</Text>
              </View>
              <View style={[styles.row, styles.headRow, { borderBottomColor: t.line }]}>
                <Text style={[type.labelSm, styles.colSet, { color: t.subtle }]}>SÉRIE</Text>
                <Text style={[type.labelSm, styles.colKg, { color: t.subtle }]}>KG</Text>
                <Text style={[type.labelSm, styles.colReps, { color: t.subtle }]}>REPS</Text>
              </View>
              {e.sets.map((s, i) => {
                const color = s.warmup ? t.subtle : t.ink;
                const weight = s.warmup ? type.bodyMd : [type.bodyMd, { fontFamily: fonts.sansMedium }];
                return (
                  <View key={s.id} style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: t.surfaceLow }]}>
                    <Text style={[type.labelLg, styles.colSet, { color }]}>{s.warmup ? 'A' : ++n}</Text>
                    <View style={[styles.colKg, styles.kg]}>
                      <Text style={[weight, { color }]}>
                        {s.weightKg != null ? `${formatNumber(s.weightKg)} kg` : '—'}
                      </Text>
                      {s.isPr ? (
                        <Text style={[type.labelSm, styles.prTag, { backgroundColor: t.goldSoft, color: t.goldText }]}>
                          Recorde
                        </Text>
                      ) : null}
                    </View>
                    <Text style={[weight, styles.colReps, { color }]}>{s.reps ?? '—'}</Text>
                  </View>
                );
              })}
            </View>
          );
        })}

        {w.comments.length ? (
          <View style={card}>
            <Text style={[type.titleMd, { color: t.ink, marginBottom: 4 }]}>Comentários</Text>
            {w.comments.map((c) => (
              <View key={c.id} style={styles.comment}>
                <Avatar name={c.author.name} image={c.author.image} size={32} />
                <View style={styles.flexShrink}>
                  <Text style={[type.labelLg, { color: t.ink }]}>
                    {c.author.name}
                    <Text style={[type.bodyMd, { color: t.subtle }]}> · {timeAgo(c.createdAt)}</Text>
                  </Text>
                  <Text style={[type.bodyMd, { color: t.ink, marginTop: 2 }]}>{c.body}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: t.surface }, footerShadow]}>
        <View style={styles.socialRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: w.likedByMe }}
            onPress={() => like.mutate({ liked: w.likedByMe, likes: w.likes })}
            style={styles.action}>
            <MaterialIcons
              name={w.likedByMe ? 'favorite' : 'favorite-border'}
              size={20}
              color={w.likedByMe ? t.gold : t.ink}
            />
            <Text style={[type.labelLg, { color: t.ink }]}>
              {w.likes} {w.likes === 1 ? 'curtida' : 'curtidas'}
            </Text>
          </Pressable>
          <View style={styles.action}>
            <MaterialIcons name="chat-bubble-outline" size={20} color={t.muted} />
            <Text style={[type.labelLg, { color: t.muted }]}>
              {w.comments.length} {w.comments.length === 1 ? 'comentário' : 'comentários'}
            </Text>
          </View>
        </View>
        <View style={[styles.input, { backgroundColor: t.surfaceLow, borderColor: t.line }]}>
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Escreva um comentário"
            placeholderTextColor={t.subtle}
            maxLength={500}
            style={[type.bodyMd, styles.inputText, { color: t.ink }]}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar comentário"
            hitSlop={8}
            onPress={send}
            style={styles.send}>
            {addComment.isPending ? (
              <ActivityIndicator color={t.goldText} />
            ) : (
              <MaterialIcons name="send" size={20} color={t.dark ? t.gold : t.goldText} />
            )}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Stat({ t, label, value, trophy }: { t: Theme; label: string; value: string; trophy?: boolean }) {
  return (
    <View style={[styles.stat, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <Text style={[type.labelSm, { color: t.muted }]}>{label}</Text>
      <View style={styles.statValue}>
        <Text style={[type.headlineSm, { color: t.ink, lineHeight: 22 }]}>{value}</Text>
        {trophy ? <MaterialIcons name="emoji-events" size={18} color={t.dark ? t.gold : t.goldText} /> : null}
      </View>
    </View>
  );
}

const footerShadow = Platform.select({
  web: { boxShadow: '0 -4px 16px rgba(27,28,26,0.04)' },
  default: { shadowColor: '#1B1C1A', shadowOpacity: 0.04, shadowRadius: 16, shadowOffset: { width: 0, height: -4 } },
}) as object;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexShrink: { flex: 1, minWidth: 0 },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  navBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 16 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 4 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 10, justifyContent: 'space-between' },
  statValue: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  photoWrap: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  photo: { width: '100%', height: 208 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  exHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  headRow: { paddingTop: 0, paddingBottom: 8, borderBottomWidth: 1 },
  colSet: { width: '25%' },
  colKg: { width: '42%' },
  colReps: { flex: 1, textAlign: 'right' },
  kg: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  comment: { flexDirection: 'row', gap: 10, marginTop: 12 },
  footer: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 },
  socialRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 12 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 14,
    paddingRight: 4,
    paddingVertical: 4,
  },
  inputText: { flex: 1, padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
  send: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
