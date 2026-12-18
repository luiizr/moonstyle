import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Href, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { TopBar } from '@/components/top-bar';
import { useGroup, useInvite, useJoinGroup } from '@/features/groups/api';
import { DayPicker, GroupAvatar } from '@/features/groups/components';
import { useMe } from '@/lib/me';
import { cardShadow, type, useTheme } from '@/theme';

// Entrar num grupo: pelo código de convite ou, no caso de grupo público, direto pela lista.
export default function JoinGroup() {
  const t = useTheme();
  const params = useLocalSearchParams<{ id?: string; codigo?: string }>();
  const me = useMe();
  const [code, setCode] = useState((params.codigo ?? '').toUpperCase());
  const invite = useInvite(params.id ? '' : code);
  const publicGroup = useGroup(params.id);
  const join = useJoinGroup();
  const g = params.id
    ? publicGroup.data && {
        id: publicGroup.data.id,
        name: publicGroup.data.name,
        imageUrl: publicGroup.data.imageUrl,
        maxRestDays: publicGroup.data.maxRestDays,
        members: publicGroup.data.ranking.length,
        ownerName: publicGroup.data.ranking.find((r) => r.role === 'owner')?.user.name ?? null,
      }
    : invite.data;
  const [restDays, setRestDays] = useState<number[]>(me.data?.profile?.restDays ?? []);
  const days = g ? restDays.slice(0, g.maxRestDays) : restDays;
  const already = params.id && publicGroup.data?.isMember;

  const submit = () => {
    if (!g) return;
    join.mutate(
      { id: g.id, restDays: days, code: params.id ? undefined : code },
      { onSuccess: () => router.replace(`/grupo/${g.id}` as Href) },
    );
  };

  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];
  const workDays = 7 - (g?.maxRestDays ? days.length : 0);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title={g ? '' : 'Entrar com código'} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!params.id && !g ? (
          <View style={card}>
            <Text style={[type.labelLg, { color: t.ink }]}>Código de convite</Text>
            <TextInput
              value={code}
              onChangeText={(v) =>
                setCode(
                  v
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, '')
                    .slice(0, 6),
                )
              }
              placeholder="Ex.: K7M2QX"
              placeholderTextColor={t.subtle}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              style={[type.headlineSm, styles.code, { color: t.ink, borderColor: t.hairline }]}
            />
            <Text style={[type.bodyMd, { color: invite.isError ? t.danger : t.muted, marginTop: 8 }]}>
              {invite.isError ? invite.error.message : 'Peça o código de 6 letras para quem criou o grupo.'}
            </Text>
            {invite.isFetching ? <ActivityIndicator style={{ marginTop: 8 }} color={t.muted} /> : null}
          </View>
        ) : null}

        {params.id && publicGroup.isPending ? <ActivityIndicator color={t.muted} /> : null}

        {g ? (
          <>
            <View style={styles.head}>
              <GroupAvatar name={g.name} image={g.imageUrl} size={64} highlight />
              <Text style={[type.headlineLgMobile, { color: t.ink, textAlign: 'center' }]}>{g.name}</Text>
              <Text style={[type.bodyMd, { color: t.muted }]}>
                {g.members} {g.members === 1 ? 'membro' : 'membros'}
                {g.ownerName ? ` · criado por ${g.ownerName.split(' ')[0]}` : ''}
              </Text>
            </View>

            {g.maxRestDays > 0 ? (
              <View style={card}>
                <Text style={[type.titleMd, { color: t.ink }]}>Suas folgas neste grupo</Text>
                <Text style={[type.bodyMd, { color: t.muted, marginTop: 2, marginBottom: 14 }]}>
                  Este grupo permite até {g.maxRestDays} por semana
                </Text>
                <DayPicker value={days} onChange={setRestDays} max={g.maxRestDays} />
              </View>
            ) : null}

            <View style={card}>
              <View style={styles.rule}>
                <View style={[styles.ruleIcon, { backgroundColor: t.goldSoft }]}>
                  <MaterialIcons name="photo-camera" size={20} color={t.goldText} />
                </View>
                <Text style={[type.bodyMd, styles.flex, { color: t.ink }]}>
                  {workDays === 7
                    ? 'Poste a foto do treino todos os dias'
                    : `Poste a foto do treino nos outros ${workDays} dias`}
                </Text>
              </View>
              <View style={[styles.sep, { backgroundColor: t.line }]} />
              <View style={styles.rule}>
                <View style={[styles.ruleIcon, { backgroundColor: t.goldSoft }]}>
                  <MaterialIcons name="local-fire-department" size={20} color={t.goldText} />
                </View>
                <Text style={[type.bodyMd, styles.flex, { color: t.ink }]}>
                  Sem foto num dia de treino, sua sequência no grupo zera
                </Text>
              </View>
            </View>
            {join.isError ? (
              <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{join.error.message}</Text>
            ) : null}
          </>
        ) : null}
      </ScrollView>
      {g ? (
        <View style={styles.bottom}>
          {already ? (
            <Button title="Abrir grupo" onPress={() => router.replace(`/grupo/${g.id}` as Href)} />
          ) : (
            <Button title="Entrar no grupo" onPress={submit} loading={join.isPending} />
          )}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24, gap: 20 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  code: {
    borderBottomWidth: 1,
    paddingVertical: 8,
    marginTop: 6,
    letterSpacing: 4,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  head: { alignItems: 'center', gap: 6, marginBottom: 4 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ruleIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  sep: { height: 1, marginVertical: 14 },
  bottom: { padding: 16 },
});
