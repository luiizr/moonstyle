import { and, desc, eq } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';

import { db } from '../db/index.js';
import { routine } from '../db/schema.js';
import { exerciseImage, findExerciseByName } from '../lib/exercise-media.js';
import { requireAuth } from '../session.js';

export const routinesRouter = Router();
routinesRouter.use(requireAuth);

const input = z.object({
  name: z.string().trim().min(1).max(60),
  exercises: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        muscle: z.string().trim().max(40).nullish(),
        sets: z.number().int().min(1).max(20),
        reps: z.string().trim().max(12).default('10'),
      }),
    )
    .max(40),
});

// Cerca de 2,5 minutos por série (execução + descanso).
const estimate = (exercises: { sets: number }[]) =>
  Math.max(5, Math.round((exercises.reduce((n, e) => n + e.sets, 0) * 2.5) / 5) * 5);

function view(r: typeof routine.$inferSelect) {
  const muscles = [...new Set(r.exercises.map((e) => e.muscle).filter(Boolean))].slice(0, 2) as string[];
  return {
    id: r.id,
    name: r.name,
    exercises: r.exercises.map((e) => {
      const lib = findExerciseByName(e.name);
      return { ...e, slug: lib?.slug ?? null, image: lib ? exerciseImage(lib.slug) : null };
    }),
    muscles,
    estimatedMin: estimate(r.exercises),
    updatedAt: r.updatedAt,
  };
}

routinesRouter.get('/', async (req, res) => {
  const rows = await db
    .select()
    .from(routine)
    .where(eq(routine.userId, req.session!.user.id))
    .orderBy(desc(routine.updatedAt));
  res.json(rows.map(view));
});

routinesRouter.get('/:id', async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const [r] = id.success
    ? await db
        .select()
        .from(routine)
        .where(and(eq(routine.id, id.data), eq(routine.userId, req.session!.user.id)))
    : [];
  if (!r) {
    res.status(404).json({ error: 'Rotina não encontrada.' });
    return;
  }
  res.json(view(r));
});

routinesRouter.post('/', async (req, res) => {
  const parsed = input.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Rotina inválida.', issues: parsed.error.issues });
    return;
  }
  const exercises = parsed.data.exercises.map((e) => ({ ...e, muscle: e.muscle ?? null }));
  const [r] = await db
    .insert(routine)
    .values({ userId: req.session!.user.id, name: parsed.data.name, exercises })
    .returning();
  res.status(201).json(view(r));
});

routinesRouter.put('/:id', async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const parsed = input.safeParse(req.body);
  if (!id.success || !parsed.success) {
    res.status(400).json({ error: 'Rotina inválida.' });
    return;
  }
  const exercises = parsed.data.exercises.map((e) => ({ ...e, muscle: e.muscle ?? null }));
  const [r] = await db
    .update(routine)
    .set({ name: parsed.data.name, exercises })
    .where(and(eq(routine.id, id.data), eq(routine.userId, req.session!.user.id)))
    .returning();
  if (!r) {
    res.status(404).json({ error: 'Rotina não encontrada.' });
    return;
  }
  res.json(view(r));
});

routinesRouter.delete('/:id', async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) {
    res.status(404).json({ error: 'Rotina não encontrada.' });
    return;
  }
  await db.delete(routine).where(and(eq(routine.id, id.data), eq(routine.userId, req.session!.user.id)));
  res.status(204).end();
});
