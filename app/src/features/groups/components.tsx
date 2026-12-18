import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MoonPhase } from '@/components/moon-phase';
import { weekDays } from '@/features/onboarding/options';
import { fonts, type, useTheme } from '@/theme';

const initials = (name: string) =>
  name
    .split(' ')
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

// Foto do grupo, ou as iniciais em serifa num quadrado arredondado.
export function GroupAvatar({
  name,
  image,
  size = 44,
  highlight,
}: {
  name: string;
  image: string | null;
  size?: number;
  highlight?: boolean;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 5,
          backgroundColor: highlight ? t.goldSoft : t.surfaceLow,
          borderColor: t.line,
        },
      ]}>
      {image ? (
        <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <Text style={{ fontFamily: fonts.serif, fontSize: size * 0.4, color: highlight ? t.onGoldSoft : t.goldText }}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
}

// Sequência no grupo: a lua enche ao longo de 30 dias.
export function StreakMoon({ streak, size = 16 }: { streak: number; size?: number }) {
  const t = useTheme();
  return (
    <View style={styles.streak}>
      <View style={[styles.moonRing, { width: size + 2, height: size + 2, borderColor: t.gold }]}>
        <MoonPhase fraction={Math.min(1, streak / 30)} size={size} color={t.gold} />
      </View>
      <Text style={[type.headlineSm, { color: t.ink }]}>{streak}</Text>
    </View>
  );
}

// Escolha das folgas da semana (D S T Q Q S S), com limite.
export function DayPicker({ value, onChange, max }: { value: number[]; onChange: (v: number[]) => void; max: number }) {
  const t = useTheme();
  const toggle = (i: number) => {
    if (value.includes(i)) onChange(value.filter((x) => x !== i));
    else if (max > 0) onChange(value.length < max ? [...value, i] : [...value.slice(1), i]);
  };
  return (
    <View style={styles.days}>
      {weekDays.map((d, i) => {
        const on = value.includes(i);
        return (
          <Pressable
            key={i}
            accessibilityRole="checkbox"
            accessibilityLabel={d.name}
            accessibilityState={{ checked: on, disabled: max === 0 }}
            onPress={() => toggle(i)}
            style={[
              styles.day,
              on
                ? { backgroundColor: t.ink, borderColor: t.ink }
                : { backgroundColor: t.surface, borderColor: t.hairline },
              max === 0 && { opacity: 0.4 },
            ]}>
            <Text style={[type.labelLg, { color: on ? t.bg : t.ink }]}>{d.short}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  moonRing: { borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  days: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  day: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
