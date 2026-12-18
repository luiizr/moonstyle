import { MEDIA } from '../data/media.js';
import { EXERCISES, type Exercise } from '../data/exercises.js';
import { publicBase } from './public-url.js';

// Link público de um arquivo em public/media, ou null se ele não existir.
export const media = (file: string) => (MEDIA.has(file) ? `${publicBase()}/media/${file}` : null);

// Foto principal do exercício (a nova, única por exercício, ou as antigas -1/-2).
export function exerciseImage(slug: string) {
  return media(`exercises/${slug}.webp`) ?? media(`exercises/${slug}-1.webp`) ?? media(`exercises/${slug}-2.webp`);
}

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const byName = new Map<string, Exercise>();
for (const x of EXERCISES) for (const n of [x.name, x.en, ...(x.aliases ?? [])]) byName.set(norm(n), x);

// Acha o exercício da biblioteca pelo nome digitado no treino (sem acento e sem diferença de maiúsculas).
export function findExerciseByName(name: string) {
  return byName.get(norm(name)) ?? null;
}
