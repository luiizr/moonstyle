import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInputInstance, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { authClient, authErrorMessage } from '@/lib/auth-client';
import { fonts, useTheme } from '@/theme';

export default function Login() {
  const t = useTheme();
  const passwordRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setLoading(true);
    const { error: err } = await authClient.signIn.email({ email: email.trim(), password });
    setLoading(false);
    if (err) setError(authErrorMessage(err));
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size={84} />
        <Text style={[styles.title, { color: t.ink }]}>MoonStyle</Text>
        <Text style={[styles.subtitle, { color: t.muted }]}>Treine, registre e encha a sua lua</Text>
      </View>

      <View style={styles.form}>
        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="voce@email.com"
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
          password
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Pressable
          style={styles.forgot}
          onPress={() => Alert.alert('Em breve', 'A recuperação de senha chega nas próximas versões.')}>
          <Text style={[styles.link, { color: t.ink }]}>Esqueci minha senha</Text>
        </Pressable>

        {error ? <Text style={[styles.error, { color: t.danger }]}>{error}</Text> : null}

        <Button title="Entrar" onPress={submit} loading={loading} disabled={!email || !password} />
      </View>

      <View style={styles.footer}>
        <Text style={{ color: t.muted }}>Ainda não tem conta? </Text>
        <Link href="/cadastro" asChild>
          <Pressable>
            <Text style={[styles.link, { color: t.ink, fontWeight: '600' }]}>Criar conta</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: 40, gap: 4 },
  title: { fontFamily: fonts.serif, fontSize: 32, marginTop: 6 },
  subtitle: { fontSize: 14 },
  form: { marginTop: 36, gap: 10 },
  forgot: { alignSelf: 'flex-end', marginBottom: 8 },
  link: { fontSize: 13, textDecorationLine: 'underline' },
  error: { fontSize: 13, textAlign: 'center', marginBottom: 4 },
  footer: { marginTop: 'auto', paddingTop: 24, flexDirection: 'row', justifyContent: 'center' },
});
