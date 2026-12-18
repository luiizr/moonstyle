// PRÉVIA LOCAL TEMPORÁRIA: não commitar.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import Post from './(app)/post/[id]';

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
const set = (id: number, warmup: boolean, weightKg: number, reps: number, isPr = false) => ({ id: String(id), warmup, weightKg, reps, isPr });
qc.setQueryData(['workout', 'x'], {
  id: 'x', title: 'Treino A · Peito e tríceps', caption: null, location: null,
  photoUrl: 'https://moonstyle-api.vercel.app/media/exercises/supino-inclinado-barra-1.webp',
  startedAt: '2026-12-18T10:12:00Z', durationMin: 52, volumeKg: 8420, setsCount: 18, prsCount: 2, likes: 24, likedByMe: true,
  author: { id: 'a', name: 'Marina Costa', image: null, username: 'marinacosta' },
  muscles: [{ name: 'Peito', percent: 55 }, { name: 'Tríceps', percent: 30 }, { name: 'Ombros', percent: 15 }],
  exercises: [{ id: 'e1', name: 'Supino reto com barra', muscle: 'Peito', slug: 'supino-reto-barra', image: 'https://moonstyle-api.vercel.app/media/exercises/supino-inclinado-barra-1.webp',
    sets: [set(1, true, 40, 12), set(2, false, 70, 10), set(3, false, 75, 8, true), set(4, false, 75, 8)] }],
  comments: [],
});
export default function P() {
  return (
    <QueryClientProvider client={qc}>
      <Post />
    </QueryClientProvider>
  );
}
