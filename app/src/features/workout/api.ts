import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { apiFetch } from '@/lib/api-client';

export type Routine = {
  id: string;
  name: string;
  exercises: {
    name: string;
    muscle: string | null;
    sets: number;
    reps: string;
    slug: string | null;
    image: string | null;
  }[];
  muscles: string[];
  estimatedMin: number;
  updatedAt: string;
};

export type HistoryItem = {
  id: string;
  title: string;
  startedAt: string;
  durationMin: number;
  volumeKg: number;
  setsCount: number;
  prsCount: number;
};

export type PublicProfile = {
  id: string;
  name: string;
  image: string | null;
  username: string;
  streak: number;
  workouts: number;
  followers: number;
  following: number;
  followedByMe: boolean;
  isMe: boolean;
  measures: { weightKg: number; heightCm: number } | null;
};

export type LibraryExercise = {
  slug: string;
  name: string;
  primary: string;
  primaryName: string | null;
  equipmentName: string;
  image: string | null;
};

export type PreviousSets = Record<string, { warmup: boolean; weightKg: number | null; reps: number | null }[]>;

export function useRoutines() {
  return useQuery({ queryKey: ['routines'], queryFn: () => apiFetch<Routine[]>('/api/routines') });
}

export function useSaveRoutine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (r: {
      id: string | null;
      name: string;
      exercises: { name: string; muscle: string | null; sets: number; reps: string }[];
    }) =>
      apiFetch<Routine>(r.id ? `/api/routines/${r.id}` : '/api/routines', {
        method: r.id ? 'PUT' : 'POST',
        body: JSON.stringify({ name: r.name, exercises: r.exercises }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routines'] }),
  });
}

export function useDeleteRoutine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch(`/api/routines/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routines'] }),
  });
}

export function useProfile(username: string | undefined) {
  return useQuery({
    queryKey: ['profile', username],
    queryFn: () => apiFetch<PublicProfile>(`/api/users/${username}`),
    enabled: !!username,
  });
}

export function useHistory(username: string | undefined) {
  return useInfiniteQuery({
    queryKey: ['history', username],
    enabled: !!username,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      apiFetch<{ items: HistoryItem[]; nextCursor: string | null }>(
        `/api/users/${username}/workouts${pageParam ? `?cursor=${encodeURIComponent(pageParam)}` : ''}`,
      ),
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useCalendar(username: string | undefined, month: string) {
  return useQuery({
    queryKey: ['calendar', username, month],
    enabled: !!username,
    queryFn: () =>
      apiFetch<{ month: string; days: string[]; restDays: number[]; today: string }>(
        `/api/users/${username}/calendar?month=${month}`,
      ),
  });
}

export function useRecords(username: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['records', username],
    enabled: !!username && enabled,
    queryFn: () =>
      apiFetch<{ name: string; muscle: string | null; weightKg: number; date: string }[]>(
        `/api/users/${username}/records`,
      ),
  });
}

export function usePrevious(names: string[]) {
  const key = names.slice().sort().join(',');
  return useQuery({
    queryKey: ['previous', key],
    enabled: names.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: () => apiFetch<PreviousSets>(`/api/workouts/previous?names=${encodeURIComponent(names.join(','))}`),
  });
}

export function useExerciseSearch(q: string) {
  return useQuery({
    queryKey: ['exercises', 'search', q],
    staleTime: Infinity,
    queryFn: () => apiFetch<{ items: LibraryExercise[] }>(`/api/exercises${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  });
}

export type MyGroup = { id: string; name: string; imageUrl: string | null; postedToday: boolean };

export function useMyGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: () => apiFetch<{ groups: MyGroup[] }>('/api/groups'),
  });
}

export type NewWorkout = {
  title: string;
  caption: string | null;
  startedAt: string;
  durationMin: number;
  exercises: {
    name: string;
    muscle: string | null;
    sets: { warmup: boolean; weightKg: number | null; reps: number | null }[];
  }[];
};

export async function postWorkout(w: NewWorkout, photoUri: string | null, groupIds: string[]) {
  const { id } = await apiFetch<{ id: string }>('/api/workouts', { method: 'POST', body: JSON.stringify(w) });
  let photoError: string | null = null;
  if (photoUri) {
    try {
      const rendered = await ImageManipulator.manipulate(photoUri).resize({ width: 1280 }).renderAsync();
      const saved = await rendered.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
      const blob = await (await fetch(saved.uri)).blob();
      const qs = groupIds.length ? `?groups=${groupIds.join(',')}` : '';
      await apiFetch(`/api/workouts/${id}/photo${qs}`, {
        method: 'POST',
        headers: { 'Content-Type': 'image/jpeg' },
        body: blob,
      });
    } catch (e) {
      photoError = e instanceof Error ? e.message : 'A foto não foi enviada.';
    }
  }
  return { id, photoError };
}
