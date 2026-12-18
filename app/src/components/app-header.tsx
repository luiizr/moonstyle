import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/logo';
import { fonts, type, useTheme } from '@/theme';

// Cabeçalho das abas: logo e nome à esquerda, ações à direita.
export function AppHeader({ right, logo = true }: { right?: ReactNode; logo?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.header, { backgroundColor: t.bg }]}>
      <View style={styles.row}>
        {logo ? <Logo size={34} color={t.dark ? t.gold : t.ink} /> : null}
        <Text style={[type.headlineSm, { fontFamily: fonts.serifSemi, color: t.ink, letterSpacing: -0.2 }]}>Stride</Text>
      </View>
      <View style={styles.row}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
