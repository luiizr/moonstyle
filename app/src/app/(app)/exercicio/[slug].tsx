import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { Href, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { Button } from '@/components/button';
import { TopBar } from '@/components/top-bar';
import { useExercise } from '@/features/exercises/api';
import { useWorkoutStore } from '@/features/workout/store';
import { formatNumber } from '@/lib/format';
import { cardShadow, muscleTag, Theme, type, useTheme } from '@/theme';

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '').replace(' de ', ' ');

export default function ExerciseDetail() {
  const t = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const q = useExercise(slug);
  const x = q.data;
  const session = useWorkoutStore((s) => s.session);
  const start = useWorkoutStore((s) => s.start);
  const addExercises = useWorkoutStore((s) => s.addExercises);

  const add = () => {
    if (!x) return;
    const picked = { name: x.name, muscle: x.primaryName, image: x.image };
    if (session) addExercises([picked]);
    else start('Treino livre', null, [{ ...picked, sets: 3, reps: '10' }]);
    router.push('/treino' as Href);
  };

  if (!x) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
        <TopBar title="" />
        {q.isError ? (
          <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{q.error.message}</Text>
        ) : (
          <ActivityIndicator color={t.muted} />
        )}
      </SafeAreaView>
    );
  }

  const photos = x.images.length ? x.images.slice(0, 2) : [];
  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];
  const primary = muscleTag(x.primaryName ?? '', t.dark);
  const sessions = x.history?.sessions ?? [];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title="" />
      <ScrollView contentContainerStyle={styles.content}>
        {photos.length ? (
          <View style={styles.photos}>
            {photos.map((p, i) => (
              <View key={p} style={[styles.photo, { backgroundColor: t.surfaceAlt, borderColor: t.line }]}>
                <Image source={{ uri: p }} style={StyleSheet.absoluteFill} contentFit="cover" />
                {photos.length > 1 ? (
                  <Text style={[type.labelSm, styles.photoTag, { backgroundColor: t.surface, color: t.ink }]}>
                    {i === 0 ? 'Início' : 'Fim'}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.photo, styles.noPhoto, { backgroundColor: t.surfaceAlt, borderColor: t.line }]}>
            <MaterialIcons name="fitness-center" size={40} color={t.subtle} />
          </View>
        )}

        <View style={{ gap: 8 }}>
          <Text style={[type.headlineMd, { color: t.ink }]}>{x.name}</Text>
          <View style={styles.tags}>
            <Text style={[type.labelSm, styles.tag, { backgroundColor: primary.bg, color: primary.fg }]}>
              {x.primaryName}
            </Text>
            {x.secondaryNames.filter(Boolean).map((n) => (
              <Text key={n} style={[type.labelSm, styles.tag, { backgroundColor: t.surfaceAlt, color: t.muted }]}>
                {n}
              </Text>
            ))}
            <Text style={[type.labelSm, styles.tag, { backgroundColor: t.surfaceAlt, color: t.muted }]}>
              {x.equipmentName}
            </Text>
          </View>
        </View>

        <View style={card}>
          <Text style={[type.headlineSm, { color: t.ink, marginBottom: 12 }]}>Como fazer</Text>
          <View style={{ gap: 16 }}>
            {x.steps.map((s, i) => (
              <View key={i} style={styles.step}>
                <View style={[styles.stepNum, { backgroundColor: t.surfaceAlt }]}>
                  <Text style={[type.labelSm, { color: t.ink }]}>{i + 1}</Text>
                </View>
                <Text style={[type.bodyMd, styles.flex, { color: t.muted }]}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {x.focus ? (
          <View style={card}>
            <Text style={[type.headlineSm, { color: t.ink, marginBottom: 8 }]}>Foco</Text>
            <Text style={[type.bodyMd, { color: t.muted }]}>{x.focus}</Text>
          </View>
        ) : null}

        {x.history ? (
          <View style={card}>
            <Text style={[type.headlineSm, { color: t.ink, marginBottom: 12 }]}>Seu histórico</Text>
            {sessions.length ? (
              <>
                {x.history.record ? (
                  <View style={[styles.record, { backgroundColor: t.surfaceLow, borderColor: t.line }]}>
                    <MaterialIcons name="emoji-events" size={18} color={t.goldText} />
                    <Text style={[type.titleMd, { color: t.ink }]}>
                      Recorde {formatNumber(x.history.record)} kg
                      {(() => {
                        const best = sessions.find((s) => s.bestKg === x.history!.record);
                        return best ? ` × ${best.reps}` : '';
                      })()}
                    </Text>
                  </View>
                ) : null}
                {sessions.length > 1 ? <Chart t={t} points={[...sessions].reverse().map((s) => s.bestKg)} /> : null}
                <View style={{ marginTop: 8 }}>
                  {sessions.slice(0, 5).map((s, i) => (
                    <View
                      key={s.workoutId}
                      style={[styles.histRow, i > 0 && { borderTopWidth: 1, borderTopColor: t.line }]}>
                      <Text style={[type.bodyMd, { color: t.muted }]}>{shortDate(s.date)}</Text>
                      <Text style={[type.bodyMd, { color: t.ink }]}>
                        {formatNumber(s.bestKg)} kg × {s.reps}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              <Text style={[type.bodyMd, { color: t.muted }]}>
                Faça este exercício num treino para ver sua evolução aqui.
              </Text>
            )}
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.bottom}>
        <Button title={session ? 'Adicionar ao treino' : 'Começar treino com este'} onPress={add} />
      </View>
    </SafeAreaView>
  );
}

// Evolução da carga máxima, do treino mais antigo ao mais recente.
function Chart({ t, points }: { t: Theme; points: number[] }) {
  const [w, setW] = useState(300);
  const h = 110;
  const left = 40;
  const top = 10;
  const bottom = 10;
  const min = Math.floor(Math.min(...points) / 5) * 5;
  const max = Math.max(min + 5, Math.ceil(Math.max(...points) / 5) * 5);
  const x = (i: number) => left + 10 + (i * (w - left - 24)) / (points.length - 1);
  const y = (v: number) => top + ((max - v) * (h - top - bottom)) / (max - min);
  const line = points.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
  const area = `${line} L${x(points.length - 1)},${h - bottom} L${x(0)},${h - bottom} Z`;
  const ticks = [max, (max + min) / 2, min];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ marginTop: 16 }}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.gold} stopOpacity={0.25} />
            <Stop offset="1" stopColor={t.gold} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {ticks.map((v) => (
          <Line key={v} x1={left} x2={w} y1={y(v)} y2={y(v)} stroke={t.line} strokeDasharray="3 4" />
        ))}
        {ticks.map((v) => (
          <SvgText key={`l${v}`} x={0} y={y(v) + 4} fontSize={10} fill={t.subtle}>
            {`${formatNumber(v)} kg`}
          </SvgText>
        ))}
        <Path d={area} fill="url(#fill)" />
        <Path d={line} stroke={t.goldText} strokeWidth={2} fill="none" />
        {points.map((v, i) => {
          const last = i === points.length - 1;
          return (
            <Circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r={last ? 5 : 3.5}
              fill={last ? t.gold : t.surface}
              stroke={t.goldText}
              strokeWidth={1.5}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  content: { paddingHorizontal: 16, paddingBottom: 24, gap: 20 },
  photos: { flexDirection: 'row', gap: 8 },
  photo: { flex: 1, height: 220, borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  noPhoto: { flex: 0, alignItems: 'center', justifyContent: 'center', height: 160 },
  photoTag: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepNum: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  record: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 8, padding: 12 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  bottom: { padding: 16 },
});
