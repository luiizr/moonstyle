import { Pressable, StyleSheet, Text, View } from "react-native";

import { cardShadow, type, useTheme } from "@/theme";

// Abas em pílula: trilho cinza-claro e a opção ativa em branco.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: t.dark ? t.surface : t.surfaceAlt },
        t.dark && { borderWidth: 1, borderColor: t.line },
      ]}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[
              styles.item,
              on && { backgroundColor: t.dark ? t.surfaceAlt : t.surface },
              on && !t.dark && cardShadow(t),
            ]}
          >
            <Text style={[type.labelLg, { color: on ? t.ink : t.muted }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", padding: 4, borderRadius: 999 },
  item: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: "center",
  },
});
