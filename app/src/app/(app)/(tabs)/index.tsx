import Feather from '@expo/vector-icons/Feather';
import { Href, router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { Logo } from '@/components/logo';
import { useFeed, useStreak } from '@/features/feed/api';
import { PostCard } from '@/features/feed/post-card';
import { StreakCard } from '@/features/feed/streak-card';
import { useMe } from '@/lib/me';
import { fonts, useTheme } from '@/theme';

export default function Feed() {
  const t = useTheme();
  const me = useMe();
  const feed = useFeed();
  const streak = useStreak();
  const items = feed.data?.pages.flatMap((p) => p.items) ?? [];

  const refresh = () => {
    feed.refetch();
    streak.refetch();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={({ item }) => <PostCard item={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={feed.isRefetching} onRefresh={refresh} tintColor={t.muted} />}
        onEndReached={() => feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View style={{ gap: 14, marginBottom: 4 }}>
            <View style={styles.top}>
              <Logo size={30} />
              <Text style={[styles.brand, { color: t.ink }]}>MoonStyle</Text>
              <Feather name="bell" size={21} color={t.ink} style={{ marginLeft: 'auto' }} />
              <Pressable accessibilityRole="button" accessibilityLabel="Perfil" onPress={() => router.push('/perfil' as Href)}>
                <Avatar name={me.data?.user.name ?? ''} image={me.data?.user.image} size={30} />
              </Pressable>
            </View>
            {streak.data ? <StreakCard streak={streak.data} /> : null}
          </View>
        }
        ListEmptyComponent={
          feed.isPending ? (
            <ActivityIndicator style={{ marginTop: 40 }} color={t.muted} />
          ) : feed.isError ? (
            <Empty t={t} title="Não foi possível carregar o feed" text="Puxe para baixo para tentar de novo." />
          ) : (
            <Empty
              t={t}
              title="Nenhum treino por aqui ainda"
              text="Quando você e outras pessoas concluírem treinos, eles aparecem aqui."
            />
          )
        }
        ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator style={{ margin: 16 }} color={t.muted} /> : undefined}
      />
    </SafeAreaView>
  );
}

function Empty({ t, title, text }: { t: ReturnType<typeof useTheme>; title: string; text: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: t.ink, textAlign: 'center' }}>{title}</Text>
      <Text style={{ color: t.muted, textAlign: 'center', marginTop: 6 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, flexGrow: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { fontFamily: fonts.serif, fontSize: 20 },
  empty: { marginTop: 60, paddingHorizontal: 24 },
});
