import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { TopBar } from '@/components/top-bar';
import { uploadAvatar } from '@/features/onboarding/upload-avatar';
import { useUpdateProfile } from '@/features/profile/api';
import { authClient } from '@/lib/auth-client';
import { meQueryKey, useMe } from '@/lib/me';
import { type, useTheme } from '@/theme';

const USERNAME_RE = /^[a-z0-9._]{3,20}$/;

export default function EditProfile() {
  const t = useTheme();
  const qc = useQueryClient();
  const me = useMe();
  const update = useUpdateProfile();
  const [name, setName] = useState(me.data?.user.name ?? '');
  const [username, setUsername] = useState(me.data?.profile?.username ?? '');
  const [photo, setPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = me.data?.user.image ?? null;

  async function pick() {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  }

  async function save() {
    setError(null);
    if (name.trim().length < 2) return setError('Digite seu nome.');
    if (!USERNAME_RE.test(username)) return setError('Use de 3 a 20 letras, números, ponto ou sublinhado no @.');
    setSaving(true);
    try {
      await update.mutateAsync({ name: name.trim(), username });
      if (photo) await uploadAvatar(photo);
      await authClient.getSession({ query: { disableCookieCache: true } }).catch(() => null);
      await qc.invalidateQueries({ queryKey: meQueryKey });
      router.back();
    } catch (e) {
      setSaving(false);
      const msg = e instanceof Error ? e.message : 'Tente de novo.';
      if (photo && Platform.OS !== 'web') Alert.alert('Não foi possível salvar', msg);
      setError(msg);
    }
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title="Editar perfil" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" accessibilityLabel="Trocar foto" onPress={pick} style={styles.photoArea}>
          <View style={[styles.avatar, { backgroundColor: t.surfaceAlt, borderColor: t.line }]}>
            {photo || current ? (
              <Image source={{ uri: photo ?? current! }} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : (
              <MaterialIcons name="person-outline" size={48} color={t.muted} />
            )}
          </View>
          <View style={[styles.badge, { backgroundColor: t.gold, borderColor: t.bg }]}>
            <MaterialIcons name="photo-camera" size={16} color="#1B1C1A" />
          </View>
        </Pressable>
        <TextField variant="outside" label="Nome" value={name} onChangeText={setName} autoCapitalize="words" />
        <TextField
          variant="outside"
          label="Nome de usuário"
          value={username ? `@${username}` : ''}
          onChangeText={(v) =>
            setUsername(
              v
                .replace(/^@/, '')
                .toLowerCase()
                .replace(/[^a-z0-9._]/g, '')
                .slice(0, 20),
            )
          }
          autoCapitalize="none"
          autoCorrect={false}
        />
        {error ? <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{error}</Text> : null}
      </ScrollView>
      <View style={styles.bottom}>
        <Button title="Salvar" onPress={save} loading={saving} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, gap: 16 },
  photoArea: { alignSelf: 'center', marginVertical: 8 },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: { padding: 16 },
});
