import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { authClient } from '@/lib/auth-client';
import { fonts, useTheme } from '@/theme';

// Início provisório: o feed aprovado entra aqui depois dos primeiros passos.
export default function Home() {
  const t = useTheme();
  const { data: session } = authClient.useSession();
  const firstName = session?.user.name.split(' ')[0] ?? '';

  return (
    <Screen>
      <View style={styles.center}>
        <Logo size={72} />
        <Text style={[styles.title, { color: t.ink }]}>Olá, {firstName}</Text>
        <Text style={{ color: t.muted, textAlign: 'center' }}>
          Sua conta está criada. Os primeiros passos e o feed chegam na próxima etapa.
        </Text>
      </View>
      <Button title="Sair" variant="outline" onPress={() => authClient.signOut()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontFamily: fonts.serif, fontSize: 28, marginTop: 8 },
});
