import type { OptionIcon } from '@/components/option-card';

type Option<V> = { value: V; title: string; description?: string; icon: OptionIcon };

export const goals: Option<string>[] = [
  { value: 'massa', title: 'Ganhar massa muscular', icon: { family: 'mci', name: 'arm-flex' } },
  { value: 'gordura', title: 'Perder gordura', icon: { family: 'mci', name: 'fire' } },
  { value: 'forca', title: 'Ganhar força', icon: { family: 'mci', name: 'dumbbell' } },
  { value: 'condicionamento', title: 'Condicionamento físico', icon: { family: 'feather', name: 'wind' } },
  { value: 'saude', title: 'Saúde e bem-estar', icon: { family: 'feather', name: 'heart' } },
];

export const levels: Option<string>[] = [
  {
    value: 'iniciante',
    title: 'Iniciante',
    description: 'Menos de 6 meses',
    icon: { family: 'feather', name: 'feather' },
  },
  {
    value: 'intermediario',
    title: 'Intermediário',
    description: 'De 6 meses a 2 anos',
    icon: { family: 'feather', name: 'bar-chart' },
  },
  { value: 'avancado', title: 'Avançado', description: 'Mais de 2 anos', icon: { family: 'feather', name: 'award' } },
];

export const locations: Option<string>[] = [
  { value: 'academia', title: 'Academia', icon: { family: 'feather', name: 'home' } },
  { value: 'casa', title: 'Em casa', icon: { family: 'feather', name: 'box' } },
  { value: 'ambos', title: 'Academia e casa', icon: { family: 'feather', name: 'repeat' } },
  { value: 'ar_livre', title: 'Ao ar livre', icon: { family: 'feather', name: 'sun' } },
];

export const durations: Option<number>[] = [
  { value: 30, title: 'Até 30 minutos', icon: { family: 'feather', name: 'clock' } },
  { value: 45, title: 'Cerca de 45 minutos', icon: { family: 'feather', name: 'clock' } },
  { value: 60, title: 'Cerca de 1 hora', icon: { family: 'feather', name: 'clock' } },
  { value: 90, title: '1 hora e meia ou mais', icon: { family: 'feather', name: 'clock' } },
];

export const sheetChoices: Option<string>[] = [
  {
    value: 'fotografar',
    title: 'Sim, quero fotografar',
    description: 'Importamos os exercícios da foto',
    icon: { family: 'feather', name: 'camera' },
  },
  {
    value: 'montar',
    title: 'Quero montar meu treino',
    description: 'Escolha exercícios da biblioteca',
    icon: { family: 'feather', name: 'edit-3' },
  },
  {
    value: 'explorar',
    title: 'Ainda não',
    description: 'Quero explorar os exercícios',
    icon: { family: 'feather', name: 'compass' },
  },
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
