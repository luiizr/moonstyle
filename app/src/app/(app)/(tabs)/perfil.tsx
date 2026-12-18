import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Href, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { Avatar } from '@/components/avatar';
import { Logo } from '@/components/logo';
import { Segmented } from '@/components/segmented';
import { useCalendar, useHistory, useProfile, useRecords } from '@/features/workout/api';
import { formatNumber, relativeDay } from '@/lib/format';
import { useMe } from '@/lib/me';
import { cardShadow, Theme, type, useTheme } from '@/theme';

type Tab = 'treinos' | 'recordes' | 'medidas';
const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export default function Perfil() {
  const t = useTheme();
  const me = useMe();
  const username = me.data?.profile?.username;
  const profile = useProfile(username);
  const [tab, setTab] = useState<Tab>('treinos');
  const history = useHistory(username);
  const records = useRecords(username, tab === 'recordes');
  const month = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).slice(0, 7);
  const calendar = useCalendar(username, month);
  const p = profile.data;
  const name = p?.name ?? me.data?.user.name ?? '';
  const items = history.data?.pages.flatMap((pg) => pg.items) ?? [];
  const settings = () => router.push('/configuracoes' as Href);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top']}>
      <AppHeader
        logo={false}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Configurações"
            onPress={settings}
            style={styles.iconBtn}>
            <MaterialIcons name="settings" size={22} color={t.ink} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <View style={[styles.avatar, { borderColor: t.line, backgroundColor: t.surface }, cardShadow(t)]}>
            <Avatar name={name} image={p?.image ?? me.data?.user.image} size={88} />
          </View>
          <Text style={[type.headlineLgMobile, { color: t.ink, marginTop: 8 }]}>{name}</Text>
          {username ? <Text style={[type.bodyMd, { color: t.muted, marginTop: 2 }]}>@{username}</Text> : null}
          <Pressable
            accessibilityRole="button"
            onPress={settings}
            style={[styles.edit, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <Text style={[type.labelLg, { color: t.ink }]}>Editar perfil</Text>
          </Pressable>
        </View>

        <View style={styles.stats}>
          <Stat t={t} value={p?.streak} label="sequência" moon />
          <Stat t={t} value={p?.workouts} label="treinos" />
          <Stat t={t} value={p?.followers} label="seguidores" />
          <Stat t={t} value={p?.following} label="seguindo" />
        </View>

        <MonthCard t={t} month={month} days={calendar.data?.days ?? []} today={calendar.data?.today} />

        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'treinos', label: 'Treinos' },
            { value: 'recordes', label: 'Recordes' },
            { value: 'medidas', label: 'Medidas' },
          ]}
        />

        {tab === 'treinos' ? (
          <View style={{ gap: 12 }}>
            {items.map((w) => (
              <Pressable
                key={w.id}
                accessibilityRole="button"
                onPress={() => router.push(`/post/${w.id}` as Href)}
                style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
                <Text numberOfLines={1} style={[type.headlineSm, { color: t.ink }]}>
                  {w.title}
                </Text>
                <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>
                  {relativeDay(w.startedAt)} · {w.durationMin} min · {formatNumber(w.volumeKg)} kg
                  {w.prsCount ? (
                    <Text style={{ color: t.goldText }}>
                      {'  '}
                      <MaterialIcons name="emoji-events" size={13} color={t.goldText} /> {w.prsCount}{' '}
                      {w.prsCount === 1 ? 'recorde' : 'recordes'}
                    </Text>
                  ) : null}
                </Text>
              </Pressable>
            ))}
            {history.hasNextPage ? (
              <Pressable accessibilityRole="button" onPress={() => history.fetchNextPage()} style={styles.more}>
                {history.isFetchingNextPage ? (
                  <ActivityIndicator color={t.muted} />
                ) : (
                  <Text style={[type.labelLg, { color: t.goldText }]}>Ver mais</Text>
                )}
              </Pressable>
            ) : null}
            {!items.length ? (
              <Empty t={t} text={history.isPending ? 'Carregando…' : 'Seus treinos concluídos aparecem aqui.'} />
            ) : null}
          </View>
        ) : tab === 'recordes' ? (
          <View
            style={[
              styles.card,
              { backgroundColor: t.surface, borderColor: t.line, paddingVertical: 4 },
              cardShadow(t),
            ]}>
            {records.data?.length ? (
              records.data.map((r, i) => (
                <View key={r.name} style={[styles.recordRow, i > 0 && { borderTopWidth: 1, borderTopColor: t.line }]}>
                  <View style={styles.flex}>
                    <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
                      {r.name}
                    </Text>
                    <Text style={[type.labelSm, { color: t.subtle, fontWeight: '400' }]}>
                      {[r.muscle, relativeDay(r.date)].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  <MaterialIcons name="emoji-events" size={16} color={t.goldText} />
                  <Text style={[type.headlineSm, { color: t.ink }]}>{formatNumber(r.weightKg)} kg</Text>
                </View>
              ))
            ) : (
              <Text style={[type.bodyMd, { color: t.muted, paddingVertical: 12 }]}>
                {records.isPending ? 'Carregando…' : 'Seus recordes de carga aparecem aqui depois dos treinos.'}
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.measures}>
            <Measure t={t} label="Peso" value={p?.measures ? `${formatNumber(p.measures.weightKg)} kg` : '—'} />
            <Measure t={t} label="Altura" value={p?.measures ? `${p.measures.heightCm} cm` : '—'} />
            <Measure
              t={t}
              label="IMC"
              value={
                p?.measures
                  ? formatNumber(Math.round((p.measures.weightKg / (p.measures.heightCm / 100) ** 2) * 10) / 10)
                  : '—'
              }
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ t, value, label, moon }: { t: Theme; value?: number; label: string; moon?: boolean }) {
  return (
    <View style={styles.stat}>
      <View style={styles.statValue}>
        <Text style={[type.headlineMd, { color: t.ink }]}>{value ?? '–'}</Text>
        {moon ? <Logo size={18} color={t.gold} /> : null}
      </View>
      <Text style={[type.labelSm, { color: t.muted, fontWeight: '400' }]}>{label}</Text>
    </View>
  );
}

function Measure({ t, label, value }: { t: Theme; label: string; value: string }) {
  return (
    <View style={[styles.card, styles.measure, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <Text style={[type.labelSm, { color: t.muted }]}>{label}</Text>
      <Text style={[type.headlineSm, { color: t.ink, marginTop: 4 }]}>{value}</Text>
    </View>
  );
}

function Empty({ t, text }: { t: Theme; text: string }) {
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
      <Text style={[type.bodyMd, { color: t.muted }]}>{text}</Text>
    </View>
  );
}

// Calendário do mês: lua cheia nos dias com treino, círculo tracejado nos outros e hoje em dourado.
function MonthCard({ t, month, days, today }: { t: Theme; month: string; days: string[]; today?: string }) {
  const [y, m] = month.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const trained = new Set(days);
  const cells: (string | null)[] = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];
  while (cells.length % 7) cells.push(null);
  // Mostra só até a semana de hoje.
  const weeks = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7)).filter(
    (w) => !today || w.some((d) => d && d <= today),
  );

  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <View style={styles.monthHead}>
        <Text style={[type.headlineSm, { color: t.ink }]}>{MONTHS[m - 1]}</Text>
        <Text style={[type.labelLg, { color: t.muted }]}>
          {days.length} {days.length === 1 ? 'treino' : 'treinos'}
        </Text>
      </View>
      <View style={styles.calRow}>
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
          <Text key={i} style={[type.labelSm, styles.calCell, { color: t.subtle }]}>
            {d}
          </Text>
        ))}
      </View>
      {weeks.map((week, r) => (
        <View key={r} style={styles.calRow}>
          {week.map((d, i) => {
            if (!d) return <View key={i} style={styles.calCell} />;
            const done = trained.has(d);
            const isToday = d === today;
            const future = !!today && d > today;
            return (
              <View
                key={i}
                style={styles.calCell}
                accessibilityLabel={`${Number(d.slice(8))}${done ? ', treinou' : ''}`}>
                {isToday ? (
                  <View style={[styles.today, { backgroundColor: t.goldSoft, borderColor: t.gold }]}>
                    {done ? <Logo size={14} color={t.goldText} /> : null}
                  </View>
                ) : done ? (
                  <View style={[styles.dot, { backgroundColor: t.ink }]}>
                    <Logo size={14} color={t.surface} />
                  </View>
                ) : (
                  <View style={[styles.dot, styles.dashed, { borderColor: t.hairline, opacity: future ? 0.5 : 1 }]} />
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 24 },
  head: { alignItems: 'center', paddingTop: 4 },
  avatar: { borderRadius: 44, borderWidth: 1, overflow: 'hidden' },
  edit: { marginTop: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  stats: { flexDirection: 'row', paddingVertical: 4 },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  monthHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  calRow: { flexDirection: 'row', marginBottom: 12 },
  calCell: { flex: 1, alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  dot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dashed: { borderWidth: 1, borderStyle: 'dashed' },
  today: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  more: { alignItems: 'center', paddingVertical: 8 },
  recordRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  measures: { flexDirection: 'row', gap: 8 },
  measure: { flex: 1 },
});
