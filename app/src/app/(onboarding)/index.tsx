import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Href, router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { MoonPhase } from '@/components/moon-phase';
import { OptionCard } from '@/components/option-card';
import { Ruler } from '@/components/ruler';
import { Screen } from '@/components/screen';
import { Wheel, WHEEL_ITEM } from '@/components/wheel';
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
import { cardShadow, fonts, Theme, type, useTheme } from '@/theme';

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

  // Termina e já abre a tela de grupos escolhida (ela só existe depois que o perfil recarrega).
  const goTo = async (path: string) => {
    await done();
    setTimeout(() => router.push(path as Href), 0);
  };

  if (step > TOTAL) return <GroupInvite t={t} onSkip={done} onGo={goTo} />;

  const skippable = step <= 6;
  const skip = () => {
    const keys: (keyof Answers)[] = ['goal', 'level', 'restDays', 'location', 'sessionMinutes', 'sheetChoice'];
    const key = keys[step - 1];
    set(key, (key === 'restDays' ? [] : null) as never);
    next();
  };

  const daysInMonth = new Date(a.birth.year, a.birth.month + 1, 0).getDate();
  const trainingCount = 7 - a.restDays.length;

  let title = '';
  let subtitle = '';
  let body: ReactNode = null;
  let canContinue = true;
  let action = next;
  let actionLabel = 'Continuar';

  switch (step) {
    case 1:
      title = 'Qual é o seu objetivo?';
      subtitle = 'Vamos montar sua experiência com base nisso.';
      body = goals.map((o) => (
        <OptionCard key={o.value} {...o} selected={a.goal === o.value} onPress={() => set('goal', o.value)} />
      ));
      canContinue = a.goal !== null;
      break;
    case 2:
      title = 'Qual é o seu nível?';
      subtitle = 'Sem julgamento: isso só ajusta as sugestões.';
      body = levels.map((o) => (
        <OptionCard key={o.value} {...o} selected={a.level === o.value} onPress={() => set('level', o.value)} />
      ));
      canContinue = a.level !== null;
      break;
    case 3: {
      title = 'Quais dias serão de folga?';
      subtitle = 'Escolha até 2 dias. Folga não quebra sua sequência.';
      const restNames = a.restDays
        .slice()
        .sort()
        .map((i) => weekDays[i].name);
      // Prévia da semana: cada dia de treino enche um pouco a lua; o último fica cheio e dourado.
      const week = weekDays.map((d, i) => {
        const rest = a.restDays.includes(i);
        const trained = weekDays.filter((_, j) => j <= i && !a.restDays.includes(j)).length;
        return { ...d, rest, fraction: rest ? 0 : trained / trainingCount };
      });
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
                      ? { backgroundColor: t.ink }
                      : { backgroundColor: t.surface, borderWidth: 1, borderColor: t.line },
                  ]}>
                  <Text style={[type.labelLg, { color: on ? t.bg : t.ink }]}>{d.short}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <View style={styles.restTop}>
              <View style={[styles.iconCircle, { backgroundColor: t.goldSoft }]}>
                <Logo size={24} color={t.goldText} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[type.titleMd, { color: t.ink }]}>
                  {restNames.length ? capitalize(joinPt(restNames)) : 'Sem folga'}
                </Text>
                <Text style={[type.bodyMd, { color: t.muted }]}>
                  {trainingCount === 7
                    ? 'Treinando os 7 dias, sua lua fica cheia toda semana'
                    : `Treinando nos outros ${trainingCount} dias, sua lua fica cheia toda semana`}
                </Text>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: t.line }]} />
            <View style={styles.weekRow}>
              {week.map((d, i) => (
                <View key={i} style={styles.weekDay}>
                  {d.rest ? (
                    <View style={[styles.restMoon, { borderColor: t.hairline }]} />
                  ) : d.fraction >= 0.999 ? (
                    <View style={[styles.fullMoon, { backgroundColor: t.goldSoft, borderColor: t.gold }]}>
                      <MoonPhase fraction={1} size={14} color={t.dark ? t.gold : t.goldText} />
                    </View>
                  ) : (
                    <MoonPhase fraction={d.fraction} size={24} />
                  )}
                  <Text style={[type.labelSm, { color: t.subtle }]}>{d.short}</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      );
      break;
    }
    case 4:
      title = 'Onde você vai treinar?';
      body = (
        <View style={styles.grid}>
          {locations.map((o) => {
            const on = a.location === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => set('location', o.value)}
                style={[
                  styles.square,
                  cardShadow(t),
                  {
                    backgroundColor: t.surface,
                    borderColor: on ? t.ink : t.line,
                    borderWidth: on ? 2 : 1,
                  },
                ]}>
                {on ? (
                  <View style={[styles.squareCheck, { backgroundColor: t.gold }]}>
                    <MaterialIcons name="check" size={16} color="#1B1C1A" />
                  </View>
                ) : null}
                <MaterialIcons name={o.icon!} size={40} color={on ? t.ink : t.muted} />
                <Text style={[type.titleMd, { color: t.ink }]}>{o.title}</Text>
              </Pressable>
            );
          })}
        </View>
      );
      canContinue = a.location !== null;
      break;
    case 5:
      title = 'Quanto tempo por treino?';
      subtitle = 'Usamos isso para sugerir treinos do tamanho certo.';
      body = durations.map((o) => (
        <OptionCard
          key={o.value}
          {...o}
          indicator="ring"
          selected={a.sessionMinutes === o.value}
          onPress={() => set('sessionMinutes', o.value)}
        />
      ));
      canContinue = a.sessionMinutes !== null;
      break;
    case 6:
      title = 'Você já tem uma ficha de treino?';
      body = sheetChoices.map((o) => (
        <OptionCard
          key={o.value}
          {...o}
          indicator="check"
          selected={a.sheetChoice === o.value}
          onPress={() => set('sheetChoice', o.value)}
        />
      ));
      canContinue = a.sheetChoice !== null;
      break;
    case 7:
      title = 'Qual é o seu sexo?';
      subtitle = 'Usamos para estimar seu gasto calórico nos treinos.';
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
                style={[
                  styles.sexCard,
                  cardShadow(t),
                  { backgroundColor: t.surface, borderColor: on ? t.ink : t.line, borderWidth: on ? 2 : 1 },
                ]}>
                {on ? (
                  <View style={[styles.squareCheck, { backgroundColor: t.gold, zIndex: 1 }]}>
                    <MaterialIcons name="check" size={16} color="#1B1C1A" />
                  </View>
                ) : null}
                {/* As ilustrações têm fundo de papel: o miolo fica claro também no tema escuro. */}
                <View style={styles.sexPaper}>
                  <Image source={o.img} style={styles.sexImg} contentFit="contain" />
                </View>
                <Text style={[type.titleMd, { color: t.ink, marginTop: 12 }]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
      );
      canContinue = a.sex !== null;
      break;
    case 8:
      title = 'Suas medidas';
      body = (
        <>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <Text style={[type.titleMd, { color: t.ink }]}>Peso</Text>
            <BigValue t={t} value={a.weightKg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} unit="kg" />
            <Ruler
              min={30}
              max={200}
              step={0.1}
              major={10}
              minorEvery={2}
              gap={5.5}
              value={a.weightKg}
              onChange={(v) => set('weightKg', v)}
            />
          </View>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <Text style={[type.titleMd, { color: t.ink }]}>Altura</Text>
            <BigValue t={t} value={String(a.heightCm)} unit="cm" />
            <Ruler
              min={120}
              max={220}
              step={0.2}
              major={5}
              gap={11}
              value={a.heightCm}
              onChange={(v) => set('heightCm', Math.round(v))}
            />
          </View>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
            <Text style={[type.titleMd, { color: t.ink }]}>Data de nascimento</Text>
            <View style={styles.wheels}>
              <View pointerEvents="none" style={[styles.wheelBand, { backgroundColor: t.surfaceAlt }]} />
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
    case 9: {
      title = 'Sua foto e seu @';
      const ok = usernameState === 'ok';
      const bad = usernameState === 'taken' || usernameState === 'invalid';
      body = (
        <>
          <View style={styles.photoArea}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Escolher foto"
              onPress={() => pickPhoto(false)}
              style={[styles.avatar, { backgroundColor: t.surfaceAlt, borderColor: t.line }]}>
              {a.photoUri ? (
                <Image source={{ uri: a.photoUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
              ) : (
                <MaterialIcons name="person-outline" size={48} color={t.muted} />
              )}
            </Pressable>
            <View style={[styles.camBadge, { backgroundColor: t.gold, borderColor: t.bg }]}>
              <MaterialIcons name="photo-camera" size={16} color="#1B1C1A" />
            </View>
          </View>
          <View style={styles.photoButtons}>
            <Pill t={t} label="Tirar foto" onPress={() => pickPhoto(true)} />
            <Pill t={t} label="Escolher da galeria" onPress={() => pickPhoto(false)} />
          </View>
          <View style={[styles.box, { backgroundColor: t.surface, borderColor: t.line, gap: 8 }, cardShadow(t)]}>
            <Text style={[type.labelLg, { color: t.ink }]}>@ Nome de usuário</Text>
            <View
              style={[
                styles.userInput,
                { backgroundColor: t.surfaceLow, borderColor: ok ? t.ok : bad ? t.danger : t.hairline },
              ]}>
              <Text style={[type.bodyLg, { color: t.subtle }]}>@</Text>
              <TextInput
                value={a.username}
                placeholder="seunome"
                placeholderTextColor={t.subtle}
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
                style={[type.bodyLg, styles.userText, { color: t.ink }]}
              />
              {ok ? <MaterialIcons name="check-circle-outline" size={20} color={t.ok} /> : null}
            </View>
            <Text style={[type.labelSm, { color: ok ? t.ok : bad ? t.danger : t.subtle }]}>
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
          </View>
          <Text style={[type.bodyMd, { color: t.subtle, textAlign: 'center', marginTop: 8 }]}>
            Você pode mudar depois no seu perfil.
          </Text>
        </>
      );
      canContinue = ok;
      action = finish;
      actionLabel = 'Concluir';
      break;
    }
  }

  return (
    <Screen>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={8}
          onPress={back}
          disabled={step === 1}
          style={[styles.back, { opacity: step === 1 ? 0 : 1 }]}>
          <MaterialIcons name="arrow-back" size={22} color={t.ink} />
        </Pressable>
        <View
          style={[styles.track, { backgroundColor: t.dark ? t.line : t.surfaceAlt }]}
          accessibilityRole="progressbar"
          accessibilityLabel={`Passo ${step} de ${TOTAL}`}>
          <View style={[styles.fill, { width: `${(step / TOTAL) * 100}%`, backgroundColor: t.gold }]} />
        </View>
        {skippable ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={skip} style={styles.skip}>
            <Text style={[type.labelLg, { color: t.muted }]}>Pular</Text>
          </Pressable>
        ) : (
          <View style={styles.skip} />
        )}
      </View>

      <Text style={[type.headlineLgMobile, { color: t.ink }]}>{title}</Text>
      {subtitle ? <Text style={[type.bodyMd, { color: t.muted, marginTop: 4 }]}>{subtitle}</Text> : null}
      <View style={styles.body}>{body}</View>

      <View style={styles.bottom}>
        {error ? <Text style={[type.bodyMd, { color: t.danger, textAlign: 'center' }]}>{error}</Text> : null}
        <Button title={actionLabel} onPress={action} disabled={!canContinue} loading={saving} />
      </View>
    </Screen>
  );
}

function GroupInvite({ t, onSkip, onGo }: { t: Theme; onSkip: () => void; onGo: (path: string) => void }) {
  return (
    <Screen>
      <Pressable
        style={styles.close}
        accessibilityRole="button"
        accessibilityLabel="Fechar"
        hitSlop={8}
        onPress={onSkip}>
        <MaterialIcons name="close" size={24} color={t.ink} />
      </Pressable>
      <View style={styles.inviteMain}>
        <View style={styles.faces}>
          <Avatar name="Mulher" image={null} size={52} source={require('@/assets/images/onboarding/mulher.webp')} />
          <View style={{ marginHorizontal: -10, zIndex: 1 }}>
            <Avatar name="Você" image={null} size={72} source={require('@/assets/images/onboarding/homem.webp')} />
          </View>
          <Avatar name="Amigo" image={null} size={52} source={require('@/assets/images/onboarding/mulher.webp')} />
        </View>
        <View style={[styles.moonPill, { backgroundColor: t.surface }]}>
          {[0.2, 0.4, 0.6, 0.8].map((f) => (
            <MoonPhase key={f} fraction={f} size={14} />
          ))}
          <MoonPhase fraction={1} size={14} color={t.gold} />
        </View>
        <Text style={[type.headlineLgMobile, { color: t.ink, textAlign: 'center', marginTop: 32 }]}>
          Treine junto com seus amigos
        </Text>
        <Text style={[type.bodyMd, { color: t.muted, textAlign: 'center', marginTop: 8 }]}>
          Nos grupos, cada um posta a foto do treino do dia. Quem falta zera a sequência no grupo.
        </Text>
        <View style={{ gap: 16, marginTop: 32, alignSelf: 'stretch' }}>
          <RowCard t={t} icon="add-circle-outline" label="Criar um grupo" onPress={() => onGo('/grupo/novo')} />
          <RowCard t={t} icon="confirmation-number" label="Entrar com código" onPress={() => onGo('/grupo/entrar')} />
        </View>
      </View>
      <Pressable accessibilityRole="button" onPress={onSkip} style={styles.notNow}>
        <Text style={[type.labelLg, { color: t.muted }]}>Agora não</Text>
      </Pressable>
    </Screen>
  );
}

function RowCard({
  t,
  icon,
  label,
  onPress,
}: {
  t: Theme;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.rowCard, { backgroundColor: t.surface, borderColor: t.line }, cardShadow(t)]}>
      <View style={[styles.iconCircle, { backgroundColor: t.goldSoft }]}>
        <MaterialIcons name={icon} size={22} color="#1B1C1A" />
      </View>
      <Text style={[type.titleMd, { color: t.ink, flex: 1 }]}>{label}</Text>
      <MaterialIcons name="chevron-right" size={22} color={t.ink} />
    </Pressable>
  );
}

function Pill({ t, label, onPress }: { t: Theme; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.pill, { backgroundColor: t.surface, borderColor: t.hairline }]}>
      <Text style={[type.labelLg, { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

function BigValue({ t, value, unit }: { t: Theme; value: string; unit: string }) {
  return (
    <Text style={styles.bigValue}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 28, color: t.ink }}>{value}</Text>
      <Text style={{ fontFamily: fonts.serif, fontSize: 28, color: t.ink }}> {unit}</Text>
    </Text>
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
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, height: 40, marginBottom: 24 },
  back: { width: 36, height: 36, marginLeft: -6, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  skip: { minWidth: 40, alignItems: 'flex-end' },
  body: { marginTop: 24, gap: 12 },
  bottom: { marginTop: 'auto', paddingTop: 24, gap: 10 },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, marginBottom: 12 },
  chip: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 12, padding: 24 },
  restTop: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, marginVertical: 16 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4 },
  weekDay: { alignItems: 'center', gap: 6 },
  restMoon: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed' },
  fullMoon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  square: {
    width: '47.5%',
    flexGrow: 1,
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  squareCheck: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sexRow: { flexDirection: 'row', gap: 16 },
  sexCard: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center' },
  sexPaper: {
    width: '100%',
    aspectRatio: 0.6,
    backgroundColor: '#F4F2EA',
    borderRadius: 8,
    overflow: 'hidden',
    padding: 6,
  },
  sexImg: { flex: 1 },
  box: { borderWidth: 1, borderRadius: 12, padding: 16 },
  bigValue: { textAlign: 'center', marginTop: 4 },
  wheels: { flexDirection: 'row', marginTop: 12 },
  wheelBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: WHEEL_ITEM * 2,
    height: WHEEL_ITEM,
    borderRadius: 8,
  },
  photoArea: { alignSelf: 'center', marginTop: 8 },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  camBadge: {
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
  photoButtons: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 16 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  userInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  userText: { flex: 1, padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
  close: { alignSelf: 'flex-end', padding: 4 },
  inviteMain: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  faces: { flexDirection: 'row', alignItems: 'center' },
  moonPill: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: -6,
    zIndex: 2,
  },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 16, borderWidth: 1, borderRadius: 12, padding: 16 },
  notNow: { alignSelf: 'center', paddingVertical: 16 },
});
