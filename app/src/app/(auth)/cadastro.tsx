import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInputInstance, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { authClient, authErrorMessage } from '@/lib/auth-client';
import { fonts, useTheme } from '@/theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Cadastro() {
  const t = useTheme();
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rules = [
    { label: 'As senhas coincidem', ok: confirm.length > 0 && password === confirm },
    { label: '8 ou mais caracteres', ok: password.length >= 8 },
    { label: 'Pelo menos um número', ok: /\d/.test(password) },
    { label: 'Uma letra maiúscula', ok: /[A-ZÀ-Ý]/.test(password) },
  ];
  const emailOk = EMAIL_RE.test(email.trim());
  const valid = name.trim().length >= 2 && emailOk && rules.every((r) => r.ok) && accepted;
  const confirmState = confirm.length === 0 ? 'default' : password === confirm ? 'ok' : 'error';

  async function submit() {
    if (!valid) return;
    setError(null);
    setLoading(true);
    const { error: err } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
    setLoading(false);
    if (err) setError(authErrorMessage(err));
    // Sem erro, a conta já entra logada e o app troca de tela sozinho.
  }

  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={12} onPress={() => router.back()}>
        <Feather name="arrow-left" size={22} color={t.ink} />
      </Pressable>
      <Text style={[styles.title, { color: t.ink }]}>Criar conta</Text>
      <Text style={[styles.subtitle, { color: t.muted }]}>Leva menos de um minuto</Text>

      <View style={styles.form}>
        <TextField
          label="Nome"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <TextField
          ref={emailRef}
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          state={email.length > 0 && !emailOk ? 'error' : 'default'}
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <TextField
          ref={passwordRef}
          label="Senha"
          value={password}
          onChangeText={setPassword}
          password
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
        />
        <TextField
          ref={confirmRef}
          label="Confirmar senha"
          value={confirm}
          onChangeText={setConfirm}
          password
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          state={confirmState}
        />

        <View style={styles.rules}>
          {rules.map((r) => (
            <View key={r.label} style={styles.rule}>
              <Feather name={r.ok ? 'check' : 'circle'} size={13} color={r.ok ? t.ok : t.muted} />
              <Text style={{ fontSize: 12, color: r.ok ? t.ok : t.muted }}>
                {r.label === 'As senhas coincidem' && confirmState === 'error' ? 'As senhas não coincidem' : r.label}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: accepted }}
          onPress={() => setAccepted((a) => !a)}
          style={styles.terms}>
          <View
            style={[
              styles.box,
              { borderColor: t.ink, backgroundColor: accepted ? t.ink : 'transparent' },
            ]}>
            {accepted ? <Feather name="check" size={12} color={t.onInk} /> : null}
          </View>
          <Text style={{ flex: 1, fontSize: 12, color: t.muted }}>
            Li e aceito os termos de uso e a política de privacidade
          </Text>
        </Pressable>
      </View>

      <View style={styles.bottom}>
        {error ? <Text style={[styles.error, { color: t.danger }]}>{error}</Text> : null}
        <Button title="Criar conta" onPress={submit} loading={loading} disabled={!valid} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 30, marginTop: 14 },
  subtitle: { fontSize: 14, marginTop: 2 },
  form: { marginTop: 20, gap: 10 },
  rules: { gap: 4, marginTop: 2 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  terms: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8 },
  box: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  bottom: { marginTop: 'auto', paddingTop: 24, gap: 10 },
  error: { fontSize: 13, textAlign: 'center' },
});
