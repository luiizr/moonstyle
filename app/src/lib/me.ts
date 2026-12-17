import { useQuery } from '@tanstack/react-query';

import { apiFetch } from './api-client';

export type Profile = {
  userId: string;
  username: string;
  goal: string | null;
  level: string | null;
  restDays: number[];
  location: string | null;
  sessionMinutes: number | null;
  sheetChoice: string | null;
  sex: 'mulher' | 'homem';
  birthDate: string;
  heightCm: number;
  weightKg: number;
};

export type Me = {
  user: { id: string; name: string; email: string; image: string | null };
  profile: Profile | null;
};

export const meQueryKey = ['me'] as const;

export function useMe(enabled = true) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: () => apiFetch<Me>('/api/me'),
    enabled,
  });
}
