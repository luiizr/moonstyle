import type Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';

type Icon = ComponentProps<typeof Feather>['name'];
type Option<V> = { value: V; title: string; description?: string; icon: Icon };

export const goals: Option<string>[] = [
  { value: 'massa', title: 'Ganhar massa muscular', icon: 'trending-up' },
  { value: 'gordura', title: 'Perder gordura', icon: 'zap' },
  { value: 'forca', title: 'Ganhar força', icon: 'anchor' },
  { value: 'condicionamento', title: 'Condicionamento físico', icon: 'wind' },
  { value: 'saude', title: 'Saúde e bem-estar', icon: 'heart' },
];

export const levels: Option<string>[] = [
  { value: 'iniciante', title: 'Iniciante', description: 'Menos de 6 meses', icon: 'feather' },
  { value: 'intermediario', title: 'Intermediário', description: 'De 6 meses a 2 anos', icon: 'bar-chart' },
  { value: 'avancado', title: 'Avançado', description: 'Mais de 2 anos', icon: 'award' },
];

export const locations: Option<string>[] = [
  { value: 'academia', title: 'Academia', icon: 'home' },
  { value: 'casa', title: 'Em casa', icon: 'box' },
  { value: 'ambos', title: 'Academia e casa', icon: 'repeat' },
  { value: 'ar_livre', title: 'Ao ar livre', icon: 'sun' },
];

export const durations: Option<number>[] = [
  { value: 30, title: 'Até 30 minutos', icon: 'clock' },
  { value: 45, title: 'Cerca de 45 minutos', icon: 'clock' },
  { value: 60, title: 'Cerca de 1 hora', icon: 'clock' },
  { value: 90, title: '1 hora e meia ou mais', icon: 'clock' },
];

export const sheetChoices: Option<string>[] = [
  { value: 'fotografar', title: 'Sim, quero fotografar', description: 'Importamos os exercícios da foto', icon: 'camera' },
  { value: 'montar', title: 'Quero montar meu treino', description: 'Escolha exercícios da biblioteca', icon: 'edit-3' },
  { value: 'explorar', title: 'Ainda não', description: 'Quero explorar os exercícios', icon: 'compass' },
];

export const weekDays = [
  { short: 'D', name: 'domingo' },
  { short: 'S', name: 'segunda' },
  { short: 'T', name: 'terça' },
  { short: 'Q', name: 'quarta' },
  { short: 'Q', name: 'quinta' },
  { short: 'S', name: 'sexta' },
  { short: 'S', name: 'sábado' },
];

export const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function joinPt(items: string[]) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

// Sugestão de @usuário a partir do nome: "Rafa Souza" -> "rafasouza".
export function suggestUsername(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 20);
}
