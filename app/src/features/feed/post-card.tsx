import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { formatNumber, timeAgo } from '@/lib/format';
import { useTheme } from '@/theme';

import { FeedItem, useToggleLike } from './api';

export function PostCard({ item }: { item: FeedItem }) {
  const t = useTheme();
  const like = useToggleLike(item.id);
  const preview = item.exerciseNames.slice(0, 3);
  const more = item.exerciseNames.length - preview.length;
  const open = () => router.push(`/post/${item.id}` as Href);

  return (
    <View style={[styles.post, { borderBottomColor: t.line }]}>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`Abrir treino ${item.title}`}>
        <View style={styles.author}>
          <Avatar name={item.author.name} image={item.author.image} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.ink, fontSize: 13 }}>
              <Text style={{ fontWeight: '600' }}>{item.author.name}</Text> concluiu{' '}
              <Text style={{ fontWeight: '600' }}>{item.title}</Text>
            </Text>
            <Text style={{ color: t.muted, fontSize: 11 }}>
              {[item.muscles.join(' e '), timeAgo(item.createdAt)].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </View>
        {item.caption ? <Text style={{ color: t.ink, fontSize: 13, marginBottom: 10 }}>{item.caption}</Text> : null}
        {item.photoUrl ? (
          <Image source={{ uri: item.photoUrl }} style={[styles.photo, { borderColor: t.line }]} contentFit="cover" />
        ) : null}
        <View style={styles.stats}>
          <Stat t={t} value={String(item.durationMin)} unit="min" />
          <Stat t={t} value={formatNumber(item.volumeKg)} unit="kg" />
          {item.prsCount ? <Stat t={t} value={String(item.prsCount)} unit={item.prsCount === 1 ? 'recorde' : 'recordes'} /> : null}
        </View>
        {preview.length ? (
          <Text style={{ color: t.muted, fontSize: 12, marginBottom: 8 }}>
            {preview.join(', ')}
            {more > 0 ? ` e mais ${more}` : ''}
          </Text>
        ) : null}
      </Pressable>
      <View style={[styles.actions, { borderTopColor: t.line }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.likedByMe ? 'Descurtir' : 'Curtir'}
          hitSlop={8}
          onPress={() => like.mutate({ liked: item.likedByMe, likes: item.likes })}
          style={styles.action}>
          <Feather name="heart" size={17} color={item.likedByMe ? t.danger : t.ink} />
          <Text style={{ color: t.ink, fontSize: 13 }}>{item.likes}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Comentários" hitSlop={8} onPress={open} style={styles.action}>
          <Feather name="message-circle" size={17} color={t.ink} />
          <Text style={{ color: t.ink, fontSize: 13 }}>{item.comments}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Stat({ t, value, unit }: { t: ReturnType<typeof useTheme>; value: string; unit: string }) {
  return (
    <Text style={{ fontSize: 12 }}>
      <Text style={{ color: t.ink, fontWeight: '600' }}>{value}</Text>
      <Text style={{ color: t.muted }}> {unit}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  post: { paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  photo: { width: '100%', aspectRatio: 1.2, borderRadius: 14, borderWidth: 1 },
  stats: { flexDirection: 'row', gap: 16, marginTop: 10, marginBottom: 6 },
  actions: { flexDirection: 'row', gap: 20, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
