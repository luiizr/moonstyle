import { useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { Href, router } from 'expo-router';
import { Alert, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsRow, SettingsSection } from '@/components/settings-list';
import { TopBar } from '@/components/top-bar';
import { joinPt, weekDays } from '@/features/onboarding/options';
import { useWorkoutStore } from '@/features/workout/store';
import { authClient } from '@/lib/auth-client';
import { useMe } from '@/lib/me';
import { ThemePref, useSettings } from '@/lib/settings';
import { type, useTheme } from '@/theme';

const THEMES: Record<ThemePref, string> = { auto: 'Automático', light: 'Claro', dark: 'Escuro' };
const RESTS = [60, 90, 120, 180];

function info(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(msg);
  else Alert.alert(title, msg);
}

// Escolha entre opções: no celular um menu, na web uma pergunta numerada.
function choose<T>(title: string, options: { label: string; value: T }[], onPick: (v: T) => void) {
  if (Platform.OS === 'web') {
    const answer = window.prompt(`${title}\n${options.map((o, i) => `${i + 1} = ${o.label}`).join('\n')}`);
    const o = options[Number(answer) - 1];
    if (o) onPick(o.value);
    return;
  }
  Alert.alert(title, undefined, [
    ...options.map((o) => ({ text: o.label, onPress: () => onPick(o.value) })),
    { text: 'Cancelar', style: 'cancel' as const },
  ]);
}

const short = (i: number) => weekDays[i].name.slice(0, 3).replace(/^./, (c) => c.toUpperCase());
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Settings() {
  const t = useTheme();
  const qc = useQueryClient();
  const me = useMe();
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);
  const restSeconds = useWorkoutStore((s) => s.restSeconds);
  const adjustRest = useWorkoutStore((s) => s.adjustRest);
  const rest = me.data?.profile?.restDays ?? [];
  const restLabel = rest.length
    ? joinPt(
        rest
          .slice()
          .sort()
          .map((i, k) => (k === 0 ? short(i) : short(i).toLowerCase())),
      )
    : 'Nenhum';

  async function signOut() {
    await authClient.signOut();
    useWorkoutStore.getState().discard();
    qc.clear();
  }

  function deleteAccount() {
    const go = async () => {
      const { error } = await authClient.deleteUser();
      if (error) {
        info('Não foi possível excluir', error.message ?? 'Saia e entre de novo, depois tente outra vez.');
        return;
      }
      await signOut();
    };
    const msg =
      'Seus treinos, fotos, grupos criados e comentários serão apagados para sempre. Isso não pode ser desfeito.';
    if (Platform.OS === 'web') {
      if (window.confirm(`Excluir sua conta?\n${msg}`)) go();
      return;
    }
    Alert.alert('Excluir sua conta?', msg, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir conta', style: 'destructive', onPress: go },
    ]);
  }

  const version = Constants.expoConfig?.version ?? '1.0';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <TopBar title="Configurações" />
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title="CONTA">
          <SettingsRow first label="Editar perfil" onPress={() => router.push('/configuracoes/perfil' as Href)} />
          <SettingsRow
            label="Nome de usuário"
            value={me.data?.profile ? `@${me.data.profile.username}` : undefined}
            onPress={() => router.push('/configuracoes/perfil' as Href)}
          />
          <SettingsRow label="E-mail" value={me.data?.user.email} chevron={false} />
        </SettingsSection>

        <SettingsSection title="TREINO">
          <SettingsRow
            first
            label="Dias de folga"
            value={restLabel}
            onPress={() => router.push('/configuracoes/folgas' as Href)}
          />
          <SettingsRow label="Unidade de peso" value="kg" chevron={false} />
          <SettingsRow
            label="Descanso padrão"
            value={clock(restSeconds)}
            onPress={() =>
              choose(
                'Descanso padrão',
                RESTS.map((s) => ({ label: clock(s), value: s })),
                (s) => adjustRest(s - restSeconds),
              )
            }
          />
        </SettingsSection>

        <SettingsSection title="APP">
          <SettingsRow
            first
            label="Tema"
            value={THEMES[theme]}
            onPress={() =>
              choose(
                'Tema',
                (Object.keys(THEMES) as ThemePref[]).map((k) => ({ label: THEMES[k], value: k })),
                setTheme,
              )
            }
          />
          <SettingsRow
            label="Notificações"
            onPress={() => info('Notificações', 'Os lembretes de treino chegam numa próxima versão.')}
          />
        </SettingsSection>

        <SettingsSection title="SOBRE">
          <SettingsRow
            first
            label="Termos de uso"
            onPress={() =>
              info(
                'Termos de uso',
                'O Stride é gratuito. Use com respeito: nada de conteúdo ofensivo nas fotos, nomes de grupos ou comentários. Você é responsável pelos treinos que faz; procure orientação profissional.',
              )
            }
          />
          <SettingsRow
            label="Política de privacidade"
            onPress={() =>
              info(
                'Política de privacidade',
                'Guardamos só o que você informa (perfil, medidas, treinos e fotos) para o app funcionar. Medidas não aparecem para outras pessoas. Nada é vendido. Ao excluir a conta, tudo é apagado.',
              )
            }
          />
        </SettingsSection>

        <SettingsSection>
          <SettingsRow first label="Sair" danger chevron={false} onPress={signOut} />
        </SettingsSection>

        <Text
          accessibilityRole="button"
          onPress={deleteAccount}
          style={[type.labelLg, styles.delete, { color: t.danger }]}>
          Excluir conta
        </Text>
        <Text style={[type.labelSm, { color: t.subtle, textAlign: 'center' }]}>Stride {version}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 24 },
  delete: { textAlign: 'center', marginBottom: -16 },
});
