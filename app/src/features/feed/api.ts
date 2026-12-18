import { InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api-client';

export type Author = { id: string; name: string; image: string | null; username: string | null };

export type FeedItem = {
  id: string;
  title: string;
  caption: string | null;
  photoUrl: string | null;
  startedAt: string;
  createdAt: string;
  durationMin: number;
  volumeKg: number;
  prsCount: number;
  likes: number;
  comments: number;
  likedByMe: boolean;
  savedByMe: boolean;
  author: Author;
  muscles: string[];
  exerciseNames: string[];
};

type FeedPage = { items: FeedItem[]; nextCursor: string | null };

export type Streak = {
  streak: number;
  weeklyGoal: number;
  doneThisWeek: number;
  today: string;
  week: { date: string; weekday: number; state: 'done' | 'rest' | 'missed' | 'today' | 'future'; fraction: number }[];
};

export type WorkoutDetail = {
  id: string;
  title: string;
  caption: string | null;
  photoUrl: string | null;
  location: string | null;
  startedAt: string;
  durationMin: number;
  volumeKg: number;
  setsCount: number;
  prsCount: number;
  likes: number;
  likedByMe: boolean;
  author: Author;
  muscles: { name: string; percent: number }[];
  exercises: {
    id: string;
    name: string;
    muscle: string | null;
    slug: string | null;
    image: string | null;
    sets: { id: string; warmup: boolean; weightKg: number | null; reps: number | null; isPr: boolean }[];
  }[];
  comments: { id: string; body: string; createdAt: string; author: Author }[];
};

export type FeedTab = 'seguindo' | 'descobrir';

export function useFeed(tab: FeedTab) {
  return useInfiniteQuery({
    queryKey: ['feed', tab],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      apiFetch<FeedPage>(`/api/feed?tab=${tab}${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ''}`),
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useStreak() {
  return useQuery({ queryKey: ['streak'], queryFn: () => apiFetch<Streak>('/api/streak') });
}

export function useWorkout(id: string) {
  return useQuery({ queryKey: ['workout', id], queryFn: () => apiFetch<WorkoutDetail>(`/api/workouts/${id}`) });
}

// Atualiza um post em todas as abas do feed que estão na memória.
function patchFeed(qc: ReturnType<typeof useQueryClient>, id: string, change: Partial<FeedItem>) {
  qc.setQueriesData<InfiniteData<FeedPage>>(
    { queryKey: ['feed'] },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((p) => ({
          ...p,
          items: p.items.map((it) => (it.id === id ? { ...it, ...change } : it)),
        })),
      },
  );
}

// Curtir/descurtir: atualiza a tela na hora e corrige com a resposta da API.
export function useToggleLike(id: string) {
  const qc = useQueryClient();
  const patch = (liked: boolean, likes: number) => {
    patchFeed(qc, id, { likedByMe: liked, likes });
    qc.setQueryData<WorkoutDetail>(['workout', id], (w) => w && { ...w, likedByMe: liked, likes });
  };
  return useMutation({
    mutationFn: () => apiFetch<{ liked: boolean; likes: number }>(`/api/workouts/${id}/like`, { method: 'POST' }),
    onMutate: (current: { liked: boolean; likes: number }) => {
      patch(!current.liked, current.likes + (current.liked ? -1 : 1));
      return current;
    },
    onError: (_e, _v, current) => current && patch(current.liked, current.likes),
    onSuccess: (r) => patch(r.liked, r.likes),
  });
}

export function useAddComment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) =>
      apiFetch(`/api/workouts/${id}/comments`, { method: 'POST', body: JSON.stringify({ body }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workout', id] });
      qc.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

export function useToggleSave(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<{ saved: boolean }>(`/api/workouts/${id}/save`, { method: 'POST' }),
    onMutate: (saved: boolean) => {
      patchFeed(qc, id, { savedByMe: !saved });
      return saved;
    },
    onError: (_e, saved) => patchFeed(qc, id, { savedByMe: saved }),
    onSuccess: (r) => patchFeed(qc, id, { savedByMe: r.saved }),
  });
}

export function useDeleteWorkout(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch(`/api/workouts/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feed'] });
      qc.invalidateQueries({ queryKey: ['streak'] });
    },
  });
}
