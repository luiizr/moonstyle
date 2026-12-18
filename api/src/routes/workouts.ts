import { and, desc, eq, gte, inArray, lt, sql } from 'drizzle-orm';
import { exerciseImage, findExerciseByName } from '../lib/exercise-media.js';
import express, { Router } from 'express';
import { z } from 'zod';

import { db } from '../db/index.js';
import {
  follow,
  groupMember,
  profile,
  user,
  workout,
  workoutComment,
  workoutExercise,
  workoutLike,
  workoutSave,
  workoutSet,
} from '../db/schema.js';
import { saveImage, StorageNotConfigured } from '../lib/images.js';
import { computeStreak, dayKey } from '../lib/streak.js';
import { requireAuth } from '../session.js';
import { upsertCheckin } from './groups.js';

export const workoutsRouter = Router();
workoutsRouter.use(requireAuth);

const PAGE = 20;

const likesCount = sql<number>`(select count(*)::int from ${workoutLike} where ${workoutLike.workoutId} = ${workout.id})`;
const commentsCount = sql<number>`(select count(*)::int from ${workoutComment} where ${workoutComment.workoutId} = ${workout.id})`;

function author() {
  return {
    id: user.id,
    name: user.name,
    image: user.image,
    username: profile.username,
  };
}

// Feed. "seguindo" = você e quem você segue; "descobrir" = todo mundo.
workoutsRouter.get('/feed', async (req, res) => {
  const me = req.session!.user.id;
  const cursor = typeof req.query.cursor === 'string' ? new Date(req.query.cursor) : null;
  const following = req.query.tab !== 'descobrir';
  const likedByMe = sql<boolean>`exists(select 1 from ${workoutLike} where ${workoutLike.workoutId} = ${workout.id} and ${workoutLike.userId} = ${me})`;
  const savedByMe = sql<boolean>`exists(select 1 from ${workoutSave} where ${workoutSave.workoutId} = ${workout.id} and ${workoutSave.userId} = ${me})`;
  const scope = following
    ? sql`(${workout.userId} = ${me} or ${workout.userId} in (select ${follow.followingId} from ${follow} where ${follow.followerId} = ${me}))`
    : undefined;

  const rows = await db
    .select({
      id: workout.id,
      title: workout.title,
      caption: workout.caption,
      photoUrl: workout.photoUrl,
      startedAt: workout.startedAt,
      createdAt: workout.createdAt,
      durationMin: workout.durationMin,
      volumeKg: workout.volumeKg,
      prsCount: workout.prsCount,
      likes: likesCount,
      comments: commentsCount,
      likedByMe,
      savedByMe,
      author: author(),
    })
    .from(workout)
    .innerJoin(user, eq(user.id, workout.userId))
    .leftJoin(profile, eq(profile.userId, workout.userId))
    .where(and(cursor && !Number.isNaN(cursor.getTime()) ? lt(workout.createdAt, cursor) : undefined, scope))
    .orderBy(desc(workout.createdAt))
    .limit(PAGE);

  const ids = rows.map((r) => r.id);
  const exercises = ids.length
    ? await db
        .select({
          workoutId: workoutExercise.workoutId,
          name: workoutExercise.name,
          muscle: workoutExercise.muscle,
        })
        .from(workoutExercise)
        .where(inArray(workoutExercise.workoutId, ids))
        .orderBy(workoutExercise.position)
    : [];

  const items = rows.map((r) => {
    const own = exercises.filter((e) => e.workoutId === r.id);
    const muscles = [...new Set(own.map((e) => e.muscle).filter(Boolean))].slice(0, 2) as string[];
    return { ...r, muscles, exerciseNames: own.map((e) => e.name) };
  });
  const last = rows[rows.length - 1];
  res.json({
    items,
    nextCursor: rows.length === PAGE && last ? last.createdAt.toISOString() : null,
  });
});

workoutsRouter.get('/streak', async (req, res) => {
  const me = req.session!.user.id;
  const [p] = await db.select({ restDays: profile.restDays }).from(profile).where(eq(profile.userId, me));
  const since = new Date(Date.now() - 400 * 24 * 60 * 60 * 1000);
  const rows = await db
    .select({ startedAt: workout.startedAt })
    .from(workout)
    .where(and(eq(workout.userId, me), gte(workout.startedAt, since)));
  const days = new Set(rows.map((r) => dayKey(r.startedAt)));
  res.json(computeStreak(days, p?.restDays ?? [], dayKey(new Date())));
});

// Séries da última vez que você fez cada exercício (?names=Supino reto,Remada).
workoutsRouter.get('/workouts/previous', async (req, res) => {
  const me = req.session!.user.id;
  const names = String(req.query.names ?? '')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 40);
  const result: Record<string, { warmup: boolean; weightKg: number | null; reps: number | null }[]> = {};
  for (const name of names) {
    const [last] = await db
      .select({ id: workoutExercise.id })
      .from(workoutExercise)
      .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
      .where(and(eq(workout.userId, me), eq(workoutExercise.name, name)))
      .orderBy(desc(workout.startedAt))
      .limit(1);
    if (!last) continue;
    result[name] = await db
      .select({ warmup: workoutSet.warmup, weightKg: workoutSet.weightKg, reps: workoutSet.reps })
      .from(workoutSet)
      .where(eq(workoutSet.exerciseId, last.id))
      .orderBy(workoutSet.position);
  }
  res.json(result);
});

workoutsRouter.get('/workouts/:id', async (req, res) => {
  const me = req.session!.user.id;
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) {
    res.status(404).json({ error: 'Treino não encontrado.' });
    return;
  }
  const [w] = await db
    .select({
      id: workout.id,
      title: workout.title,
      caption: workout.caption,
      photoUrl: workout.photoUrl,
      location: workout.location,
      startedAt: workout.startedAt,
      durationMin: workout.durationMin,
      volumeKg: workout.volumeKg,
      setsCount: workout.setsCount,
      prsCount: workout.prsCount,
      likes: likesCount,
      likedByMe: sql<boolean>`exists(select 1 from ${workoutLike} where ${workoutLike.workoutId} = ${workout.id} and ${workoutLike.userId} = ${me})`,
      author: author(),
    })
    .from(workout)
    .innerJoin(user, eq(user.id, workout.userId))
    .leftJoin(profile, eq(profile.userId, workout.userId))
    .where(eq(workout.id, id.data));
  if (!w) {
    res.status(404).json({ error: 'Treino não encontrado.' });
    return;
  }

  const exercises = await db
    .select()
    .from(workoutExercise)
    .where(eq(workoutExercise.workoutId, w.id))
    .orderBy(workoutExercise.position);
  const sets = exercises.length
    ? await db
        .select()
        .from(workoutSet)
        .where(
          inArray(
            workoutSet.exerciseId,
            exercises.map((e) => e.id),
          ),
        )
        .orderBy(workoutSet.position)
    : [];

  // Músculos trabalhados: proporção de séries válidas (sem aquecimento) por músculo.
  const perMuscle = new Map<string, number>();
  for (const e of exercises) {
    const n = sets.filter((s) => s.exerciseId === e.id && !s.warmup).length;
    if (e.muscle && n) perMuscle.set(e.muscle, (perMuscle.get(e.muscle) ?? 0) + n);
  }
  const total = [...perMuscle.values()].reduce((a, b) => a + b, 0);
  const muscles = [...perMuscle.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => ({ name, percent: Math.round((n / total) * 100) }));

  const comments = await db
    .select({
      id: workoutComment.id,
      body: workoutComment.body,
      createdAt: workoutComment.createdAt,
      author: author(),
    })
    .from(workoutComment)
    .innerJoin(user, eq(user.id, workoutComment.userId))
    .leftJoin(profile, eq(profile.userId, workoutComment.userId))
    .where(eq(workoutComment.workoutId, w.id))
    .orderBy(workoutComment.createdAt);

  res.json({
    ...w,
    muscles,
    exercises: exercises.map((e) => {
      const lib = findExerciseByName(e.name);
      return {
        id: e.id,
        name: e.name,
        muscle: e.muscle,
        slug: lib?.slug ?? null,
        image: lib ? exerciseImage(lib.slug) : null,
        sets: sets
          .filter((s) => s.exerciseId === e.id)
          .map((s) => ({
            id: s.id,
            warmup: s.warmup,
            weightKg: s.weightKg,
            reps: s.reps,
            isPr: s.isPr,
          })),
      };
    }),
    comments,
  });
});

workoutsRouter.post('/workouts/:id/like', async (req, res) => {
  const me = req.session!.user.id;
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) {
    res.status(404).json({ error: 'Treino não encontrado.' });
    return;
  }
  const removed = await db
    .delete(workoutLike)
    .where(and(eq(workoutLike.workoutId, id.data), eq(workoutLike.userId, me)))
    .returning();
  if (!removed.length) await db.insert(workoutLike).values({ workoutId: id.data, userId: me }).onConflictDoNothing();
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(workoutLike)
    .where(eq(workoutLike.workoutId, id.data));
  res.json({ liked: !removed.length, likes: n });
});

workoutsRouter.post('/workouts/:id/comments', async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const body = z.object({ body: z.string().trim().min(1).max(500) }).safeParse(req.body);
  if (!id.success || !body.success) {
    res.status(400).json({ error: 'Comentário inválido.' });
    return;
  }
  const [c] = await db
    .insert(workoutComment)
    .values({
      workoutId: id.data,
      userId: req.session!.user.id,
      body: body.data.body,
    })
    .returning();
  res.status(201).json(c);
});

const newWorkout = z.object({
  title: z.string().trim().min(1).max(80),
  caption: z.string().trim().max(500).nullish(),
  location: z.string().trim().max(80).nullish(),
  startedAt: z.iso.datetime({ offset: true }),
  durationMin: z.number().int().min(1).max(600),
  exercises: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        muscle: z.string().trim().max(40).nullish(),
        sets: z
          .array(
            z.object({
              warmup: z.boolean().default(false),
              weightKg: z.number().min(0).max(1000).nullish(),
              reps: z.number().int().min(0).max(1000).nullish(),
            }),
          )
          .max(30),
      }),
    )
    .min(1)
    .max(40),
});

// Registra um treino concluído (usado pela tela de treino que vem a seguir).
workoutsRouter.post('/workouts', async (req, res) => {
  const parsed = newWorkout.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Treino inválido.', issues: parsed.error.issues });
    return;
  }
  const me = req.session!.user.id;
  const data = parsed.data;

  // Recorde: a maior carga já feita naquele exercício (pelo nome), comparada com o histórico.
  const names = data.exercises.map((e) => e.name);
  const previous = await db
    .select({
      name: workoutExercise.name,
      max: sql<number | null>`max(${workoutSet.weightKg})`,
    })
    .from(workoutSet)
    .innerJoin(workoutExercise, eq(workoutExercise.id, workoutSet.exerciseId))
    .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
    .where(and(eq(workout.userId, me), inArray(workoutExercise.name, names), eq(workoutSet.warmup, false)))
    .groupBy(workoutExercise.name);
  const best = new Map(previous.map((p) => [p.name, p.max ?? 0]));

  let volume = 0;
  let setsCount = 0;
  let prs = 0;
  const plan = data.exercises.map((e) => {
    const work = e.sets.filter((s) => !s.warmup);
    const top = Math.max(0, ...work.map((s) => s.weightKg ?? 0));
    const prIndex =
      best.has(e.name) && top > (best.get(e.name) ?? 0) ? e.sets.findIndex((s) => !s.warmup && s.weightKg === top) : -1;
    if (prIndex >= 0) prs++;
    for (const s of work) {
      setsCount++;
      volume += (s.weightKg ?? 0) * (s.reps ?? 0);
    }
    return { ...e, prIndex };
  });

  const [w] = await db
    .insert(workout)
    .values({
      userId: me,
      title: data.title,
      caption: data.caption ?? null,
      location: data.location ?? null,
      startedAt: new Date(data.startedAt),
      durationMin: data.durationMin,
      volumeKg: Math.round(volume),
      setsCount,
      prsCount: prs,
    })
    .returning({ id: workout.id });

  for (const [i, e] of plan.entries()) {
    const [ex] = await db
      .insert(workoutExercise)
      .values({
        workoutId: w.id,
        position: i,
        name: e.name,
        muscle: e.muscle ?? null,
      })
      .returning({ id: workoutExercise.id });
    if (e.sets.length) {
      await db.insert(workoutSet).values(
        e.sets.map((s, j) => ({
          exerciseId: ex.id,
          position: j,
          warmup: s.warmup,
          weightKg: s.weightKg ?? null,
          reps: s.reps ?? null,
          isPr: j === e.prIndex,
        })),
      );
    }
  }
  res.status(201).json({ id: w.id });
});

// Foto do treino. Com ?groups=id1,id2 ela também vale como foto do dia nesses grupos.
workoutsRouter.post('/workouts/:id/photo', express.raw({ type: 'image/*', limit: '4mb' }), async (req, res) => {
  const me = req.session!.user.id;
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success || !Buffer.isBuffer(req.body) || !req.body.length) {
    res.status(400).json({ error: 'Envie a foto do treino.' });
    return;
  }
  const [w] = await db
    .select({ id: workout.id })
    .from(workout)
    .where(and(eq(workout.id, id.data), eq(workout.userId, me)));
  if (!w) {
    res.status(404).json({ error: 'Treino não encontrado.' });
    return;
  }
  let url: string;
  try {
    url = await saveImage(`workouts/${me}`, req.body);
  } catch (e) {
    if (e instanceof StorageNotConfigured) {
      res.status(503).json({ error: 'Armazenamento de fotos ainda não configurado.' });
      return;
    }
    throw e;
  }
  await db.update(workout).set({ photoUrl: url }).where(eq(workout.id, w.id));

  const requested =
    typeof req.query.groups === 'string'
      ? req.query.groups.split(',').filter((g) => z.uuid().safeParse(g).success)
      : [];
  const memberships = requested.length
    ? await db
        .select({ groupId: groupMember.groupId })
        .from(groupMember)
        .where(and(eq(groupMember.userId, me), inArray(groupMember.groupId, requested)))
    : [];
  for (const m of memberships) await upsertCheckin(m.groupId, me, url, w.id);
  res.json({ photoUrl: url, groups: memberships.map((m) => m.groupId) });
});

workoutsRouter.post('/workouts/:id/save', async (req, res) => {
  const me = req.session!.user.id;
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) {
    res.status(404).json({ error: 'Treino não encontrado.' });
    return;
  }
  const removed = await db
    .delete(workoutSave)
    .where(and(eq(workoutSave.workoutId, id.data), eq(workoutSave.userId, me)))
    .returning();
  if (!removed.length) await db.insert(workoutSave).values({ workoutId: id.data, userId: me }).onConflictDoNothing();
  res.json({ saved: !removed.length });
});

// Só quem postou pode apagar o próprio treino.
workoutsRouter.delete('/workouts/:id', async (req, res) => {
  const me = req.session!.user.id;
  const id = z.uuid().safeParse(req.params.id);
  const removed = id.success
    ? await db
        .delete(workout)
        .where(and(eq(workout.id, id.data), eq(workout.userId, me)))
        .returning({ id: workout.id })
    : [];
  if (!removed.length) {
    res.status(404).json({ error: 'Treino não encontrado.' });
    return;
  }
  res.json({ ok: true });
});
