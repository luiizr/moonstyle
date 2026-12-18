// PRÉVIA LOCAL TEMPORÁRIA: não commitar.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import Treinos from './(app)/(tabs)/treinos';
import Perfil from './(app)/(tabs)/perfil';
import Ativo from './(app)/treino/index';
import Salvar from './(app)/treino/salvar';
import Config from './(app)/configuracoes/index';
import Exercicios from './(app)/(tabs)/exercicios';
import Musculo from './(app)/exercicios/[musculo]';
import Exercicio from './(app)/exercicio/[slug]';
import Grupos from './(app)/(tabs)/grupos';
import NovoGrupo from './(app)/grupo/novo';
import Entrar from './(app)/grupo/entrar';
import Grupo from './(app)/grupo/[id]/index';
import Ajustes from './(app)/grupo/[id]/ajustes';
import { useWorkoutStore } from '@/features/workout/store';
import { Ruler } from '@/components/ruler';
import { Wheel } from '@/components/wheel';
import { Text, View } from 'react-native';

function Medidas() {
  const [w, setW] = useState(70);
  const [y, setY] = useState(5);
  return (
    <View style={{ padding: 16, gap: 24, backgroundColor: '#EFE9DD', flex: 1 }}>
      <Text testID="peso">{w} kg</Text>
      <Ruler min={30} max={200} step={0.1} major={10} minorEvery={2} gap={5.5} value={w} onChange={setW} />
      <Text testID="ano">ano {y}</Text>
      <View style={{ height: 170, flexDirection: 'row' }}>
        <Wheel items={Array.from({ length: 30 }, (_, i) => String(1990 + i))} index={y} onChange={setY} />
      </View>
    </View>
  );
}

const IMG = 'https://moonstyle-api.vercel.app/media/exercises/';
const me = {
  user: { id: 'u', name: 'Rafa Souza', email: 'rafa@exemplo.com', image: null },
  profile: { userId: 'u', username: 'rafasouza', restDays: [0, 3], heightCm: 178, weightKg: 82.4 },
};
const days = ['01', '03', '04', '06', '08', '09', '11', '12', '14', '15', '17', '18'].map((d) => `2026-12-${d}`);

function seed() {
  const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
  qc.setQueryData(['me'], me);
  qc.setQueryData(['routines'], [
    { id: 'r1', name: 'Treino A · Peito e tríceps', exercises: [{ name: 'Supino reto com barra', muscle: 'Peito', sets: 4, reps: '8-10', slug: null, image: `${IMG}supino-reto-barra-1.webp` }, { name: 'Tríceps na polia', muscle: 'Tríceps', sets: 3, reps: '12', slug: null, image: null }], muscles: ['Peito', 'Tríceps'], estimatedMin: 55, updatedAt: '' },
    { id: 'r2', name: 'Treino B · Costas e bíceps', exercises: [{ name: 'Remada curvada', muscle: 'Costas', sets: 4, reps: '10', slug: null, image: null }], muscles: ['Costas', 'Bíceps'], estimatedMin: 50, updatedAt: '' },
  ]);
  const items = [
    { id: 'w1', title: 'Treino A · Peito e tríceps', startedAt: '2026-12-17T10:00:00Z', durationMin: 52, volumeKg: 8420, setsCount: 18, prsCount: 2 },
    { id: 'w2', title: 'Pernas', startedAt: '2026-12-15T10:00:00Z', durationMin: 64, volumeKg: 12300, setsCount: 22, prsCount: 0 },
  ];
  qc.setQueryData(['history', 'rafasouza'], { pages: [{ items, nextCursor: null }], pageParams: [null] });
  qc.setQueryData(['profile', 'rafasouza'], { id: 'u', name: 'Rafa Souza', image: null, username: 'rafasouza', streak: 12, workouts: 86, followers: 43, following: 51, followedByMe: false, isMe: true, measures: { weightKg: 82.4, heightCm: 178 } });
  qc.setQueryData(['calendar', 'rafasouza', '2026-12'], { month: '2026-12', days, restDays: [0, 3], today: '2026-12-18' });
  qc.setQueryData(['groups'], { groups: [{ id: 'g1', name: 'Galera do Smart Fit', imageUrl: null, postedToday: false }, { id: 'g2', name: 'Família', imageUrl: null, postedToday: true }] });
  qc.setQueryData(['previous', 'Supino reto com barra,Tríceps na polia'], { 'Supino reto com barra': [{ warmup: true, weightKg: 40, reps: 12 }, { warmup: false, weightKg: 70, reps: 10 }, { warmup: false, weightKg: 75, reps: 8 }] });
  const P = (n: string) => `${IMG}${n}.webp`;
  const A = (id: string, name: string) => ({ id, name, image: null, username: name.split(' ')[0].toLowerCase() });
  qc.setQueryData(['groups'], {
    groups: [
      { id: 'g1', name: 'Galera da academia', imageUrl: null, visibility: 'invite', maxRestDays: 2, members: 8, myRestDays: [0, 6], myStreak: 14, rank: 2, postedToday: false, restToday: false },
      { id: 'g2', name: 'Corrida de domingo', imageUrl: null, visibility: 'public', maxRestDays: 1, members: 23, myRestDays: [], myStreak: 31, rank: 5, postedToday: true, restToday: false },
    ],
    discover: [{ id: 'g3', name: 'Desafio 30 dias', imageUrl: null, maxRestDays: 2, members: 412 }],
  });
  const ranking = [
    { user: A('a', 'Marina Costa'), role: 'owner', streak: 21, restToday: false, postedAt: '2026-12-18T10:12:00Z' },
    { user: A('u', 'Rafa Souza'), role: 'member', streak: 14, restToday: false, postedAt: null },
    { user: A('b', 'Bruno Lima'), role: 'member', streak: 9, restToday: true, postedAt: null },
    { user: A('c', 'Júlia Prado'), role: 'member', streak: 6, restToday: false, postedAt: '2026-12-18T11:45:00Z' },
  ];
  qc.setQueryData(['group', 'g1'], { id: 'g1', name: 'Galera da academia', description: null, imageUrl: null, visibility: 'invite', maxRestDays: 2, isOwner: true, isMember: true, inviteCode: 'K7M2QX', myRestDays: [0, 6], ranking });
  qc.setQueryData(['group', 'g3'], { id: 'g3', name: 'Desafio 30 dias', description: null, imageUrl: null, visibility: 'public', maxRestDays: 2, isOwner: false, isMember: false, inviteCode: null, myRestDays: [], ranking });
  const covers = ['supino-inclinado-barra-1', 'crossover-2', 'peck-deck-2', 'supino-maquina-2', 'mergulho-paralelas-2', 'crucifixo-halteres-2'];
  qc.setQueryData(['group-calendar', 'g1', '2026-12'], { month: '2026-12', members: 8, days: ['02', '04', '05', '07', '09', '10', '12', '14', '15', '17'].map((d, i) => ({ day: `2026-12-${d}`, count: (i % 7) + 1, cover: P(covers[i % 6]) })) });
  qc.setQueryData(['group-checkins', 'g1', '2026-12-18'], { day: '2026-12-18', items: covers.map((c, i) => ({ id: c, photoUrl: P(c), createdAt: '', workoutId: null, user: ranking[i % 4].user })) });
  qc.setQueryData(['group-chat', 'g1'], {
    messages: [
      { id: 'm1', body: 'Bora que hoje é perna', createdAt: '2026-12-18T09:00:00Z', user: A('a', 'Marina Costa') },
      { id: 'm2', body: 'Saindo da academia agora, posto já', createdAt: '2026-12-18T09:50:00Z', user: A('u', 'Rafa Souza') },
      { id: 'm3', body: 'Hoje é minha folga', createdAt: '2026-12-18T10:20:00Z', user: A('b', 'Bruno Lima') },
    ],
    events: [{ id: 'e1', createdAt: '2026-12-18T09:40:00Z', photoUrl: P('crossover-2'), user: A('c', 'Júlia Prado') }],
  });
  return qc;
}

let started = false;
export default function Preview() {
  const { s } = useLocalSearchParams<{ s?: string }>();
  const [qc] = useState(seed);
  if (!started && (s === 'ativo' || s === 'salvar')) {
    started = true;
    const st = useWorkoutStore.getState();
    st.start('Treino A · Peito e tríceps', 'r1', [
      { name: 'Supino reto com barra', muscle: 'Peito', image: `${IMG}supino-reto-barra-1.webp`, sets: 3, reps: '8-10' },
      { name: 'Tríceps na polia', muscle: 'Tríceps', image: null, sets: 3, reps: '12' },
    ]);
    const ex = useWorkoutStore.getState().session!.exercises;
    st.addSet(ex[0].key, true);
    const sets = useWorkoutStore.getState().session!.exercises[0].sets;
    st.updateSet(ex[0].key, sets[0].key, { weight: '72.5', reps: '10' });
    st.toggleDone(ex[0].key, sets[0].key);
    st.toggleCollapsed(ex[1].key);
  }
  const Screen = { treinos: Treinos, perfil: Perfil, ativo: Ativo, salvar: Salvar, config: Config, exercicios: Exercicios, musculo: Musculo, exercicio: Exercicio, grupos: Grupos, novo: NovoGrupo, entrar: Entrar, grupo: Grupo, ajustes: Ajustes, medidas: Medidas }[s ?? 'treinos'] ?? Treinos;
  return (
    <QueryClientProvider client={qc}>
      <Screen />
    </QueryClientProvider>
  );
}
