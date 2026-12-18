import { useQueryClient } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { authClient } from '@/lib/auth-client';
import { useMe } from '@/lib/me';
import { fonts, useTheme } from '@/theme';

export default function Perfil() {
  const t = useTheme();
  const qc = useQueryClient();
  const { data } = useMe();
  const name = data?.user.name ?? '';

  async function signOut() {
    await authClient.signOut();
    qc.clear();
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top']}>
      <View style={styles.header}>
        <Avatar name={name} image={data?.user.image} size={88} />
        <Text style={[styles.name, { color: t.ink }]}>{name}</Text>
        {data?.profile ? <Text style={{ color: t.muted }}>@{data.profile.username}</Text> : null}
      </View>
      <Text style={{ color: t.muted, textAlign: 'center', paddingHorizontal: 32 }}>
        Seus treinos, recordes e estatísticas vão aparecer aqui.
      </Text>
      <View style={styles.bottom}>
        <Button title="Sair" variant="outline" onPress={signOut} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  header: { alignItems: 'center', marginTop: 40, gap: 4, marginBottom: 20 },
  name: { fontFamily: fonts.serif, fontSize: 26, marginTop: 10 },
  bottom: { marginTop: 'auto', marginBottom: 24 },
});
