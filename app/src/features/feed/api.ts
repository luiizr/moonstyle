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
    sets: { id: string; warmup: boolean; weightKg: number | null; reps: number | null; isPr: boolean }[];
  }[];
  comments: { id: string; body: string; createdAt: string; author: Author }[];
};

export function useFeed() {
  return useInfiniteQuery({
    queryKey: ['feed'],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      apiFetch<FeedPage>(`/api/feed${pageParam ? `?cursor=${encodeURIComponent(pageParam)}` : ''}`),
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useStreak() {
  return useQuery({ queryKey: ['streak'], queryFn: () => apiFetch<Streak>('/api/streak') });
}

export function useWorkout(id: string) {
  return useQuery({ queryKey: ['workout', id], queryFn: () => apiFetch<WorkoutDetail>(`/api/workouts/${id}`) });
}

// Curtir/descurtir: atualiza a tela na hora e corrige com a resposta da API.
export function useToggleLike(id: string) {
  const qc = useQueryClient();
  const patch = (liked: boolean, likes: number) => {
    qc.setQueryData<InfiniteData<FeedPage>>(['feed'], (data) =>
      data && {
        ...data,
        pages: data.pages.map((p) => ({
          ...p,
          items: p.items.map((it) => (it.id === id ? { ...it, likedByMe: liked, likes } : it)),
        })),
      },
    );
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
