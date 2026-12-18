import { ActivityIndicator, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { fonts, type, useTheme } from '@/theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
};

// Botão do design: pílula dourada (principal) ou branca com borda fina (secundário).
export function Button({ title, onPress, variant = 'primary', loading, disabled }: Props) {
  const t = useTheme();
  const primary = variant === 'primary';
  const inactive = disabled || loading;
  const textColor = primary ? '#1B1C1A' : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary
          ? [{ backgroundColor: pressed ? t.goldStrong : t.gold }, shadow]
          : { backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline },
        { opacity: inactive ? 0.5 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[type.labelLg, { fontFamily: fonts.sansSemi, color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const shadow = Platform.select({
  web: { boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)' },
  default: {
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
}) as object;

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
});
