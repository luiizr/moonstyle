import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { apiFetch } from '@/lib/api-client';

export type Author = { id: string; name: string; image: string | null; username: string | null };

export type MyGroupItem = {
  id: string;
  name: string;
  imageUrl: string | null;
  visibility: 'invite' | 'public';
  maxRestDays: number;
  members: number;
  myRestDays: number[];
  myStreak: number;
  rank: number;
  postedToday: boolean;
  restToday: boolean;
};

export type PublicGroup = { id: string; name: string; imageUrl: string | null; maxRestDays: number; members: number };

export type GroupDetail = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  visibility: 'invite' | 'public';
  maxRestDays: number;
  isOwner: boolean;
  isMember: boolean;
  inviteCode: string | null;
  myRestDays: number[];
  ranking: { user: Author; role: string; streak: number; restToday: boolean; postedAt: string | null }[];
};

export type InvitePreview = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  maxRestDays: number;
  members: number;
  ownerName: string;
};

export type ChatMessage = { id: string; body: string; createdAt: string; user: Author };
export type ChatEvent = { id: string; createdAt: string; photoUrl: string; user: Author };

export function useGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: () => apiFetch<{ groups: MyGroupItem[]; discover: PublicGroup[] }>('/api/groups'),
  });
}

export function useGroup(id: string | undefined) {
  return useQuery({
    queryKey: ['group', id],
    enabled: !!id,
    queryFn: () => apiFetch<GroupDetail>(`/api/groups/${id}`),
  });
}

export function useInvite(code: string) {
  return useQuery({
    queryKey: ['invite', code],
    enabled: code.length >= 6,
    retry: false,
    queryFn: () => apiFetch<InvitePreview>(`/api/groups/invite/${encodeURIComponent(code)}`),
  });
}

function useInvalidateGroups() {
  const qc = useQueryClient();
  return (id?: string) => {
    qc.invalidateQueries({ queryKey: ['groups'] });
    if (id) {
      qc.invalidateQueries({ queryKey: ['group', id] });
      qc.invalidateQueries({ queryKey: ['group-calendar', id] });
      qc.invalidateQueries({ queryKey: ['group-checkins', id] });
    }
  };
}

export async function uploadJpeg(path: string, uri: string, width = 1280) {
  const rendered = await ImageManipulator.manipulate(uri).resize({ width }).renderAsync();
  const saved = await rendered.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  const blob = await (await fetch(saved.uri)).blob();
  return apiFetch(path, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
}

export type NewGroup = {
  name: string;
  description: string | null;
  visibility: 'invite' | 'public';
  maxRestDays: number;
  restDays: number[];
};

export function useCreateGroup() {
  const invalidate = useInvalidateGroups();
  return useMutation({
    mutationFn: async ({ group, photo }: { group: NewGroup; photo: string | null }) => {
      const g = await apiFetch<{ id: string }>('/api/groups', { method: 'POST', body: JSON.stringify(group) });
      let photoError: string | null = null;
      if (photo) {
        try {
          await uploadJpeg(`/api/groups/${g.id}/image`, photo, 600);
        } catch (e) {
          photoError = e instanceof Error ? e.message : 'A foto não foi enviada.';
        }
      }
      return { id: g.id, photoError };
    },
    onSuccess: () => invalidate(),
  });
}

export function useJoinGroup() {
  const invalidate = useInvalidateGroups();
  return useMutation({
    mutationFn: ({ id, restDays, code }: { id: string; restDays: number[]; code?: string }) =>
      apiFetch(`/api/groups/${id}/join`, { method: 'POST', body: JSON.stringify({ restDays, code }) }),
    onSuccess: (_d, v) => invalidate(v.id),
  });
}

export function useGroupRestDays(id: string) {
  const invalidate = useInvalidateGroups();
  return useMutation({
    mutationFn: (restDays: number[]) =>
      apiFetch(`/api/groups/${id}/rest-days`, { method: 'PUT', body: JSON.stringify({ restDays }) }),
    onSuccess: () => invalidate(id),
  });
}

export function useUpdateGroup(id: string) {
  const invalidate = useInvalidateGroups();
  return useMutation({
    mutationFn: (patch: Partial<Omit<NewGroup, 'restDays'>>) =>
      apiFetch(`/api/groups/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    onSuccess: () => invalidate(id),
  });
}

export function useLeaveGroup(id: string) {
  const invalidate = useInvalidateGroups();
  return useMutation({
    mutationFn: () => apiFetch(`/api/groups/${id}/leave`, { method: 'POST' }),
    onSuccess: () => invalidate(id),
  });
}

export function usePostCheckin(id: string) {
  const invalidate = useInvalidateGroups();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (uri: string) => uploadJpeg(`/api/groups/${id}/checkins`, uri),
    onSuccess: () => {
      invalidate(id);
      qc.invalidateQueries({ queryKey: ['group-chat', id] });
    },
  });
}

export function useGroupCalendar(id: string, month: string) {
  return useQuery({
    queryKey: ['group-calendar', id, month],
    queryFn: () =>
      apiFetch<{ month: string; members: number; days: { day: string; count: number; cover: string }[] }>(
        `/api/groups/${id}/calendar?month=${month}`,
      ),
  });
}

export function useGroupCheckins(id: string, day: string) {
  return useQuery({
    queryKey: ['group-checkins', id, day],
    queryFn: () =>
      apiFetch<{
        day: string;
        items: { id: string; photoUrl: string; createdAt: string; workoutId: string | null; user: Author }[];
      }>(`/api/groups/${id}/checkins?day=${day}`),
  });
}

// Chat: busca a cada 5 segundos enquanto a tela está aberta.
export function useGroupChat(id: string) {
  return useQuery({
    queryKey: ['group-chat', id],
    refetchInterval: 5000,
    queryFn: () => apiFetch<{ messages: ChatMessage[]; events: ChatEvent[] }>(`/api/groups/${id}/messages`),
  });
}

export function useSendMessage(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) =>
      apiFetch(`/api/groups/${id}/messages`, { method: 'POST', body: JSON.stringify({ body }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['group-chat', id] }),
  });
}

