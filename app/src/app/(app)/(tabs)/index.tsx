import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Href, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { Logo } from "@/components/logo";
import { Segmented } from "@/components/segmented";
import { FeedTab, useFeed, useStreak } from "@/features/feed/api";
import { PostCard } from "@/features/feed/post-card";
import { StreakCard } from "@/features/feed/streak-card";
import { useMe } from "@/lib/me";
import { fonts, type, useTheme } from "@/theme";

export default function Feed() {
  const t = useTheme();
  const me = useMe();
  const [tab, setTab] = useState<FeedTab>("seguindo");
  const feed = useFeed(tab);
  const streak = useStreak();
  const items = feed.data?.pages.flatMap((p) => p.items) ?? [];

  const refresh = () => {
    feed.refetch();
    streak.refetch();
  };

  const notifications = () => {
    if (Platform.OS === "web") window.alert("Você não tem notificações novas.");
    else Alert.alert("Notificações", "Você não tem notificações novas.");
  };

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: t.bg }]}
      edges={["top"]}
    >
      <View style={[styles.header, { backgroundColor: t.bg }]}>
        <View style={styles.brandRow}>
          <Logo size={34} color={t.dark ? t.gold : t.ink} />
          <Text
            style={[
              type.headlineSm,
              {
                fontFamily: fonts.serifSemi,
                color: t.ink,
                letterSpacing: -0.2,
              },
            ]}
          >
            MoonStyle
          </Text>
        </View>
        <View style={styles.brandRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notificações"
            onPress={notifications}
            style={styles.bell}
          >
            <MaterialIcons name="notifications-none" size={22} color={t.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Perfil"
            onPress={() => router.push("/perfil" as Href)}
          >
            <Avatar
              name={me.data?.user.name ?? ""}
              image={me.data?.user.image}
              size={36}
            />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={({ item }) => <PostCard item={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={feed.isRefetching}
            onRefresh={refresh}
            tintColor={t.muted}
          />
        }
        onEndReached={() =>
          feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()
        }
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View style={{ gap: 16, marginBottom: 16 }}>
            {streak.data ? <StreakCard streak={streak.data} /> : null}
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "seguindo", label: "Seguindo" },
                { value: "descobrir", label: "Descobrir" },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          feed.isPending ? (
            <ActivityIndicator style={{ marginTop: 40 }} color={t.muted} />
          ) : feed.isError ? (
            <Empty
              t={t}
              title="Não foi possível carregar o feed"
              text="Puxe para baixo para tentar de novo."
            />
          ) : tab === "seguindo" ? (
            <Empty
              t={t}
              title="Seu feed está vazio"
              text="Conclua um treino ou siga pessoas na aba Descobrir para ver os treinos delas aqui."
            />
          ) : (
            <Empty
              t={t}
              title="Nenhum treino por aqui ainda"
              text="Quando as pessoas concluírem treinos, eles aparecem aqui."
            />
          )
        }
        ListFooterComponent={
          feed.isFetchingNextPage ? (
            <ActivityIndicator style={{ margin: 16 }} color={t.muted} />
          ) : undefined
        }
      />

      <View pointerEvents="box-none" style={styles.fabWrap}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/treinos" as Href)}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: pressed ? t.goldStrong : t.gold },
            fabShadow,
          ]}
        >
          <MaterialIcons name="play-arrow" size={20} color="#1B1C1A" />
          <Text
            style={[
              type.labelLg,
              { fontFamily: fonts.sansBold, color: "#1B1C1A" },
            ]}
          >
            Iniciar treino
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const fabShadow = Platform.select({
  web: { boxShadow: "0 8px 24px rgba(240,192,56,0.35)" },
  default: {
    shadowColor: "#F0C038",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
}) as object;

function Empty({
  t,
  title,
  text,
}: {
  t: ReturnType<typeof useTheme>;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.empty}>
      <Text style={[type.headlineSm, { color: t.ink, textAlign: "center" }]}>
        {title}
      </Text>
      <Text
        style={[
          type.bodyMd,
          { color: t.muted, textAlign: "center", marginTop: 6 },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 96,
    flexGrow: 1,
  },
  empty: { marginTop: 40, paddingHorizontal: 24 },
  fabWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 16,
    alignItems: "center",
  },
  fab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
  },
});
