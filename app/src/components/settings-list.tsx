import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, type, useTheme } from '@/theme';

export function SettingsSection({ title, children }: { title?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 8 }}>
      {title ? <Text style={[type.labelSm, styles.section, { color: t.muted }]}>{title}</Text> : null}
      <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>{children}</View>
    </View>
  );
}

export function SettingsRow({
  label,
  value,
  onPress,
  first,
  danger,
  chevron = true,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  first?: boolean;
  danger?: boolean;
  chevron?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        !first && { borderTopWidth: 1, borderTopColor: t.line },
        pressed && { backgroundColor: t.surfaceLow },
      ]}>
      <Text style={[type.bodyLg, { color: danger ? t.danger : t.ink, flex: 1 }]}>{label}</Text>
      {value ? <Text style={[type.bodyLg, { color: t.muted }]}>{value}</Text> : null}
      {chevron && onPress ? <MaterialIcons name="chevron-right" size={22} color={t.muted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 4, letterSpacing: 0.6 },
  card: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    minHeight: 48,
    paddingVertical: 12,
  },
});
