import { fromNodeHeaders } from 'better-auth/node';
import { and, desc, eq, sql } from 'drizzle-orm';
import { Router } from 'express';

import { auth } from '../auth.js';
import { EQUIPMENT, EXERCISES, type Exercise, findMuscle, MUSCLES } from '../data/exercises.js';
import { exerciseImage, media } from '../lib/exercise-media.js';
import { db } from '../db/index.js';
import { workout, workoutExercise, workoutSet } from '../db/schema.js';

export const exercisesRouter = Router();

// Tira acentos e caixa para a busca ("triceps" acha "Tríceps").
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

function summary(x: Exercise) {
  return {
    slug: x.slug,
    name: x.name,
    primary: x.primary,
    primaryName: findMuscle(x.primary)?.name ?? null,
    secondary: x.secondary,
    equipment: x.equipment,
    equipmentName: EQUIPMENT[x.equipment],
    image: exerciseImage(x.slug),
  };
}

exercisesRouter.get('/muscles', (_req, res) => {
  res.json(
    MUSCLES.map((m) => ({
      ...m,
      image: media(`muscles/${m.slug}.webp`),
      // Conta também quem trabalha o músculo como secundário, igual à lista do músculo.
      count: EXERCISES.filter((x) => x.primary === m.slug || x.secondary.includes(m.slug as never)).length,
    })),
  );
});

exercisesRouter.get('/', (req, res) => {
  const muscle = typeof req.query.muscle === 'string' ? req.query.muscle : null;
  const equipment = typeof req.query.equipment === 'string' ? req.query.equipment : null;
  const q = typeof req.query.q === 'string' ? normalize(req.query.q) : '';
  const items = EXERCISES.filter(
    (x) =>
      (!muscle || x.primary === muscle || x.secondary.includes(muscle as never)) &&
      (!equipment || x.equipment === equipment) &&
      (!q || [x.name, ...(x.aliases ?? [])].some((n) => normalize(n).includes(q))),
  )
    // Quem trabalha o músculo como principal aparece primeiro.
    .sort(
      (a, b) => Number(b.primary === muscle) - Number(a.primary === muscle) || a.name.localeCompare(b.name, 'pt-BR'),
    );
  res.json({ items: items.map(summary), equipment: EQUIPMENT });
});

exercisesRouter.get('/:slug', async (req, res) => {
  const x = EXERCISES.find((e) => e.slug === req.params.slug);
  if (!x) {
    res.status(404).json({ error: 'Exercício não encontrado.' });
    return;
  }

  // Histórico pessoal só para quem está logado.
  let history = null;
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (session) {
    const rows = await db
      .select({
        workoutId: workout.id,
        startedAt: workout.startedAt,
        best: sql<number>`max(${workoutSet.weightKg})`,
        reps: sql<number>`max(${workoutSet.reps})`,
      })
      .from(workoutExercise)
      .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
      .innerJoin(workoutSet, and(eq(workoutSet.exerciseId, workoutExercise.id), eq(workoutSet.warmup, false)))
      .where(and(eq(workout.userId, session.user.id), sql`lower(${workoutExercise.name}) = lower(${x.name})`))
      .groupBy(workout.id, workout.startedAt)
      .orderBy(desc(workout.startedAt))
      .limit(10);
    history = {
      record: rows.reduce((m, r) => Math.max(m, Number(r.best) || 0), 0) || null,
      sessions: rows.map((r) => ({
        workoutId: r.workoutId,
        date: r.startedAt,
        bestKg: Number(r.best),
        reps: Number(r.reps),
      })),
    };
  }

  res.json({
    ...summary(x),
    primaryName: findMuscle(x.primary)?.name,
    secondaryNames: x.secondary.map((s) => findMuscle(s)?.name),
    images: [
      media(`exercises/${x.slug}.webp`),
      media(`exercises/${x.slug}-1.webp`),
      media(`exercises/${x.slug}-2.webp`),
    ].filter(Boolean),
    muscleImage: media(`muscles/${x.primary}.webp`),
    steps: x.steps,
    focus: x.focus,
    history,
  });
});
