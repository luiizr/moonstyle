import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MoonPhase } from "@/components/moon-phase";
import { fonts, useTheme } from "@/theme";

export function ComingSoon({ title, text }: { title: string; text: string }) {
  const t = useTheme();
  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: t.bg }]}
      edges={["top"]}
    >
      <View style={styles.center}>
        <MoonPhase fraction={0.35} size={40} />
        <Text style={[styles.title, { color: t.ink }]}>{title}</Text>
        <Text style={{ color: t.muted, textAlign: "center" }}>{text}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 32,
  },
  title: { fontFamily: fonts.serif, fontSize: 24, marginTop: 6 },
});
