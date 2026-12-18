import Feather from '@expo/vector-icons/Feather';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { ReactNode, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { MoonPhase } from '@/components/moon-phase';
import { OptionCard } from '@/components/option-card';
import { Ruler } from '@/components/ruler';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { Wheel } from '@/components/wheel';
import {
  durations,
  goals,
  joinPt,
  levels,
  locations,
  months,
  sheetChoices,
  suggestUsername,
  weekDays,
} from '@/features/onboarding/options';
import { uploadAvatar } from '@/features/onboarding/upload-avatar';
import { ApiError, apiFetch } from '@/lib/api-client';
import { authClient } from '@/lib/auth-client';
import { meQueryKey } from '@/lib/me';
import { fonts, Theme, useTheme } from '@/theme';

const TOTAL = 9;
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 12 - 1940 + 1 }, (_, i) => 1940 + i);

type Answers = {
  goal: string | null;
  level: string | null;
  restDays: number[];
  location: string | null;
  sessionMinutes: number | null;
  sheetChoice: string | null;
  sex: 'mulher' | 'homem' | null;
  weightKg: number;
  heightCm: number;
  birth: { day: number; month: number; year: number };
  photoUri: string | null;
  username: string;
};

type UsernameState = 'idle' | 'checking' | 'ok' | 'taken' | 'invalid';

export default function Onboarding() {
  const t = useTheme();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [a, setA] = useState<Answers>({
    goal: null,
    level: null,
    restDays: [],
    location: null,
    sessionMinutes: null,
    sheetChoice: null,
    sex: null,
    weightKg: 70,
    heightCm: 170,
    birth: { day: 1, month: 0, year: 2000 },
    photoUri: null,
    username: suggestUsername(session?.user.name ?? ''),
  });
  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setA((prev) => ({ ...prev, [key]: value }));
  const usernameState = useUsernameCheck(a.username);

  const next = () => {
    setError(null);
    setStep((s) => s + 1);
  };
  const back = () => setStep((s) => Math.max(1, s - 1));

  async function pickPhoto(fromCamera: boolean) {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    };
    if (fromCamera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Câmera bloqueada', 'Libere o acesso à câmera nas configurações do celular.');
        return;
      }
    }
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) set('photoUri', result.assets[0].uri);
  }

  async function finish() {
    if (!a.sex) return;
    setSaving(true);
    setError(null);
    const { day, month, year } = a.birth;
    try {
      await apiFetch('/api/me/profile', {
        method: 'PUT',
        body: JSON.stringify({
          username: a.username,
          goal: a.goal,
          level: a.level,
          restDays: a.restDays,
          location: a.location,
          sessionMinutes: a.sessionMinutes,
          sheetChoice: a.sheetChoice,
          sex: a.sex,
          birthDate: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
          heightCm: a.heightCm,
          weightKg: a.weightKg,
        }),
      });
    } catch (e) {
      setSaving(false);
      setError(e instanceof ApiError ? e.message : 'Sem conexão. Tente de novo.');
      return;
    }
    if (a.photoUri) {
      try {
        await uploadAvatar(a.photoUri);
      } catch {
        Alert.alert('Foto não enviada', 'Seu perfil foi salvo. Você pode trocar a foto depois, no perfil.');
      }
    }
    setSaving(false);
    setStep(TOTAL + 1);
  }

  // Termina de vez: o app recarrega o perfil e vai para o início.
  const done = () => queryClient.invalidateQueries({ queryKey: meQueryKey });

  if (step > TOTAL) return <GroupInvite t={t} onSkip={done} />;

  const skippable = step <= 6;
  const skip = () => {
    const keys: (keyof Answers)[] = ['goal', 'level', 'restDays', 'location', 'sessionMinutes', 'sheetChoice'];
    const key = keys[step - 1];
    set(key, (key === 'restDays' ? [] : null) as never);
    next();
  };

  const daysInMonth = new Date(a.birth.year, a.birth.month + 1, 0).getDate();
  const trainingDays = weekDays.map((d, i) => ({ ...d, i })).filter((d) => !a.restDays.includes(d.i));

  let title = '';
  let subtitle = '';
  let body: ReactNode = null;
  let canContinue = true;
  let action = next;
  let actionLabel = 'Continuar';

  switch (step) {
    case 1:
      title = 'Qual é o seu objetivo principal?';
      subtitle = 'Usamos isso para sugerir treinos e exercícios';
      body = goals.map((o) => (
        <OptionCard key={o.value} {...o} selected={a.goal === o.value} onPress={() => set('goal', o.value)} />
      ));
      canContinue = a.goal !== null;
      break;
    case 2:
      title = 'Há quanto tempo você treina?';
      subtitle = 'Ajusta as explicações e a intensidade sugerida';
      body = levels.map((o) => (
        <OptionCard key={o.value} {...o} selected={a.level === o.value} onPress={() => set('level', o.value)} />
      ));
      canContinue = a.level !== null;
      break;
    case 3: {
      title = 'Quais são seus dias de folga?';
      subtitle = 'Escolha até 2. Nesses dias sua sequência não quebra';
      const restNames = a.restDays
        .slice()
        .sort()
        .map((i) => weekDays[i].name);
      body = (
        <>
          <View style={styles.days}>
            {weekDays.map((d, i) => {
              const on = a.restDays.includes(i);
              return (
                <Pressable
                  key={i}
                  accessibilityRole="checkbox"
                  accessibilityLabel={d.name}
                  accessibilityState={{ checked: on }}
                  onPress={() =>
                    set(
                      'restDays',
                      on
                        ? a.restDays.filter((x) => x !== i)
                        : a.restDays.length < 2
                          ? [...a.restDays, i]
                          : [a.restDays[1], i],
                    )
                  }
                  style={[
                    styles.chip,
                    on
                      ? { backgroundColor: t.ink, borderColor: t.ink }
                      : { backgroundColor: t.surface, borderColor: t.line },
                  ]}>
                  <Text style={{ color: on ? t.onInk : t.ink, fontSize: 14 }}>{d.short}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
            <Logo size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontWeight: '600', fontSize: 14 }}>
                {restNames.length ? capitalize(joinPt(restNames)) : 'Sem folga'}
              </Text>
              <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>
                {trainingDays.length === 7
                  ? 'Treinando os 7 dias, sua lua fica cheia toda semana'
                  : `Treinando nos outros ${trainingDays.length} dias, sua lua fica cheia toda semana`}
              </Text>
            </View>
          </View>
        </>
      );
      break;
    }
    case 4:
      title = 'Onde você costuma treinar?';
      subtitle = 'Filtramos exercícios pelos equipamentos disponíveis';
      body = locations.map((o) => (
        <OptionCard key={o.value} {...o} selected={a.location === o.value} onPress={() => set('location', o.value)} />
      ));
      canContinue = a.location !== null;
      break;
    case 5:
      title = 'Quanto tempo você tem por treino?';
      subtitle = 'Ajuda a montar treinos que cabem no seu dia';
      body = durations.map((o) => (
        <OptionCard
          key={o.value}
          {...o}
          selected={a.sessionMinutes === o.value}
          onPress={() => set('sessionMinutes', o.value)}
        />
      ));
      canContinue = a.sessionMinutes !== null;
      break;
    case 6:
      title = 'Você já tem uma ficha de treino?';
      subtitle = 'Pode ser a da academia ou a do seu personal';
      body = sheetChoices.map((o) => (
        <OptionCard
          key={o.value}
          {...o}
          selected={a.sheetChoice === o.value}
          onPress={() => set('sheetChoice', o.value)}
        />
      ));
      canContinue = a.sheetChoice !== null;
      break;
    case 7:
      title = 'Qual é o seu sexo?';
      subtitle = 'Usamos para estimar seu metabolismo e o gasto calórico dos treinos';
      body = (
        <View style={styles.sexRow}>
          {(
            [
              { value: 'mulher', label: 'Mulher', img: require('@/assets/images/onboarding/mulher.webp') },
              { value: 'homem', label: 'Homem', img: require('@/assets/images/onboarding/homem.webp') },
            ] as const
          ).map((o) => {
            const on = a.sex === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => set('sex', o.value)}
                style={[styles.sexCard, { borderColor: on ? t.ink : t.line, borderWidth: on ? 1.5 : 1 }]}>
                {/* As ilustrações têm fundo de papel: o cartão fica claro também no tema escuro. */}
                <View style={styles.sexPaper}>
                  <Image source={o.img} style={styles.sexImg} contentFit="contain" />
                </View>
                <Text style={{ color: t.ink, fontSize: 15, marginTop: 8 }}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
      );
      canContinue = a.sex !== null;
      break;
    case 8:
      title = 'Suas medidas';
      subtitle = 'Com elas calculamos seu gasto diário. Não aparecem no perfil';
      body = (
        <>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line }]}>
            <ValueRow t={t} label="Peso" value={a.weightKg.toLocaleString('pt-BR')} unit="kg" />
            <Ruler min={30} max={200} step={0.5} major={10} value={a.weightKg} onChange={(v) => set('weightKg', v)} />
          </View>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line }]}>
            <ValueRow t={t} label="Altura" value={String(a.heightCm)} unit="cm" />
            <Ruler min={120} max={220} step={1} major={10} value={a.heightCm} onChange={(v) => set('heightCm', v)} />
          </View>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line }]}>
            <Text style={{ color: t.muted, fontSize: 12 }}>Data de nascimento</Text>
            <View style={styles.wheels}>
              <Wheel
                items={Array.from({ length: daysInMonth }, (_, i) => String(i + 1))}
                index={Math.min(a.birth.day, daysInMonth) - 1}
                onChange={(i) => set('birth', { ...a.birth, day: i + 1 })}
              />
              <Wheel
                items={months}
                index={a.birth.month}
                onChange={(i) => {
                  const max = new Date(a.birth.year, i + 1, 0).getDate();
                  set('birth', { ...a.birth, month: i, day: Math.min(a.birth.day, max) });
                }}
              />
              <Wheel
                items={YEARS.map(String)}
                index={YEARS.indexOf(a.birth.year)}
                onChange={(i) => {
                  const year = YEARS[i];
                  const max = new Date(year, a.birth.month + 1, 0).getDate();
                  set('birth', { ...a.birth, year, day: Math.min(a.birth.day, max) });
                }}
              />
            </View>
          </View>
        </>
      );
      break;
    case 9:
      title = 'Mostre quem treina';
      subtitle = 'Sua foto aparece no feed e nos grupos';
      body = (
        <>
          <View style={{ alignItems: 'center' }}>
            <View style={[styles.avatar, { backgroundColor: t.surface, borderColor: t.line }]}>
              {a.photoUri ? (
                <Image source={{ uri: a.photoUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
              ) : (
                <Feather name="user" size={52} color={t.muted} />
              )}
            </View>
          </View>
          <View style={styles.photoButtons}>
            <View style={{ flex: 1 }}>
              <Button title="Câmera" variant="outline" onPress={() => pickPhoto(true)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Galeria" variant="outline" onPress={() => pickPhoto(false)} />
            </View>
          </View>
          <TextField
            label="Nome de usuário"
            value={a.username ? `@${a.username}` : ''}
            placeholder="@seunome"
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={(v) =>
              set(
                'username',
                v
                  .replace(/^@/, '')
                  .toLowerCase()
                  .replace(/[^a-z0-9._]/g, '')
                  .slice(0, 20),
              )
            }
            state={
              usernameState === 'ok'
                ? 'ok'
                : usernameState === 'taken' || usernameState === 'invalid'
                  ? 'error'
                  : 'default'
            }
          />
          <Text
            style={{
              fontSize: 12,
              marginTop: -4,
              color:
                usernameState === 'ok'
                  ? t.ok
                  : usernameState === 'checking' || usernameState === 'idle'
                    ? t.muted
                    : t.danger,
            }}>
            {
              {
                idle: 'Letras, números, ponto e sublinhado',
                checking: 'Verificando…',
                ok: 'Disponível',
                taken: 'Já está em uso',
                invalid: 'Use de 3 a 20 letras, números, ponto ou sublinhado',
              }[usernameState]
            }
          </Text>
        </>
      );
      canContinue = usernameState === 'ok';
      action = finish;
      actionLabel = 'Concluir';
      break;
  }

  return (
    <Screen>
      <View style={styles.top}>
        {step > 1 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={12} onPress={back}>
            <Feather name="arrow-left" size={22} color={t.ink} />
          </Pressable>
        ) : (
          <View />
        )}
        {skippable ? (
          <Pressable accessibilityRole="button" hitSlop={12} onPress={skip}>
            <Text style={{ color: t.muted, fontSize: 13 }}>Pular</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.progress} accessibilityLabel={`Passo ${step} de ${TOTAL}`}>
        {Array.from({ length: TOTAL }, (_, i) => (
          <View key={i} style={[styles.bar, { backgroundColor: i < step ? t.ink : t.line }]} />
        ))}
      </View>

      <Text style={[styles.title, { color: t.ink }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: t.muted }]}>{subtitle}</Text>
      <View style={styles.body}>{body}</View>

      <View style={styles.bottom}>
        {error ? <Text style={{ color: t.danger, textAlign: 'center', fontSize: 13 }}>{error}</Text> : null}
        <Button title={actionLabel} onPress={action} disabled={!canContinue} loading={saving} />
      </View>
    </Screen>
  );
}

function GroupInvite({ t, onSkip }: { t: Theme; onSkip: () => void }) {
  const soon = () => Alert.alert('Em breve', 'Os grupos chegam nas próximas versões do MoonStyle.');
  const items: { icon: React.ComponentProps<typeof Feather>['name']; text: string }[] = [
    { icon: 'camera', text: 'Foto diária do treino conta para a sequência do grupo' },
    { icon: 'calendar', text: 'Calendário de fotos e ranking' },
    { icon: 'message-circle', text: 'Chat do grupo' },
    { icon: 'settings', text: 'Quem cria define as folgas e se é público' },
  ];
  return (
    <Screen>
      <Pressable style={{ alignSelf: 'flex-end' }} accessibilityRole="button" hitSlop={12} onPress={onSkip}>
        <Text style={{ color: t.muted, fontSize: 13 }}>Agora não</Text>
      </Pressable>
      <View style={styles.moons}>
        {[0.2, 0.4, 0.6, 0.8, 1].map((f) => (
          <MoonPhase key={f} fraction={f} size={28} />
        ))}
      </View>
      <Text style={[styles.title, { color: t.ink, textAlign: 'center' }]}>Treinar com amigos</Text>
      <Text style={[styles.subtitle, { color: t.muted, textAlign: 'center' }]}>
        Monte um grupo e mantenham a sequência juntos
      </Text>
      <View style={{ gap: 12, marginTop: 24 }}>
        {items.map((it) => (
          <View key={it.text} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Feather name={it.icon} size={17} color={t.ink} />
            <Text style={{ color: t.ink, fontSize: 14, flex: 1 }}>{it.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.bottom}>
        <Button title="Criar um grupo" onPress={soon} />
        <Button title="Entrar com código de convite" variant="outline" onPress={soon} />
      </View>
    </Screen>
  );
}

function ValueRow({ t, label, value, unit }: { t: Theme; label: string; value: string; unit: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <Text style={{ color: t.muted, fontSize: 12 }}>{label}</Text>
      <Text>
        <Text style={{ fontFamily: fonts.serif, fontSize: 26, color: t.ink }}>{value}</Text>
        <Text style={{ color: t.muted, fontSize: 12 }}> {unit}</Text>
      </Text>
    </View>
  );
}

// Verifica o @usuário na API enquanto a pessoa digita (com uma pequena espera).
function useUsernameCheck(username: string): UsernameState {
  const [result, setResult] = useState<{ username: string; available: boolean } | null>(null);
  const valid = /^[a-z0-9._]{3,20}$/.test(username);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<{ available: boolean }>(`/api/usernames/${encodeURIComponent(username)}`);
        if (!cancelled) setResult({ username, available: res.available });
      } catch {
        // Sem conexão: continua em "verificando" até a próxima tentativa.
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, valid]);

  if (!username) return 'idle';
  if (!valid) return 'invalid';
  if (result?.username !== username) return 'checking';
  return result.available ? 'ok' : 'taken';
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 24 },
  progress: { flexDirection: 'row', gap: 4, marginTop: 10, marginBottom: 20 },
  bar: { flex: 1, height: 3, borderRadius: 2 },
  title: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 32 },
  subtitle: { fontSize: 14, marginTop: 6 },
  body: { marginTop: 20, gap: 9 },
  bottom: { marginTop: 'auto', paddingTop: 24, gap: 10 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  chip: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginTop: 16,
  },
  sexRow: { flexDirection: 'row', gap: 12 },
  sexCard: { flex: 1, borderRadius: 18, padding: 8, alignItems: 'center' },
  sexPaper: {
    width: '100%',
    aspectRatio: 0.6,
    backgroundColor: '#F4F2EA',
    borderRadius: 12,
    overflow: 'hidden',
    padding: 6,
  },
  sexImg: { flex: 1 },
  box: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12 },
  wheels: { flexDirection: 'row', marginTop: 4 },
  avatar: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoButtons: { flexDirection: 'row', gap: 10, marginVertical: 8 },
  moons: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 28, marginBottom: 18 },
});
