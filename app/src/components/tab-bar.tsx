import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type, useTheme } from "@/theme";

const ICONS: Record<string, (on: boolean, color: string) => React.ReactNode> = {
  index: (on, c) => (
    <MaterialCommunityIcons
      name={on ? "home" : "home-outline"}
      size={22}
      color={c}
    />
  ),
  treinos: (_on, c) => (
    <MaterialIcons name="fitness-center" size={22} color={c} />
  ),
  exercicios: (_on, c) => (
    <MaterialIcons name="directions-run" size={22} color={c} />
  ),
  grupos: (on, c) => (
    <MaterialIcons name={on ? "group" : "people-outline"} size={22} color={c} />
  ),
  perfil: (on, c) => (
    <MaterialIcons
      name={on ? "person" : "person-outline"}
      size={22}
      color={c}
    />
  ),
};

// Barra de abas do design: branca, cantos de cima arredondados e pílula dourada na aba ativa.
export function TabBar({
  state,
  descriptors,
  navigateToTab,
}: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: t.surface, paddingBottom: 4 + insets.bottom },
        t.dark ? { borderTopWidth: 1, borderColor: t.line } : shadow,
      ]}
    >
      {state.routes.map((route, i) => {
        const on = state.index === i;
        const label = descriptors[route.key].options.title ?? route.name;
        const color = on ? (t.dark ? "#1B1C1A" : t.onGoldSoft) : t.muted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label}
            onPress={() => {
              if (!on) navigateToTab(route.key);
            }}
            style={[styles.item, on && { backgroundColor: t.goldStrong }]}
          >
            {ICONS[route.name]?.(on, color)}
            <Text style={[type.labelSm, { color, marginTop: 2 }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const shadow = Platform.select({
  web: { boxShadow: "0 -1px 3px rgba(0,0,0,0.06)" },
  default: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: -1 },
    elevation: 4,
  },
}) as object;

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingTop: 4,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  item: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    minWidth: 56,
  },
});
