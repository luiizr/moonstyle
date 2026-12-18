import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, Text, View } from "react-native";

import { MoonPhase } from "@/components/moon-phase";
import { cardShadow, fonts, type, useTheme } from "@/theme";

import type { Streak } from "./api";

const DAY = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// Sequência + semana em luas: cada treino enche um pouco; bateu a meta, lua cheia.
export function StreakCard({ streak }: { streak: Streak }) {
  const t = useTheme();
  const pct = streak.weeklyGoal
    ? Math.min(100, Math.round((streak.doneThisWeek / streak.weeklyGoal) * 100))
    : 0;
  const left = Math.max(0, streak.weeklyGoal - streak.doneThisWeek);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: t.surface, borderColor: t.line },
        cardShadow(t),
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>
          <Text
            style={[
              type.bodyMd,
              { fontFamily: fonts.sansMedium, color: t.muted },
            ]}
          >
            Sua sequência ·{" "}
          </Text>
          <Text style={[type.headlineMd, { color: t.ink }]}>
            {streak.streak} {streak.streak === 1 ? "dia" : "dias"}
          </Text>
        </Text>
        {streak.streak > 0 ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: t.dark ? t.goldSoft : "rgba(255,223,148,0.6)",
              },
            ]}
          >
            <Text style={[type.labelSm, { color: t.goldText }]}>Em ritmo</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.week}>
        {streak.week.map((d) => {
          const isToday = d.date === streak.today;
          const done = d.state === "done";
          return (
            <View key={d.date} style={styles.day}>
              {isToday ? (
                <View
                  style={[
                    styles.circle,
                    {
                      borderWidth: 2,
                      borderColor: t.gold,
                      backgroundColor: t.dark
                        ? "rgba(240,192,56,0.2)"
                        : t.goldSoft,
                    },
                  ]}
                >
                  {done ? <MoonPhase fraction={d.fraction} size={26} /> : null}
                </View>
              ) : done ? (
                <MoonPhase fraction={d.fraction} />
              ) : d.state === "rest" ? (
                <View
                  style={[
                    styles.circle,
                    {
                      borderWidth: 1,
                      borderStyle: "dashed",
                      borderColor: t.hairline,
                    },
                  ]}
                >
                  <View style={[styles.dot, { backgroundColor: t.hairline }]} />
                </View>
              ) : (
                <View
                  style={[
                    styles.circle,
                    {
                      borderWidth: 1,
                      borderColor: t.dark ? t.line : "rgba(198,198,206,0.7)",
                    },
                  ]}
                />
              )}
              <Text
                style={[
                  type.labelSm,
                  isToday
                    ? { color: t.goldText, fontFamily: fonts.sansBold }
                    : { color: done ? t.muted : t.subtle },
                ]}
              >
                {DAY[d.weekday]}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={{ gap: 6 }}>
        <View style={styles.progressRow}>
          <Text
            style={[
              type.bodyMd,
              { fontFamily: fonts.sansMedium, color: t.ink },
            ]}
          >
            {streak.doneThisWeek} de {streak.weeklyGoal} treinos esta semana
          </Text>
          <Text style={[type.labelSm, { color: t.goldText }]}>{pct}%</Text>
        </View>
        <View style={[styles.track, { backgroundColor: t.surfaceAlt }]}>
          <View
            style={[styles.fill, { width: `${pct}%`, backgroundColor: t.gold }]}
          />
        </View>
      </View>

      <View style={[styles.nudge, { borderTopColor: t.surfaceAlt }]}>
        <MaterialIcons name="auto-awesome" size={16} color={t.goldText} />
        <Text style={[type.bodyMd, { color: t.muted }]}>
          {left === 0
            ? "Lua cheia nesta semana"
            : `${left === 1 ? "Falta 1 treino" : `Faltam ${left} treinos`} para a lua cheia`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerText: { flexShrink: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  week: { flexDirection: "row", marginBottom: 16 },
  day: { flex: 1, alignItems: "center", gap: 6 },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  track: { height: 6, borderRadius: 999, overflow: "hidden" },
  fill: { height: 6, borderRadius: 999 },
  nudge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
});
