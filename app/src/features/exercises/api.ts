import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api-client';

export type Muscle = { slug: string; name: string; image: string | null; count: number };

export type ExerciseItem = {
  slug: string;
  name: string;
  primary: string;
  primaryName: string | null;
  equipment: string;
  equipmentName: string;
  image: string | null;
};

export type ExerciseDetail = ExerciseItem & {
  secondaryNames: string[];
  images: string[];
  muscleImage: string | null;
  steps: string[];
  focus: string;
  history: {
    record: number | null;
    sessions: { workoutId: string; date: string; bestKg: number; reps: number }[];
  } | null;
};

export function useMuscles() {
  return useQuery({
    queryKey: ['exercises', 'muscles'],
    staleTime: Infinity,
    queryFn: () => apiFetch<Muscle[]>('/api/exercises/muscles'),
  });
}

export function useExercises(filters: { muscle?: string; equipment?: string; q?: string }) {
  const params = new URLSearchParams();
  if (filters.muscle) params.set('muscle', filters.muscle);
  if (filters.equipment) params.set('equipment', filters.equipment);
  if (filters.q) params.set('q', filters.q);
  const qs = params.toString();
  return useQuery({
    queryKey: ['exercises', 'list', qs],
    staleTime: Infinity,
    queryFn: () =>
      apiFetch<{ items: ExerciseItem[]; equipment: Record<string, string> }>(`/api/exercises${qs ? `?${qs}` : ''}`),
  });
}

export function useExercise(slug: string | undefined) {
  return useQuery({
    queryKey: ['exercise', slug],
    enabled: !!slug,
    queryFn: () => apiFetch<ExerciseDetail>(`/api/exercises/${slug}`),
  });
}
