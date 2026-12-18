import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Href, router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { useGroups } from '@/features/groups/api';
import { GroupAvatar, StreakMoon } from '@/features/groups/components';
import { cardShadow, type, useTheme } from '@/theme';

const members = (n: number) => `${n} ${n === 1 ? 'membro' : 'membros'}`;

export default function Grupos() {
  const t = useTheme();
  const q = useGroups();
  const mine = q.data?.groups ?? [];
  const discover = q.data?.discover ?? [];
  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top']}>
      <AppHeader
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Criar grupo"
            onPress={() => router.push('/grupo/novo' as Href)}
            style={styles.iconBtn}>
            <MaterialIcons name="add" size={26} color={t.ink} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.headlineLgMobile, { color: t.ink }]}>Grupos</Text>
        {q.isPending ? <ActivityIndicator color={t.muted} /> : null}
        {q.isError ? <Text style={[type.bodyMd, { color: t.danger }]}>{q.error.message}</Text> : null}

        {q.data ? (
          <View style={styles.section}>
            <Text style={[type.labelSm, styles.label, { color: t.muted }]}>MEUS GRUPOS</Text>
            {mine.length ? (
              mine.map((g, i) => {
                const missing = !g.postedToday && !g.restToday;
                return (
                  <Pressable
                    key={g.id}
                    accessibilityRole="button"
                    onPress={() => router.push(`/grupo/${g.id}` as Href)}
                    style={[card, styles.row]}>
                    <GroupAvatar name={g.name} image={g.imageUrl} highlight={i === 0} />
                    <View style={styles.flex}>
                      <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
                        {g.name}
                      </Text>
                      <Text numberOfLines={1} style={[type.bodyMd, { color: t.muted }]}>
                        {members(g.members)} · {g.rank === 1 ? 'você está em 1º' : `${g.rank}º lugar`}
                      </Text>
                    </View>
                    <View style={styles.right}>
                      <StreakMoon streak={g.myStreak} />
                      {missing ? (
                        <Text style={[type.labelSm, { color: t.danger }]}>falta sua foto hoje</Text>
                      ) : g.restToday && !g.postedToday ? (
                        <Text style={[type.labelSm, { color: t.subtle }]}>folga hoje</Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View style={card}>
                <Text style={[type.titleMd, { color: t.ink }]}>Treine junto com seus amigos</Text>
                <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>
                  Crie um grupo e chame a galera: cada um posta a foto do treino do dia e quem mantiver a sequência sobe
                  no ranking.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/grupo/novo' as Href)}
                  style={[styles.cta, { backgroundColor: t.gold }]}>
                  <Text style={[type.labelLg, { color: '#1B1C1A' }]}>Criar um grupo</Text>
                </Pressable>
              </View>
            )}
          </View>
        ) : null}

        {discover.length ? (
          <View style={styles.section}>
            <Text style={[type.labelSm, styles.label, { color: t.muted }]}>GRUPOS PÚBLICOS</Text>
            {discover.map((g) => (
              <View key={g.id} style={[card, styles.row]}>
                <View style={styles.flex}>
                  <Text numberOfLines={1} style={[type.titleMd, { color: t.ink }]}>
                    {g.name}
                  </Text>
                  <Text style={[type.bodyMd, { color: t.muted }]}>
                    {members(g.members)} ·{' '}
                    {g.maxRestDays === 0
                      ? 'sem folgas'
                      : `até ${g.maxRestDays} ${g.maxRestDays === 1 ? 'folga' : 'folgas'}`}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Entrar em ${g.name}`}
                  onPress={() => router.push(`/grupo/entrar?id=${g.id}` as Href)}
                  style={[styles.join, { borderColor: t.hairline, backgroundColor: t.surface }]}>
                  <Text style={[type.labelLg, { color: t.ink }]}>Entrar</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/grupo/entrar' as Href)}
          style={[styles.code, { borderColor: t.hairline, backgroundColor: t.surface }]}>
          <MaterialIcons name="confirmation-number" size={18} color={t.ink} />
          <Text style={[type.labelLg, { color: t.ink }]}>Entrar com código de convite</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 24 },
  section: { gap: 12 },
  label: { letterSpacing: 0.6 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  right: { alignItems: 'flex-end', gap: 2 },
  cta: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10, marginTop: 14 },
  join: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  code: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 14,
  },
});
