import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInputInstance, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { authClient, authErrorMessage } from '@/lib/auth-client';
import { cardShadow, type, useTheme } from '@/theme';

export default function Login() {
  const t = useTheme();
  const passwordRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.trim() || !password) {
      setError('Preencha o e-mail e a senha.');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: err } = await authClient.signIn.email({ email: email.trim(), password });
    setLoading(false);
    if (err) setError(authErrorMessage(err));
  }

  const forgot = () => {
    const msg = 'A recuperação de senha chega nas próximas versões.';
    if (Platform.OS === 'web') window.alert(msg);
    else Alert.alert('Em breve', msg);
  };

  return (
    <Screen>
      <View style={styles.main}>
        <View style={styles.header}>
          <View style={[styles.logo, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <Logo size={36} color={t.gold} />
          </View>
          <Text style={[type.displayLgMobile, { color: t.ink, marginBottom: 4 }]}>MoonStyle</Text>
          <Text style={[type.bodyMd, { color: t.muted }]}>Treine todo dia. Veja sua lua encher.</Text>
        </View>

        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
          <TextField
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="voce@exemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <TextField
            ref={passwordRef}
            label="Senha"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            password
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
          <Pressable style={styles.forgot} onPress={forgot} accessibilityRole="link">
            <Text style={[type.labelLg, { color: t.goldText }]}>Esqueci minha senha</Text>
          </Pressable>

          {error ? <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{error}</Text> : null}

          <View style={{ marginTop: 4 }}>
            <Button title="Entrar" onPress={submit} loading={loading} />
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[type.bodyMd, { color: t.muted }]}>Ainda não tem conta? </Text>
        <Link href="/cadastro" asChild>
          <Pressable accessibilityRole="link">
            <Text style={[type.labelLg, styles.underline, { color: t.ink }]}>Criar conta</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, justifyContent: 'center', paddingVertical: 32 },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  card: { borderWidth: 1, borderRadius: 12, padding: 24, gap: 16 },
  forgot: { alignSelf: 'flex-end' },
  underline: { textDecorationLine: 'underline' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingTop: 8, paddingBottom: 32 },
});
