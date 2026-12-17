import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { apiFetch } from '@/lib/api-client';

// Reduz a foto para 512 px e envia para a API, que guarda no Vercel Blob.
export async function uploadAvatar(uri: string) {
  const rendered = await ImageManipulator.manipulate(uri).resize({ width: 512 }).renderAsync();
  const saved = await rendered.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  const blob = await (await fetch(saved.uri)).blob();
  return apiFetch<{ image: string }>('/api/me/avatar', {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg' },
    body: blob,
  });
}
