import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Href, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { Segmented } from '@/components/segmented';
import { TopBar } from '@/components/top-bar';
import {
  ChatEvent,
  ChatMessage,
  GroupDetail,
  useGroup,
  useGroupCalendar,
  useGroupChat,
  useGroupCheckins,
  usePostCheckin,
  useSendMessage,
} from '@/features/groups/api';
import { StreakMoon } from '@/features/groups/components';
import { useMe } from '@/lib/me';
import { cardShadow, Theme, type, useTheme } from '@/theme';

type Tab = 'ranking' | 'fotos' | 'chat';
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
const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const todayKey = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

function say(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(msg);
  else Alert.alert(title, msg);
}

export default function GroupScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useGroup(id);
  const [tab, setTab] = useState<Tab>('ranking');
  const g = q.data;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar
        title={g?.name ?? ''}
        right={
          g?.isMember ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ajustes do grupo"
              onPress={() => router.push(`/grupo/${id}/ajustes` as Href)}
              hitSlop={8}>
              <MaterialIcons name="settings" size={22} color={t.ink} />
            </Pressable>
          ) : null
        }
      />
      {!g ? (
        q.isError ? (
          <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center', padding: 24 }]}>{q.error.message}</Text>
        ) : (
          <ActivityIndicator color={t.muted} />
        )
      ) : !g.isMember ? (
        <View style={{ padding: 16 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace(`/grupo/entrar?id=${g.id}` as Href)}
            style={[styles.goldPill, { backgroundColor: t.gold, alignSelf: 'center' }]}>
            <Text style={[type.labelLg, { color: '#1B1C1A' }]}>Entrar no grupo</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.tabs}>
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: 'ranking', label: 'Ranking' },
                { value: 'fotos', label: 'Fotos' },
                { value: 'chat', label: 'Chat' },
              ]}
            />
          </View>
          {tab === 'ranking' ? (
            <Ranking g={g} t={t} />
          ) : tab === 'fotos' ? (
            <Photos g={g} t={t} />
          ) : (
            <Chat g={g} t={t} />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

function usePickAndPost(groupId: string) {
  const post = usePostCheckin(groupId);
  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 1,
    });
    if (r.canceled) return;
    post.mutate(r.assets[0].uri, { onError: (e) => say('Não foi possível postar', e.message) });
  };
  return { pick, posting: post.isPending };
}

function Ranking({ g, t }: { g: GroupDetail; t: Theme }) {
  const me = useMe();
  const myId = me.data?.user.id;
  const mine = g.ranking.find((r) => r.user.id === myId);
  const { pick, posting } = usePickAndPost(g.id);
  const missing = mine && !mine.postedAt && !mine.restToday;
  // Empate na sequência divide a posição.
  const places = g.ranking.map((r) => 1 + g.ranking.findIndex((x) => x.streak === r.streak));

  const invite = () => {
    const msg = `Bora treinar comigo no Stride! Entre no grupo "${g.name}" com o código ${g.inviteCode}.`;
    if (Platform.OS === 'web') {
      navigator.clipboard?.writeText(msg);
      window.alert(`Convite copiado:\n\n${msg}`);
    } else Share.share({ message: msg });
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.scroll}>
        {missing ? (
          <View style={[styles.alert, { backgroundColor: t.surface, borderColor: t.danger }]}>
            <View style={[styles.alertIcon, { backgroundColor: t.dark ? '#3A1F1C' : '#FDE8E6' }]}>
              <MaterialIcons name="photo-camera" size={20} color={t.danger} />
            </View>
            <Text style={[type.bodyMd, styles.flex, { color: t.ink }]}>Você ainda não postou hoje</Text>
            <Pressable
              accessibilityRole="button"
              onPress={pick}
              disabled={posting}
              style={[styles.goldPill, { backgroundColor: t.gold }]}>
              {posting ? (
                <ActivityIndicator color="#1B1C1A" />
              ) : (
                <Text style={[type.labelLg, { color: '#1B1C1A' }]}>Postar foto</Text>
              )}
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.list, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
          {g.ranking.map((r, i) => {
            const isMe = r.user.id === myId;
            const place = places[i];
            const status = r.postedAt
              ? { text: `postou às ${hhmm(r.postedAt)}`, color: t.muted }
              : r.restToday
                ? { text: 'folga hoje', color: t.muted }
                : { text: isMe ? 'falta a foto de hoje' : 'ainda não postou', color: isMe ? t.danger : t.subtle };
            return (
              <View
                key={r.user.id}
                style={[
                  styles.rankRow,
                  i > 0 && { borderTopWidth: 1, borderTopColor: t.line },
                  isMe && { backgroundColor: t.surfaceLow },
                ]}>
                <View style={[styles.place, place === 1 && { backgroundColor: t.goldSoft }]}>
                  <Text style={[type.headlineSm, { color: place === 1 ? t.goldText : t.muted }]}>{place}</Text>
                </View>
                <Avatar name={r.user.name} image={r.user.image} size={44} />
                <View style={styles.flex}>
                  <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
                    {isMe ? 'Você' : r.user.name}
                  </Text>
                  <Text style={[type.bodyMd, { color: status.color }]}>{status.text}</Text>
                </View>
                <StreakMoon streak={r.streak} />
              </View>
            );
          })}
        </View>
      </ScrollView>
      {g.inviteCode ? (
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={invite}
            style={[styles.invite, { borderColor: t.hairline, backgroundColor: t.surface }]}>
            <MaterialIcons name="share" size={18} color={t.ink} />
            <Text style={[type.labelLg, { color: t.ink }]}>Convidar · código {g.inviteCode}</Text>
          </Pressable>
        </View>
      ) : null}
    </>
  );
}

function Photos({ g, t }: { g: GroupDetail; t: Theme }) {
  const today = todayKey();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState(today);
  const cal = useGroupCalendar(g.id, month);
  const checkins = useGroupCheckins(g.id, day);
  const [y, m] = month.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map(cal.data?.days.map((d) => [d.day, d]));
  const cells: (string | null)[] = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];
  while (cells.length % 7) cells.push(null);
  const shift = (d: number) => {
    const n = new Date(Date.UTC(y, m - 1 + d, 1)).toISOString().slice(0, 7);
    if (n <= today.slice(0, 7)) setMonth(n);
  };
  const dayDate = new Date(`${day}T12:00:00Z`);
  const items = checkins.data?.items ?? [];

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={[styles.calCard, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
        <View style={styles.calHead}>
          <Text style={[type.headlineMd, { color: t.ink }]}>{MONTHS[m - 1]}</Text>
          <View style={styles.nav}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              onPress={() => shift(-1)}
              hitSlop={8}>
              <MaterialIcons name="chevron-left" size={24} color={t.ink} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={() => shift(1)} hitSlop={8}>
              <MaterialIcons name="chevron-right" size={24} color={month >= today.slice(0, 7) ? t.hairline : t.ink} />
            </Pressable>
          </View>
        </View>
        <View style={styles.week}>
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
            <Text key={i} style={[type.labelSm, styles.cell, { color: t.subtle, textAlign: 'center' }]}>
              {d}
            </Text>
          ))}
        </View>
        {Array.from({ length: cells.length / 7 }, (_, r) => (
          <View key={r} style={styles.week}>
            {cells.slice(r * 7, r * 7 + 7).map((d, i) => {
              if (!d) return <View key={i} style={styles.cell} />;
              const info = byDay.get(d);
              const future = d > today;
              const selected = d === day;
              const isToday = d === today;
              return (
                <View key={i} style={styles.cell}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Dia ${Number(d.slice(8))}${info ? `, ${info.count} fotos` : ''}`}
                    disabled={future}
                    onPress={() => setDay(d)}
                    style={[
                      styles.dayBox,
                      { backgroundColor: isToday ? t.goldSoft : t.surfaceLow },
                      selected && { borderWidth: 2, borderColor: t.ink },
                      isToday && !selected && { borderWidth: 1.5, borderColor: t.gold },
                    ]}>
                    {info ? (
                      <Image source={{ uri: info.cover }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    ) : null}
                    <Text
                      style={[
                        type.labelSm,
                        info ? styles.dayBadge : { color: future ? t.hairline : isToday ? t.goldText : t.muted },
                      ]}>
                      {Number(d.slice(8))}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={[type.titleMd, { color: t.ink }]}>
        {WEEKDAYS[dayDate.getUTCDay()]}, {dayDate.getUTCDate()} · {items.length} de {cal.data?.members ?? '–'} postaram
      </Text>
      {checkins.isPending ? <ActivityIndicator color={t.muted} /> : null}
      <View style={styles.photoGrid}>
        {items.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={`Foto de ${c.user.name}`}
            disabled={!c.workoutId}
            onPress={() => router.push(`/post/${c.workoutId}` as Href)}
            style={[styles.photo, { backgroundColor: t.surfaceAlt }]}>
            <Image source={{ uri: c.photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={[styles.photoAvatar, { borderColor: '#FFFFFF' }]}>
              <Avatar name={c.user.name} image={c.user.image} size={24} />
            </View>
          </Pressable>
        ))}
      </View>
      {checkins.data && !items.length ? (
        <Text style={[type.bodyMd, { color: t.muted }]}>Ninguém postou neste dia.</Text>
      ) : null}
    </ScrollView>
  );
}

type Entry = { kind: 'msg'; at: string; m: ChatMessage } | { kind: 'event'; at: string; e: ChatEvent };

function dayLabel(iso: string) {
  const d = new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const today = todayKey();
  const y = new Date(Date.now() - 86400000).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  if (d === today) return 'Hoje';
  if (d === y) return 'Ontem';
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
}

function Chat({ g, t }: { g: GroupDetail; t: Theme }) {
  const me = useMe();
  const myId = me.data?.user.id;
  const chat = useGroupChat(g.id);
  const send = useSendMessage(g.id);
  const [text, setText] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const entries: Entry[] = [
    ...(chat.data?.messages ?? []).map((m) => ({ kind: 'msg' as const, at: m.createdAt, m })),
    ...(chat.data?.events ?? []).map((e) => ({ kind: 'event' as const, at: e.createdAt, e })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const total = entries.length;

  useEffect(() => {
    scroll.current?.scrollToEnd({ animated: false });
  }, [total]);

  const submit = () => {
    const body = text.trim();
    if (!body) return;
    send.mutate(body, { onSuccess: () => setText(''), onError: (e) => say('Mensagem não enviada', e.message) });
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scroll} contentContainerStyle={[styles.scroll, { gap: 10 }]}>
        {chat.isPending ? <ActivityIndicator color={t.muted} /> : null}
        {chat.data && !total ? (
          <Text style={[type.bodyMd, { color: t.muted, textAlign: 'center', marginTop: 24 }]}>
            Nenhuma mensagem ainda. Puxe o assunto!
          </Text>
        ) : null}
        {entries.map((x, i) => {
          const label = dayLabel(x.at);
          const showDay = i === 0 || dayLabel(entries[i - 1].at) !== label;
          const prev = entries[i - 1];
          const author = x.kind === 'msg' ? x.m.user : x.e.user;
          const sameAuthor = !showDay && prev?.kind === 'msg' && x.kind === 'msg' && prev.m.user.id === author.id;
          return (
            <View key={x.kind + (x.kind === 'msg' ? x.m.id : x.e.id)} style={{ gap: 10 }}>
              {showDay ? (
                <Text style={[type.labelSm, { color: t.subtle, textAlign: 'center', marginTop: 4 }]}>{label}</Text>
              ) : null}
              {x.kind === 'event' ? (
                <View style={[styles.event, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
                  <Image source={{ uri: x.e.photoUrl }} style={[styles.eventImg, { backgroundColor: t.surfaceAlt }]} />
                  <Text style={[type.bodyMd, styles.flex, { color: t.muted }]}>
                    <Text style={{ color: t.ink, fontWeight: '600' }}>
                      {author.id === myId ? 'Você' : author.name.split(' ')[0]}
                    </Text>{' '}
                    postou a foto do treino
                  </Text>
                  <Text style={[type.labelSm, { color: t.subtle }]}>{hhmm(x.at)}</Text>
                </View>
              ) : author.id === myId ? (
                <View style={[styles.mine, { backgroundColor: t.dark ? t.line : t.ink }]}>
                  <Text style={[type.bodyMd, { color: t.dark ? t.ink : '#FFFFFF' }]}>{x.m.body}</Text>
                </View>
              ) : (
                <View style={styles.theirsRow}>
                  <View style={{ width: 32 }}>
                    {!sameAuthor ? <Avatar name={author.name} image={author.image} size={32} /> : null}
                  </View>
                  <View style={styles.theirsCol}>
                    {!sameAuthor ? (
                      <Text style={[type.labelSm, { color: t.muted, marginLeft: 4 }]}>{author.name.split(' ')[0]}</Text>
                    ) : null}
                    <View style={[styles.theirs, { backgroundColor: t.surface, borderColor: t.line }]}>
                      <Text style={[type.bodyMd, { color: t.ink }]}>{x.m.body}</Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Mensagem"
          placeholderTextColor={t.subtle}
          maxLength={1000}
          onSubmitEditing={submit}
          returnKeyType="send"
          style={[type.bodyLg, styles.msgInput, { color: t.ink, backgroundColor: t.surface, borderColor: t.line }]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar"
          onPress={submit}
          disabled={send.isPending || !text.trim()}
          style={[styles.send, { backgroundColor: t.gold, opacity: text.trim() ? 1 : 0.6 }]}>
          <MaterialIcons name="send" size={18} color="#1B1C1A" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  tabs: { paddingHorizontal: 16, paddingBottom: 12 },
  scroll: { paddingHorizontal: 16, paddingBottom: 24, gap: 16 },
  goldPill: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8, minWidth: 96, alignItems: 'center' },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 12, padding: 14 },
  alertIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  list: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  place: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 16 },
  invite: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 14,
  },
  calCard: { borderWidth: 1, borderRadius: 12, padding: 16 },
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  nav: { flexDirection: 'row', gap: 16 },
  week: { flexDirection: 'row', marginBottom: 6 },
  cell: { flex: 1, alignItems: 'center' },
  dayBox: {
    width: '90%',
    aspectRatio: 1,
    borderRadius: 8,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadge: {
    position: 'absolute',
    right: 3,
    bottom: 2,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 3,
  },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: { width: '31.5%', aspectRatio: 1, borderRadius: 8, overflow: 'hidden' },
  photoAvatar: { position: 'absolute', left: 6, bottom: 6, borderWidth: 1.5, borderRadius: 999, overflow: 'hidden' },
  event: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 12, padding: 10 },
  eventImg: { width: 44, height: 44, borderRadius: 6 },
  mine: { alignSelf: 'flex-end', maxWidth: '80%', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  theirsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '85%' },
  theirsCol: { gap: 4, flexShrink: 1 },
  theirs: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  msgInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
