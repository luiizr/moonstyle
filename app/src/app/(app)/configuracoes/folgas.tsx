import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { TopBar } from '@/components/top-bar';
import { joinPt, weekDays } from '@/features/onboarding/options';
import { useUpdateProfile } from '@/features/profile/api';
import { useMe } from '@/lib/me';
import { cardShadow, type, useTheme } from '@/theme';

export default function RestDays() {
  const t = useTheme();
  const me = useMe();
  const update = useUpdateProfile();
  const [days, setDays] = useState<number[]>(me.data?.profile?.restDays ?? []);
  const names = days
    .slice()
    .sort()
    .map((i) => weekDays[i].name);

  const toggle = (i: number) =>
    setDays((d) => (d.includes(i) ? d.filter((x) => x !== i) : d.length < 2 ? [...d, i] : [d[1], i]));

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title="Dias de folga" />
      <View style={styles.content}>
        <Text style={[type.bodyMd, { color: t.muted }]}>Escolha até 2 dias. Folga não quebra sua sequência.</Text>
        <View style={styles.days}>
          {weekDays.map((d, i) => {
            const on = days.includes(i);
            return (
              <Pressable
                key={i}
                accessibilityRole="checkbox"
                accessibilityLabel={d.name}
                accessibilityState={{ checked: on }}
                onPress={() => toggle(i)}
                style={[
                  styles.chip,
                  on ? { backgroundColor: t.ink } : { backgroundColor: t.surface, borderWidth: 1, borderColor: t.line },
                ]}>
                <Text style={[type.labelLg, { color: on ? t.bg : t.ink }]}>{d.short}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
          <Text style={[type.titleMd, { color: t.ink }]}>
            {names.length ? joinPt(names).replace(/^./, (c) => c.toUpperCase()) : 'Sem folga'}
          </Text>
          <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>
            Sua meta passa a ser {7 - days.length} treinos por semana.
          </Text>
        </View>
        {update.isError ? <Text style={[type.bodyMd, { color: t.danger }]}>{update.error.message}</Text> : null}
      </View>
      <View style={styles.bottom}>
        <Button
          title="Salvar"
          loading={update.isPending}
          onPress={() => update.mutate({ restDays: days }, { onSuccess: () => router.back() })}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 8, gap: 20 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  chip: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  bottom: { padding: 16 },
});
