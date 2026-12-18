import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInputInstance, View } from 'react-native';
import { Link } from 'expo-router';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { authClient, authErrorMessage } from '@/lib/auth-client';
import { cardShadow, fonts, type, useTheme } from '@/theme';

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
    { label: 'Pelo menos 8 caracteres', ok: password.length >= 8 },
    { label: 'Um número', ok: /\d/.test(password) },
    { label: 'Uma letra maiúscula', ok: /[A-ZÀ-Ý]/.test(password) },
  ];
  const emailOk = EMAIL_RE.test(email.trim());
  const valid = name.trim().length >= 2 && emailOk && rules.every((r) => r.ok) && accepted;
  const confirmState = confirm.length === 0 ? 'default' : password === confirm ? 'ok' : 'error';

  async function submit() {
    if (!valid) {
      setError(
        name.trim().length < 2
          ? 'Digite seu nome.'
          : !emailOk
            ? 'Digite um e-mail válido.'
            : !rules.every((r) => r.ok)
              ? 'A senha ainda não cumpre todas as regras.'
              : 'Aceite os termos para continuar.',
      );
      return;
    }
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
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={8}
          onPress={() => router.back()}
          style={styles.back}>
          <MaterialIcons name="arrow-back" size={24} color={t.ink} />
        </Pressable>
        <Text style={[type.headlineLgMobile, { color: t.ink, marginTop: 8 }]}>Crie sua conta</Text>
        <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>Leva menos de um minuto.</Text>
      </View>

      <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
        <TextField
          label="Nome"
          variant="outside"
          placeholder="Seu nome completo"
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
          variant="outside"
          placeholder="voce@exemplo.com"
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
          variant="outside"
          placeholder="Crie uma senha"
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
          variant="outside"
          placeholder="Repita sua senha"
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
              <MaterialIcons
                name={r.ok ? 'check-circle-outline' : 'radio-button-unchecked'}
                size={14}
                color={r.ok ? t.ok : t.subtle}
              />
              <Text style={[type.labelSm, { color: r.ok ? t.ok : t.subtle }]}>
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
              { borderColor: accepted ? t.gold : t.hairline, backgroundColor: accepted ? t.gold : t.surface },
            ]}>
            {accepted ? <MaterialIcons name="check" size={12} color="#1B1C1A" /> : null}
          </View>
          <Text style={[type.bodyMd, { flex: 1, color: t.muted }]}>
            Li e aceito os <Text style={[styles.strong, { color: t.ink }]}>Termos de uso</Text> e a{' '}
            <Text style={[styles.strong, { color: t.ink }]}>Política de privacidade</Text>
          </Text>
        </Pressable>

        {error ? <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{error}</Text> : null}
        <View style={{ paddingTop: 8 }}>
          <Button title="Criar conta" onPress={submit} loading={loading} />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[type.bodyMd, { color: t.muted }]}>Já tem conta? </Text>
        <Link href="/" asChild>
          <Pressable accessibilityRole="link">
            <Text style={[type.bodyMd, styles.strong, { color: t.ink }]}>Entrar</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 4, paddingBottom: 24 },
  back: { width: 40, height: 40, marginLeft: -8, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 12, padding: 24, gap: 16 },
  rules: { gap: 6, paddingTop: 4 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  terms: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingTop: 4 },
  box: { width: 16, height: 16, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  strong: { fontFamily: fonts.sansSemi, textDecorationLine: 'underline' },
  footer: { marginTop: 'auto', paddingVertical: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
});
