// Sequência pessoal: cada dia com treino concluído conta 1.
// Dias de folga escolhidos pela pessoa não quebram a sequência (e não contam).
// O dia de hoje ainda não terminou, então não quebra.

export const TIME_ZONE = 'America/Sao_Paulo';

export function dayKey(date: Date) {
  return date.toLocaleDateString('en-CA', { timeZone: TIME_ZONE }); // AAAA-MM-DD
}

function weekday(key: string) {
  return new Date(`${key}T12:00:00Z`).getUTCDay(); // 0 = domingo
}

function addDays(key: string, n: number) {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export type WeekDay = {
  date: string;
  weekday: number;
  state: 'done' | 'rest' | 'missed' | 'today' | 'future';
  // Quanto da lua está cheia depois desse dia (0 a 1), só nos dias com treino.
  fraction: number;
};

export function computeStreak(workoutDays: Set<string>, restDays: number[], today: string) {
  let streak = 0;
  let day = today;
  for (let i = 0; i < 1000; i++) {
    if (workoutDays.has(day)) streak++;
    else if (!restDays.includes(weekday(day)) && day !== today) break;
    day = addDays(day, -1);
  }

  // Semana de segunda a domingo, como no calendário brasileiro de academia.
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  const weeklyGoal = Math.max(1, 7 - restDays.length);
  let done = 0;
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    const wd = weekday(date);
    if (workoutDays.has(date)) {
      done++;
      return { date, weekday: wd, state: 'done', fraction: Math.min(1, done / weeklyGoal) };
    }
    const state = restDays.includes(wd) ? 'rest' : date > today ? 'future' : date === today ? 'today' : 'missed';
    return { date, weekday: wd, state, fraction: 0 };
  });

  return { streak, weeklyGoal, doneThisWeek: done, week, today };
}
