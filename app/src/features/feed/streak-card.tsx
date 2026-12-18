import { StyleSheet, Text, View } from 'react-native';

import { MoonPhase } from '@/components/moon-phase';
import { fonts, useTheme } from '@/theme';

import type { Streak } from './api';

const LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

// Sequência + semana em luas: cada treino enche um pouco; bateu a meta, lua cheia.
export function StreakCard({ streak }: { streak: Streak }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
      <View style={styles.row}>
        <Text>
          <Text style={{ fontFamily: fonts.serif, fontSize: 22, color: t.ink }}>
            {streak.streak} {streak.streak === 1 ? 'dia' : 'dias'}
          </Text>
          <Text style={{ color: t.muted, fontSize: 12 }}> de sequência</Text>
        </Text>
        <Text style={{ color: t.muted, fontSize: 11 }}>
          {streak.doneThisWeek} de {streak.weeklyGoal} na semana
        </Text>
      </View>
      <View style={styles.week}>
        {streak.week.map((d) => {
          const isToday = d.date === streak.today;
          return (
            <View key={d.date} style={styles.day}>
              {d.state === 'done' ? (
                <MoonPhase fraction={d.fraction} size={26} />
              ) : (
                <MoonPhase variant={d.state === 'rest' ? 'rest' : 'future'} size={26} />
              )}
              <Text style={{ fontSize: 10, color: isToday ? t.ink : t.muted, fontWeight: isToday ? '700' : '400' }}>
                {LETTERS[d.weekday]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  week: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  day: { alignItems: 'center', gap: 4 },
});
