import Feather from '@expo/vector-icons/Feather';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

type Props = {
  icon: ComponentProps<typeof Feather>['name'];
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
};

export function OptionCard({ icon, title, description, selected, onPress }: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: t.surface, borderColor: selected ? t.ink : t.line, borderWidth: selected ? 1.5 : 1 },
      ]}>
      <Feather name={icon} size={19} color={t.ink} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: t.ink }]}>{title}</Text>
        {description ? <Text style={{ color: t.muted, fontSize: 12, marginTop: 1 }}>{description}</Text> : null}
      </View>
      {selected ? <Feather name="check-circle" size={19} color={t.ink} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 13 },
  title: { fontSize: 15 },
});
