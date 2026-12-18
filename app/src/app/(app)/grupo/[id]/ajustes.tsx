import { Href, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Segmented } from '@/components/segmented';
import { TopBar } from '@/components/top-bar';
import { GroupDetail, useGroup, useGroupRestDays, useLeaveGroup, useUpdateGroup } from '@/features/groups/api';
import { DayPicker } from '@/features/groups/components';
import { cardShadow, type, useTheme } from '@/theme';

export default function GroupSettings() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useGroup(id);
  if (!q.data) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
        <TopBar title="Ajustes do grupo" />
        <ActivityIndicator color={t.muted} />
      </SafeAreaView>
    );
  }
  return <Form g={q.data} />;
}

function Form({ g }: { g: GroupDetail }) {
  const t = useTheme();
  const rest = useGroupRestDays(g.id);
  const update = useUpdateGroup(g.id);
  const leave = useLeaveGroup(g.id);
  const [days, setDays] = useState(g.myRestDays);
  const [name, setName] = useState(g.name);
  const [visibility, setVisibility] = useState(g.visibility);
  const [max, setMax] = useState(g.maxRestDays);
  const [msg, setMsg] = useState<string | null>(null);
  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];

  const saveDays = () =>
    rest.mutate(days, { onSuccess: () => setMsg('Folgas salvas.'), onError: (e) => setMsg(e.message) });
  const saveRules = () =>
    update.mutate(
      { name: name.trim(), visibility, maxRestDays: max },
      { onSuccess: () => setMsg('Regras salvas.'), onError: (e) => setMsg(e.message) },
    );

  const exit = () => {
    const go = () => leave.mutate(undefined, { onSuccess: () => router.replace('/grupos' as Href) });
    const text = g.isOwner
      ? 'Você criou este grupo. Ao sair, o membro mais antigo passa a cuidar dele.'
      : 'Sua sequência neste grupo será perdida.';
    if (Platform.OS === 'web') {
      if (window.confirm(`Sair do grupo?\n${text}`)) go();
      return;
    }
    Alert.alert('Sair do grupo?', text, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title="Ajustes do grupo" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {msg ? <Text style={[type.bodyMd, { color: t.goldText, textAlign: 'center' }]}>{msg}</Text> : null}

        <View style={card}>
          <Text style={[type.titleMd, { color: t.ink }]}>Suas folgas neste grupo</Text>
          <Text style={[type.bodyMd, { color: t.muted, marginTop: 2, marginBottom: 14 }]}>
            {g.maxRestDays ? `Este grupo permite até ${g.maxRestDays} por semana` : 'Este grupo não tem folgas'}
          </Text>
          <DayPicker value={days} onChange={setDays} max={g.maxRestDays} />
          <View style={{ marginTop: 16 }}>
            <Button title="Salvar folgas" variant="outline" onPress={saveDays} loading={rest.isPending} />
          </View>
        </View>

        {g.inviteCode ? (
          <View style={card}>
            <Text style={[type.titleMd, { color: t.ink }]}>Código de convite</Text>
            <Text style={[type.headlineMd, { color: t.ink, letterSpacing: 4, marginTop: 6 }]}>{g.inviteCode}</Text>
          </View>
        ) : null}

        {g.isOwner ? (
          <View style={card}>
            <Text style={[type.titleMd, { color: t.ink, marginBottom: 12 }]}>Regras do grupo</Text>
            <Text style={[type.labelLg, { color: t.ink }]}>Nome</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              maxLength={40}
              style={[type.bodyLg, styles.input, { color: t.ink, borderColor: t.hairline }]}
            />
            <Text style={[type.labelLg, { color: t.ink, marginTop: 16, marginBottom: 8 }]}>Quem pode entrar</Text>
            <Segmented
              value={visibility}
              onChange={setVisibility}
              options={[
                { value: 'invite', label: 'Só por convite' },
                { value: 'public', label: 'Público' },
              ]}
            />
            <Text style={[type.labelLg, { color: t.ink, marginTop: 16, marginBottom: 8 }]}>Folgas por semana</Text>
            <View style={styles.counts}>
              {[0, 1, 2, 3, 4].map((n) => (
                <Pressable
                  key={n}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: n === max }}
                  onPress={() => setMax(n)}
                  style={[
                    styles.count,
                    n === max ? { backgroundColor: t.ink, borderColor: t.ink } : { borderColor: t.hairline },
                  ]}>
                  <Text style={[type.titleMd, { color: n === max ? t.bg : t.ink }]}>{n}</Text>
                </Pressable>
              ))}
            </View>
            {max < g.maxRestDays ? (
              <Text style={[type.bodyMd, { color: t.muted, marginTop: 8 }]}>
                Quem tiver mais folgas que o novo limite perde as últimas escolhidas.
              </Text>
            ) : null}
            <View style={{ marginTop: 16 }}>
              <Button title="Salvar regras" variant="outline" onPress={saveRules} loading={update.isPending} />
            </View>
          </View>
        ) : null}

        <Pressable accessibilityRole="button" onPress={exit} style={styles.leave}>
          <Text style={[type.labelLg, { color: t.danger }]}>{leave.isPending ? 'Saindo…' : 'Sair do grupo'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 6,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  counts: { flexDirection: 'row', justifyContent: 'space-between' },
  count: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  leave: { alignItems: 'center', paddingVertical: 12 },
});
