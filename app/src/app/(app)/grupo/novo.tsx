import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Href, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Segmented } from '@/components/segmented';
import { useCreateGroup } from '@/features/groups/api';
import { DayPicker } from '@/features/groups/components';
import { useMe } from '@/lib/me';
import { cardShadow, type, useTheme } from '@/theme';

export default function NewGroup() {
  const t = useTheme();
  const me = useMe();
  const create = useCreateGroup();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<'invite' | 'public'>('invite');
  const [maxRestDays, setMax] = useState(2);
  const [restDays, setRestDays] = useState<number[]>((me.data?.profile?.restDays ?? []).slice(0, 2));
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick() {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  }

  function submit() {
    setError(null);
    if (name.trim().length < 2) return setError('Dê um nome ao grupo.');
    create.mutate(
      {
        group: {
          name: name.trim(),
          description: description.trim() || null,
          visibility,
          maxRestDays,
          restDays: restDays.slice(0, maxRestDays),
        },
        photo,
      },
      {
        onSuccess: ({ id, photoError }) => {
          if (photoError) {
            const msg = `O grupo foi criado, mas a foto não: ${photoError}`;
            if (Platform.OS === 'web') window.alert(msg);
            else Alert.alert('Foto não enviada', msg);
          }
          router.replace(`/grupo/${id}` as Href);
        },
        onError: (e) => setError(e.message),
      },
    );
  }

  const card = [styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)];
  const input = [type.bodyLg, styles.input, { color: t.ink, borderColor: t.hairline, backgroundColor: t.surface }];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          onPress={() => router.back()}
          style={styles.iconBtn}>
          <MaterialIcons name="close" size={24} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineSm, { color: t.ink }]}>Novo grupo</Text>
        <View style={styles.iconBtn} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Foto do grupo"
          onPress={pick}
          style={styles.photoWrap}>
          <View style={[styles.photo, { borderColor: t.hairline, backgroundColor: t.surfaceLow }]}>
            {photo ? (
              <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : (
              <MaterialIcons name="groups" size={40} color={t.muted} />
            )}
          </View>
          <View style={[styles.badge, { backgroundColor: t.gold, borderColor: t.bg }]}>
            <MaterialIcons name="photo-camera" size={16} color="#1B1C1A" />
          </View>
        </Pressable>

        <View style={card}>
          <Text style={[type.labelLg, { color: t.ink }]}>Nome do grupo</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ex.: Galera da academia"
            placeholderTextColor={t.subtle}
            maxLength={40}
            style={input}
          />
          <Text style={[type.labelLg, { color: t.ink, marginTop: 16 }]}>Descrição (opcional)</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Ex: Treino todo dia às 7h, sem desculpas!"
            placeholderTextColor={t.subtle}
            maxLength={200}
            multiline
            style={[...input, styles.textarea]}
          />
        </View>

        <View style={card}>
          <Text style={[type.labelLg, { color: t.ink, marginBottom: 8 }]}>Quem pode entrar</Text>
          <Segmented
            value={visibility}
            onChange={setVisibility}
            options={[
              { value: 'invite', label: 'Só por convite' },
              { value: 'public', label: 'Público' },
            ]}
          />
        </View>

        <View style={card}>
          <Text style={[type.labelLg, { color: t.ink, marginBottom: 12 }]}>Folgas por semana para cada membro</Text>
          <View style={styles.counts}>
            {[0, 1, 2, 3, 4].map((n) => {
              const on = n === maxRestDays;
              return (
                <Pressable
                  key={n}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${n} folgas`}
                  onPress={() => {
                    setMax(n);
                    setRestDays((d) => d.slice(0, n));
                  }}
                  style={[
                    styles.count,
                    on
                      ? { backgroundColor: t.ink, borderColor: t.ink }
                      : { borderColor: t.hairline, backgroundColor: t.surface },
                  ]}>
                  <Text style={[type.titleMd, { color: on ? t.bg : t.ink }]}>{n}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[type.bodyMd, { color: t.muted, marginTop: 12 }]}>
            Cada membro escolhe quais dias serão as folgas dele neste grupo. Nos outros dias, precisa postar a foto do
            treino.
          </Text>
        </View>

        <View style={card}>
          <Text style={[type.labelLg, { color: t.ink, marginBottom: 12 }]}>Suas folgas neste grupo</Text>
          <DayPicker value={restDays} onChange={setRestDays} max={maxRestDays} />
        </View>
        {error ? <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{error}</Text> : null}
      </ScrollView>
      <View style={styles.bottom}>
        <Button title="Criar grupo" onPress={submit} loading={create.isPending} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24, gap: 16 },
  photoWrap: { alignSelf: 'center', marginBottom: 8 },
  photo: {
    width: 112,
    height: 112,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    right: -8,
    bottom: -8,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 6,
    ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null),
  },
  textarea: { minHeight: 84, textAlignVertical: 'top' },
  counts: { flexDirection: 'row', justifyContent: 'space-between' },
  count: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  bottom: { padding: 16 },
});
