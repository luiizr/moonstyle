// Cores do design aprovado no Stitch (v3). Os nomes seguem o papel de cada cor.
export const colors = {
  light: {
    bg: '#EFE9DD', // fundo bege das páginas
    surface: '#FFFFFF', // cards
    surfaceAlt: '#EFEEEA', // trilhos, abas segmentadas, barras
    surfaceLow: '#F5F4F0',
    ink: '#1B1C1A',
    muted: '#45464D', // texto secundário
    subtle: '#76767E', // texto terciário e contornos
    line: '#E9E8E4', // borda dos cards
    hairline: '#C6C6CE',
    onInk: '#FFFFFF',
    gold: '#F0C038',
    goldStrong: '#FCCB43', // pílula da aba ativa
    goldSoft: '#FFDF94',
    goldText: '#765B00',
    onGoldSoft: '#705600',
    heart: '#C37C00',
    ok: '#2F7A4B',
    okSoft: '#E3F1E7',
    danger: '#B3261E',
    shadow: 'rgba(27,28,26,0.05)',
  },
  dark: {
    bg: '#121110',
    surface: '#1C1A17',
    surfaceAlt: '#2E2B26',
    surfaceLow: '#24221E',
    ink: '#EEEBE3',
    muted: '#9A968C',
    subtle: '#7A766E',
    line: '#2E2B26',
    hairline: '#4A463F',
    onInk: '#121110',
    gold: '#F0C038',
    goldStrong: '#F0C038',
    goldSoft: 'rgba(240,192,56,0.15)',
    goldText: '#F0C038',
    onGoldSoft: '#F0C038',
    heart: '#F0C038',
    ok: '#6FBF8B',
    okSoft: 'rgba(111,191,139,0.15)',
    danger: '#F2B8B5',
    shadow: 'rgba(0,0,0,0.25)',
  },
};

// Etiquetas de músculo em tons pastel quentes (fundo, texto) para claro e escuro.
const TAGS = {
  light: [
    ['#FFDDB8', '#653E00'],
    ['#FFDF94', '#594400'],
    ['#F3DCCB', '#6A3B22'],
    ['#E6E2C8', '#4A4520'],
    ['#EBDDD3', '#5A4034'],
  ],
  dark: [
    ['#3A2A16', '#FFDDB8'],
    ['#3A3011', '#FFDF94'],
    ['#3A2A20', '#F3DCCB'],
    ['#33311E', '#E6E2C8'],
    ['#33291F', '#EBDDD3'],
  ],
} as const;

const MUSCLE_GROUP: Record<string, number> = {
  peito: 0,
  quadriceps: 0,
  gluteos: 0,
  triceps: 1,
  ombros: 1,
  panturrilha: 1,
  costas: 2,
  posterior: 2,
  adutores: 2,
  biceps: 3,
  abdomen: 3,
  obliquos: 3,
  antebraco: 4,
  trapezio: 4,
  lombar: 4,
};

export function muscleTag(name: string, dark: boolean) {
  const key = name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(' ')[0];
  const [bg, fg] = TAGS[dark ? 'dark' : 'light'][MUSCLE_GROUP[key] ?? 4];
  return { bg, fg };
}
