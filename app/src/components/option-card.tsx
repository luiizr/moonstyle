import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, type, useTheme } from '@/theme';

export type OptionIcon = ComponentProps<typeof MaterialIcons>['name'];

type Props = {
  icon?: OptionIcon;
  title: string;
  description?: string;
  badge?: string;
  selected: boolean;
  onPress: () => void;
  // Marcador à direita: 'dot' (círculo dourado com ponto), 'check' (círculo dourado com visto) ou 'ring' (aro escuro com miolo dourado).
  indicator?: 'dot' | 'check' | 'ring';
};

// Cartão de escolha do design: branco, borda escura quando marcado e ícone num círculo dourado.
export function OptionCard({ icon, title, description, badge, selected, onPress, indicator = 'dot' }: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        cardShadow(t),
        {
          backgroundColor: t.surface,
          borderColor: selected ? t.ink : t.line,
          borderWidth: selected ? 1.5 : 1,
          margin: selected ? 0 : 0.5,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: selected ? t.goldSoft : t.surfaceLow }]}>
          <MaterialIcons name={icon} size={22} color={selected ? (t.dark ? t.gold : t.goldText) : t.ink} />
        </View>
      ) : null}
      <View style={styles.flex}>
        <View style={styles.titleRow}>
          <Text style={[type.titleMd, { color: t.ink }]}>{title}</Text>
          {badge ? (
            <Text style={[type.labelSm, styles.badge, { backgroundColor: t.goldSoft, color: t.goldText }]}>
              {badge}
            </Text>
          ) : null}
        </View>
        {description ? <Text style={[type.bodyMd, { color: t.muted, marginTop: 2 }]}>{description}</Text> : null}
      </View>
      <Indicator kind={indicator} selected={selected} />
    </Pressable>
  );
}

function Indicator({ kind, selected }: { kind: 'dot' | 'check' | 'ring'; selected: boolean }) {
  const t = useTheme();
  if (!selected) return <View style={[styles.radio, { borderWidth: 1.5, borderColor: t.hairline }]} />;
  if (kind === 'ring')
    return (
      <View style={[styles.radio, { borderWidth: 2, borderColor: t.ink }]}>
        <View style={[styles.dot, { width: 10, height: 10, backgroundColor: t.gold }]} />
      </View>
    );
  if (kind === 'check')
    return (
      <View style={[styles.radio, { width: 24, height: 24, backgroundColor: t.gold }]}>
        <MaterialIcons name="check" size={16} color="#1B1C1A" />
      </View>
    );
  return (
    <View style={[styles.radio, { backgroundColor: t.gold }]}>
      <View style={[styles.dot, { backgroundColor: '#1B1C1A' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 12, padding: 16 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  radio: { width: 20, height: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 5 },
});
