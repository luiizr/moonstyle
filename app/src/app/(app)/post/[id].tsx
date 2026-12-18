import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Screen } from '@/components/screen';
import { useAddComment, useToggleLike, useWorkout, WorkoutDetail } from '@/features/feed/api';
import { dayAndTime, formatNumber, timeAgo } from '@/lib/format';
import { fonts, Theme, useTheme } from '@/theme';

export default function Post() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: w, isPending, isError } = useWorkout(id);

  return (
    <Screen>
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={12} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={t.ink} />
        </Pressable>
        <Text style={{ color: t.ink, fontSize: 15, fontWeight: '600' }}>Treino</Text>
        <View style={{ width: 22 }} />
      </View>
      {isPending ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.muted} />
      ) : isError || !w ? (
        <Text style={{ color: t.muted, textAlign: 'center', marginTop: 40 }}>Não foi possível abrir este treino.</Text>
      ) : (
        <Detail w={w} t={t} />
      )}
    </Screen>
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

  return (
    <View>
      <View style={styles.author}>
        <Avatar name={w.author.name} image={w.author.image} size={38} />
        <View>
          <Text style={{ color: t.ink, fontWeight: '600', fontSize: 13 }}>{w.author.name}</Text>
          <Text style={{ color: t.muted, fontSize: 11 }}>
            {[dayAndTime(w.startedAt), w.location].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>

      <Text style={[styles.title, { color: t.ink }]}>{w.title}</Text>
      {w.caption ? <Text style={{ color: t.ink, fontSize: 14, marginTop: 4 }}>{w.caption}</Text> : null}

      <View style={styles.stats}>
        <Stat t={t} label="Duração" value={`${w.durationMin} min`} />
        <Stat t={t} label="Volume" value={`${formatNumber(w.volumeKg)} kg`} />
        <Stat t={t} label="Séries" value={String(w.setsCount)} />
        <Stat t={t} label="Recordes" value={String(w.prsCount)} />
      </View>

      {w.photoUrl ? (
        <Image source={{ uri: w.photoUrl }} style={[styles.photo, { borderColor: t.line }]} contentFit="cover" />
      ) : null}

      {w.muscles.length ? (
        <>
          <Text style={[styles.section, { color: t.muted }]}>Músculos trabalhados</Text>
          <View style={{ gap: 8 }}>
            {w.muscles.map((m) => (
              <View key={m.name}>
                <View style={styles.between}>
                  <Text style={{ color: t.ink, fontSize: 12 }}>{m.name}</Text>
                  <Text style={{ color: t.muted, fontSize: 12 }}>{m.percent}%</Text>
                </View>
                <View style={[styles.bar, { backgroundColor: t.line }]}>
                  <View style={[styles.bar, { width: `${m.percent}%`, backgroundColor: t.ink }]} />
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Text style={[styles.section, { color: t.muted }]}>Exercícios</Text>
      {w.exercises.map((e) => {
        let n = 0;
        return (
          <View key={e.id} style={[styles.exercise, { backgroundColor: t.surface, borderColor: t.line }]}>
            <Text style={{ color: t.ink, fontWeight: '600', fontSize: 13, marginBottom: 6 }}>{e.name}</Text>
            <View style={styles.setRow}>
              <Text style={[styles.setCol, { color: t.muted, fontSize: 10 }]}>Série</Text>
              <Text style={{ color: t.muted, fontSize: 10, flex: 1 }}>Carga e repetições</Text>
            </View>
            {e.sets.map((s) => (
              <View
                key={s.id}
                style={[styles.setRow, { borderTopColor: t.line, borderTopWidth: StyleSheet.hairlineWidth }]}>
                <Text style={[styles.setCol, { color: s.warmup ? t.muted : t.ink }]}>{s.warmup ? 'A' : ++n}</Text>
                <Text style={{ color: t.ink, fontSize: 12, flex: 1 }}>
                  {s.weightKg != null ? `${formatNumber(s.weightKg)} kg` : '—'} × {s.reps ?? '—'}
                </Text>
                {s.warmup ? <Text style={{ color: t.muted, fontSize: 10 }}>aquecimento</Text> : null}
                {s.isPr ? (
                  <View style={[styles.pr, { borderColor: t.ink }]}>
                    <Feather name="award" size={10} color={t.ink} />
                    <Text style={{ color: t.ink, fontSize: 10 }}>Recorde</Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        );
      })}

      <View style={[styles.social, { borderColor: t.line }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => like.mutate({ liked: w.likedByMe, likes: w.likes })}
          style={styles.action}>
          <Feather name="heart" size={17} color={w.likedByMe ? t.danger : t.ink} />
          <Text style={{ color: t.ink, fontSize: 13 }}>
            {w.likes} {w.likes === 1 ? 'curtida' : 'curtidas'}
          </Text>
        </Pressable>
        <View style={styles.action}>
          <Feather name="message-circle" size={17} color={t.ink} />
          <Text style={{ color: t.ink, fontSize: 13 }}>
            {w.comments.length} {w.comments.length === 1 ? 'comentário' : 'comentários'}
          </Text>
        </View>
      </View>

      {w.comments.map((c) => (
        <View key={c.id} style={styles.comment}>
          <Avatar name={c.author.name} image={c.author.image} size={28} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, color: t.ink }}>
              <Text style={{ fontWeight: '600' }}>{c.author.name}</Text>
              <Text style={{ color: t.muted }}> · {timeAgo(c.createdAt)}</Text>
            </Text>
            <Text style={{ fontSize: 13, color: t.ink, marginTop: 2 }}>{c.body}</Text>
          </View>
        </View>
      ))}

      <View style={[styles.input, { backgroundColor: t.surface, borderColor: t.line }]}>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder="Escreva um comentário"
          placeholderTextColor={t.muted}
          maxLength={500}
          style={{ flex: 1, color: t.ink, fontSize: 13, paddingVertical: 4 }}
          onSubmitEditing={send}
          returnKeyType="send"
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Enviar comentário" hitSlop={10} onPress={send}>
          {addComment.isPending ? (
            <ActivityIndicator color={t.muted} />
          ) : (
            <Feather name="send" size={17} color={t.ink} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

function Stat({ t, label, value }: { t: Theme; label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: t.muted, fontSize: 10 }}>{label}</Text>
      <Text style={{ color: t.ink, fontSize: 15, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: fonts.serif, fontSize: 24, marginTop: 12 },
  stats: { flexDirection: 'row', gap: 6, marginVertical: 14 },
  photo: { width: '100%', aspectRatio: 1.2, borderRadius: 14, borderWidth: 1 },
  section: { fontSize: 11, marginTop: 18, marginBottom: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  bar: { height: 6, borderRadius: 3, marginTop: 4 },
  exercise: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10 },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 6 },
  setCol: { width: 40, fontSize: 12 },
  pr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  social: {
    flexDirection: 'row',
    gap: 18,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginTop: 8,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  comment: { flexDirection: 'row', gap: 10, marginTop: 12 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginTop: 16,
  },
});
