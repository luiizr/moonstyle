import type { OptionIcon } from '@/components/option-card';

type Option<V> = { value: V; title: string; description?: string; badge?: string; icon?: OptionIcon };

export const goals: Option<string>[] = [
  { value: 'massa', title: 'Ganhar massa', description: 'Hipertrofia e volume muscular', icon: 'fitness-center' },
  {
    value: 'gordura',
    title: 'Perder gordura',
    description: 'Definição e queima calórica',
    icon: 'local-fire-department',
  },
  {
    value: 'forca',
    title: 'Ficar mais forte',
    description: 'Progressão de carga e potência',
    icon: 'sports-gymnastics',
  },
  {
    value: 'condicionamento',
    title: 'Condicionamento',
    description: 'Mais fôlego e resistência física',
    icon: 'directions-run',
  },
  {
    value: 'saude',
    title: 'Saúde e bem-estar',
    description: 'Constância, energia e longevidade',
    icon: 'favorite-border',
  },
];

export const levels: Option<string>[] = [
  {
    value: 'iniciante',
    title: 'Iniciante',
    description: 'Estou começando ou voltando agora',
    icon: 'signal-cellular-alt-1-bar',
  },
  {
    value: 'intermediario',
    title: 'Intermediário',
    description: 'Treino há alguns meses com frequência',
    icon: 'signal-cellular-alt-2-bar',
  },
  {
    value: 'avancado',
    title: 'Avançado',
    description: 'Treino há anos e conheço bem os exercícios',
    icon: 'signal-cellular-alt',
  },
];

export const locations: Option<string>[] = [
  { value: 'academia', title: 'Academia', icon: 'fitness-center' },
  { value: 'casa', title: 'Em casa', icon: 'home' },
  { value: 'ambos', title: 'Os dois', icon: 'sync-alt' },
  { value: 'ar_livre', title: 'Ao ar livre', icon: 'park' },
];

export const durations: Option<number>[] = [
  { value: 30, title: '30 min', description: 'Rápido e intenso' },
  { value: 45, title: '45 min', description: 'Equilibrado' },
  { value: 60, title: '60 min', description: 'Completo' },
  { value: 90, title: '90 min', description: 'Sem pressa' },
];

export const sheetChoices: Option<string>[] = [
  {
    value: 'fotografar',
    title: 'Fotografar minha ficha',
    badge: 'Novo',
    description: 'A IA lê a foto e monta seus treinos',
    icon: 'photo-camera',
  },
  { value: 'montar', title: 'Montar do zero', description: 'Escolha os exercícios na biblioteca', icon: 'edit-note' },
  { value: 'explorar', title: 'Explorar treinos prontos', description: 'Comece com uma sugestão', icon: 'explore' },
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

export const months = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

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
