import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type LiveSet = { key: string; warmup: boolean; weight: string; reps: string; done: boolean };
export type LiveExercise = {
  key: string;
  name: string;
  muscle: string | null;
  image: string | null;
  note: string;
  collapsed: boolean;
  // Plano da rotina (ex.: "3 séries · 10 reps"), só para mostrar.
  plan: string | null;
  sets: LiveSet[];
};
export type Session = {
  title: string;
  routineId: string | null;
  startedAt: string;
  exercises: LiveExercise[];
};

// Exercício escolhido na biblioteca (ou digitado).
export type PickedExercise = { name: string; muscle: string | null; image: string | null };
export type DraftExercise = PickedExercise & { sets: number; reps: string };
export type RoutineDraft = { id: string | null; name: string; exercises: DraftExercise[] };

const uid = () => Math.random().toString(36).slice(2, 10);
const blankSet = (warmup = false): LiveSet => ({ key: uid(), warmup, weight: '', reps: '', done: false });

type State = {
  session: Session | null;
  restSeconds: number;
  restEndsAt: number | null;
  draft: RoutineDraft | null;

  start: (title: string, routineId?: string | null, exercises?: DraftExercise[]) => void;
  discard: () => void;
  addExercises: (items: PickedExercise[]) => void;
  removeExercise: (key: string) => void;
  toggleCollapsed: (key: string) => void;
  setNote: (key: string, note: string) => void;
  addSet: (key: string, warmup?: boolean) => void;
  removeSet: (exKey: string, setKey: string) => void;
  updateSet: (exKey: string, setKey: string, patch: Partial<LiveSet>) => void;
  toggleDone: (exKey: string, setKey: string) => void;
  setTitle: (title: string) => void;
  startRest: () => void;
  adjustRest: (delta: number) => void;
  stopRest: () => void;

  setDraft: (draft: RoutineDraft | null) => void;
  addToDraft: (items: PickedExercise[]) => void;
};

export const useWorkoutStore = create<State>()(
  persist(
    (set, get) => {
      const mapEx = (key: string, fn: (e: LiveExercise) => LiveExercise) =>
        set((s) =>
          s.session
            ? { session: { ...s.session, exercises: s.session.exercises.map((e) => (e.key === key ? fn(e) : e)) } }
            : s,
        );
      return {
        session: null,
        restSeconds: 90,
        restEndsAt: null,
        draft: null,

        start: (title, routineId = null, exercises = []) =>
          set({
            restEndsAt: null,
            session: {
              title,
              routineId,
              startedAt: new Date().toISOString(),
              exercises: exercises.map((e, i) => ({
                key: uid(),
                name: e.name,
                muscle: e.muscle,
                image: e.image,
                note: '',
                collapsed: i > 0,
                plan: `${e.sets} ${e.sets === 1 ? 'série' : 'séries'} · ${e.reps} reps`,
                sets: Array.from({ length: e.sets }, () => blankSet()),
              })),
            },
          }),
        discard: () => set({ session: null, restEndsAt: null }),
        addExercises: (items) =>
          set((s) =>
            s.session
              ? {
                  session: {
                    ...s.session,
                    exercises: [
                      ...s.session.exercises.map((e) => ({ ...e, collapsed: true })),
                      ...items.map((it) => ({
                        ...it,
                        key: uid(),
                        note: '',
                        collapsed: false,
                        plan: null,
                        sets: [blankSet(), blankSet(), blankSet()],
                      })),
                    ],
                  },
                }
              : s,
          ),
        removeExercise: (key) =>
          set((s) =>
            s.session ? { session: { ...s.session, exercises: s.session.exercises.filter((e) => e.key !== key) } } : s,
          ),
        toggleCollapsed: (key) => mapEx(key, (e) => ({ ...e, collapsed: !e.collapsed })),
        setNote: (key, note) => mapEx(key, (e) => ({ ...e, note })),
        addSet: (key, warmup = false) =>
          mapEx(key, (e) => {
            const last = e.sets[e.sets.length - 1];
            const next = blankSet(warmup);
            // Repete a carga e as repetições da última série para agilizar.
            if (last && !warmup) Object.assign(next, { weight: last.weight, reps: last.reps });
            return { ...e, sets: warmup ? [next, ...e.sets] : [...e.sets, next] };
          }),
        removeSet: (exKey, setKey) => mapEx(exKey, (e) => ({ ...e, sets: e.sets.filter((x) => x.key !== setKey) })),
        updateSet: (exKey, setKey, patch) =>
          mapEx(exKey, (e) => ({ ...e, sets: e.sets.map((x) => (x.key === setKey ? { ...x, ...patch } : x)) })),
        toggleDone: (exKey, setKey) => {
          const ex = get().session?.exercises.find((e) => e.key === exKey);
          const target = ex?.sets.find((x) => x.key === setKey);
          if (!target) return;
          get().updateSet(exKey, setKey, { done: !target.done });
          if (!target.done && !target.warmup) get().startRest();
        },
        setTitle: (title) => set((s) => (s.session ? { session: { ...s.session, title } } : s)),
        startRest: () => set((s) => ({ restEndsAt: Date.now() + s.restSeconds * 1000 })),
        adjustRest: (delta) =>
          set((s) => ({
            restSeconds: Math.min(600, Math.max(15, s.restSeconds + delta)),
            restEndsAt: s.restEndsAt ? Math.max(Date.now(), s.restEndsAt + delta * 1000) : null,
          })),
        stopRest: () => set({ restEndsAt: null }),

        setDraft: (draft) => set({ draft }),
        addToDraft: (items) =>
          set((s) =>
            s.draft
              ? {
                  draft: {
                    ...s.draft,
                    exercises: [...s.draft.exercises, ...items.map((it) => ({ ...it, sets: 3, reps: '10' }))],
                  },
                }
              : s,
          ),
      };
    },
    {
      name: 'stride-workout',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ session: s.session, restSeconds: s.restSeconds, restEndsAt: s.restEndsAt }),
    },
  ),
);

// Números do treino: só séries marcadas como feitas contam.
export function sessionTotals(session: Session) {
  let volume = 0;
  let sets = 0;
  for (const e of session.exercises)
    for (const s of e.sets)
      if (s.done && !s.warmup) {
        sets++;
        volume += (parseNum(s.weight) ?? 0) * (parseNum(s.reps) ?? 0);
      }
  return { volume: Math.round(volume), sets };
}

export function parseNum(v: string) {
  const n = Number(v.replace(',', '.'));
  return v.trim() === '' || Number.isNaN(n) ? null : n;
}
