import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { Href, router } from "expo-router";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Avatar } from "@/components/avatar";
import { authClient } from "@/lib/auth-client";
import { formatNumber, timeAgo } from "@/lib/format";
import { cardShadow, fonts, muscleTag, type, useTheme } from "@/theme";

import {
  FeedItem,
  useDeleteWorkout,
  useToggleLike,
  useToggleSave,
} from "./api";

export function PostCard({ item }: { item: FeedItem }) {
  const t = useTheme();
  const like = useToggleLike(item.id);
  const save = useToggleSave(item.id);
  const remove = useDeleteWorkout(item.id);
  const { data: session } = authClient.useSession();
  const mine = session?.user.id === item.author.id;
  const open = () => router.push(`/post/${item.id}` as Href);

  const menu = () => {
    const confirmDelete = () => remove.mutate();
    if (!mine) {
      open();
      return;
    }
    if (Platform.OS === "web") {
      if (window.confirm("Excluir este treino? Isso não pode ser desfeito."))
        confirmDelete();
      return;
    }
    Alert.alert("Excluir este treino?", "Isso não pode ser desfeito.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: confirmDelete },
    ]);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: t.surface, borderColor: t.line },
        cardShadow(t, "post"),
      ]}
    >
      <View style={styles.author}>
        <Pressable
          onPress={open}
          accessibilityRole="button"
          accessibilityLabel={`Abrir treino de ${item.author.name}`}
          style={styles.who}
        >
          <Avatar name={item.author.name} image={item.author.image} size={40} />
          <View style={{ flexShrink: 1 }}>
            <Text
              style={[type.titleMd, { color: t.ink, lineHeight: 20 }]}
              numberOfLines={1}
            >
              {item.author.name}
            </Text>
            <Text
              style={[type.bodyMd, { fontSize: 12, color: t.muted }]}
              numberOfLines={1}
            >
              {[
                item.author.username ? `@${item.author.username}` : null,
                timeAgo(item.createdAt),
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mais opções"
          hitSlop={8}
          onPress={menu}
          style={styles.more}
        >
          <MaterialIcons name="more-horiz" size={20} color={t.muted} />
        </Pressable>
      </View>

      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Abrir treino ${item.title}`}
      >
        <View style={styles.titleBlock}>
          <Text style={[type.headlineSm, { color: t.ink, marginBottom: 4 }]}>
            {item.title}
          </Text>
          <View style={styles.metrics}>
            <Metric
              icon="schedule"
              text={`${item.durationMin} min`}
              color={t.muted}
            />
            <Metric
              icon="fitness-center"
              text={`${formatNumber(item.volumeKg)} kg`}
              color={t.muted}
            />
            {item.prsCount ? (
              <Metric
                icon="emoji-events"
                text={`${item.prsCount} ${item.prsCount === 1 ? "recorde" : "recordes"}`}
                color={t.goldText}
                strong
              />
            ) : null}
          </View>
        </View>

        {item.photoUrl ? (
          <View style={[styles.photo, { backgroundColor: t.surfaceAlt }]}>
            <Image
              source={{ uri: item.photoUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
          </View>
        ) : null}
      </Pressable>

      <View style={styles.bottom}>
        {item.muscles.length ? (
          <View style={styles.tags}>
            {item.muscles.map((m) => {
              const c = muscleTag(m, t.dark);
              return (
                <View key={m} style={[styles.tag, { backgroundColor: c.bg }]}>
                  <Text style={[type.labelSm, { color: c.fg }]}>{m}</Text>
                </View>
              );
            })}
          </View>
        ) : null}
        <View style={[styles.social, { borderTopColor: t.surfaceAlt }]}>
          <View style={styles.socialLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.likedByMe ? "Descurtir" : "Curtir"}
              hitSlop={8}
              onPress={() =>
                like.mutate({ liked: item.likedByMe, likes: item.likes })
              }
              style={styles.action}
            >
              <MaterialIcons
                name={item.likedByMe ? "favorite" : "favorite-border"}
                size={20}
                color={item.likedByMe ? t.heart : t.muted}
              />
              <Text style={[type.labelLg, { color: t.ink }]}>{item.likes}</Text>
              <Text style={[type.bodyMd, { color: t.muted }]}>
                {item.likes === 1 ? "curtida" : "curtidas"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Comentários"
              hitSlop={8}
              onPress={open}
              style={styles.action}
            >
              <MaterialIcons name="chat-bubble-outline" size={20} color={t.muted} />
              <Text style={[type.labelLg, { color: t.ink }]}>
                {item.comments}
              </Text>
              <Text style={[type.bodyMd, { color: t.muted }]}>
                {item.comments === 1 ? "comentário" : "comentários"}
              </Text>
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              item.savedByMe ? "Remover dos salvos" : "Salvar treino"
            }
            hitSlop={8}
            onPress={() => save.mutate(item.savedByMe)}
          >
            <MaterialIcons
              name={item.savedByMe ? "bookmark" : "bookmark-border"}
              size={22}
              color={item.savedByMe ? t.ink : t.muted}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Metric({
  icon,
  text,
  color,
  strong,
}: {
  icon: "schedule" | "fitness-center" | "emoji-events";
  text: string;
  color: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.metric}>
      <MaterialIcons name={icon} size={16} color={color} />
      <Text
        style={[
          type.bodyMd,
          { color },
          strong && { fontFamily: fonts.sansSemi },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  author: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingBottom: 8,
  },
  who: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  more: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: { paddingHorizontal: 16, paddingBottom: 8 },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 16,
    rowGap: 4,
  },
  metric: { flexDirection: "row", alignItems: "center", gap: 4 },
  photo: { width: "100%", aspectRatio: 4 / 3, overflow: "hidden" },
  bottom: { padding: 16, gap: 8 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  social: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
  },
  socialLeft: { flexDirection: "row", alignItems: "center", gap: 16 },
  action: { flexDirection: "row", alignItems: "center", gap: 6 },
});
