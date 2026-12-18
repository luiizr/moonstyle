import { and, count, desc, eq, gte, lt, sql } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';

import { db } from '../db/index.js';
import { follow, profile, user, workout, workoutExercise, workoutSet } from '../db/schema.js';
import { computeStreak, dayKey, TIME_ZONE } from '../lib/streak.js';
import { requireAuth } from '../session.js';

export const usersRouter = Router();
usersRouter.use(requireAuth);

async function findUser(username: string) {
  const [u] = await db
    .select({
      id: user.id,
      name: user.name,
      image: user.image,
      username: profile.username,
      restDays: profile.restDays,
      weightKg: profile.weightKg,
      heightCm: profile.heightCm,
    })
    .from(profile)
    .innerJoin(user, eq(user.id, profile.userId))
    .where(eq(profile.username, username.toLowerCase()));
  return u ?? null;
}

async function workoutDays(userId: string, since: Date) {
  const rows = await db
    .select({ startedAt: workout.startedAt })
    .from(workout)
    .where(and(eq(workout.userId, userId), gte(workout.startedAt, since)));
  return new Set(rows.map((r) => dayKey(r.startedAt)));
}

// Perfil público de alguém pelo @ (contadores, sequência e se eu sigo).
usersRouter.get('/:username', async (req, res) => {
  const me = req.session!.user.id;
  const u = await findUser(String(req.params.username));
  if (!u) {
    res.status(404).json({ error: 'Pessoa não encontrada.' });
    return;
  }
  const [[workouts], [followers], [following], [mine], days] = await Promise.all([
    db.select({ n: count() }).from(workout).where(eq(workout.userId, u.id)),
    db.select({ n: count() }).from(follow).where(eq(follow.followingId, u.id)),
    db.select({ n: count() }).from(follow).where(eq(follow.followerId, u.id)),
    db
      .select({ n: count() })
      .from(follow)
      .where(and(eq(follow.followerId, me), eq(follow.followingId, u.id))),
    workoutDays(u.id, new Date(Date.now() - 400 * 864e5)),
  ]);
  const isMe = u.id === me;
  res.json({
    id: u.id,
    name: u.name,
    image: u.image,
    username: u.username,
    streak: computeStreak(days, u.restDays, dayKey(new Date())).streak,
    workouts: workouts.n,
    followers: followers.n,
    following: following.n,
    followedByMe: mine.n > 0,
    isMe,
    // Medidas só aparecem para a própria pessoa.
    measures: isMe ? { weightKg: u.weightKg, heightCm: u.heightCm } : null,
  });
});

// Histórico de treinos da pessoa (mais recentes primeiro).
usersRouter.get('/:username/workouts', async (req, res) => {
  const u = await findUser(String(req.params.username));
  if (!u) {
    res.status(404).json({ error: 'Pessoa não encontrada.' });
    return;
  }
  const cursor = typeof req.query.cursor === 'string' ? new Date(req.query.cursor) : null;
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const rows = await db
    .select({
      id: workout.id,
      title: workout.title,
      startedAt: workout.startedAt,
      durationMin: workout.durationMin,
      volumeKg: workout.volumeKg,
      setsCount: workout.setsCount,
      prsCount: workout.prsCount,
    })
    .from(workout)
    .where(
      and(
        eq(workout.userId, u.id),
        cursor && !Number.isNaN(cursor.getTime()) ? lt(workout.startedAt, cursor) : undefined,
      ),
    )
    .orderBy(desc(workout.startedAt))
    .limit(limit);
  const last = rows[rows.length - 1];
  res.json({ items: rows, nextCursor: rows.length === limit && last ? last.startedAt.toISOString() : null });
});

// Dias treinados em um mês (?month=AAAA-MM), para o calendário de luas.
usersRouter.get('/:username/calendar', async (req, res) => {
  const u = await findUser(String(req.params.username));
  const month = z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .safeParse(req.query.month ?? dayKey(new Date()).slice(0, 7));
  if (!u || !month.success) {
    res.status(u ? 400 : 404).json({ error: u ? 'Mês inválido.' : 'Pessoa não encontrada.' });
    return;
  }
  const [y, m] = month.data.split('-').map(Number);
  // Margem de um dia para cobrir o fuso de São Paulo.
  const from = new Date(Date.UTC(y, m - 1, 1) - 864e5);
  const to = new Date(Date.UTC(y, m, 1) + 864e5);
  const rows = await db
    .select({ startedAt: workout.startedAt })
    .from(workout)
    .where(and(eq(workout.userId, u.id), gte(workout.startedAt, from), lt(workout.startedAt, to)));
  const days = [...new Set(rows.map((r) => dayKey(r.startedAt)))].filter((d) => d.startsWith(month.data)).sort();
  res.json({ month: month.data, days, restDays: u.restDays, today: dayKey(new Date()), timeZone: TIME_ZONE });
});

// Recordes: maior carga em cada exercício.
usersRouter.get('/:username/records', async (req, res) => {
  const u = await findUser(String(req.params.username));
  if (!u) {
    res.status(404).json({ error: 'Pessoa não encontrada.' });
    return;
  }
  const rows = await db
    .select({
      name: workoutExercise.name,
      muscle: sql<string | null>`max(${workoutExercise.muscle})`,
      weightKg: sql<number>`max(${workoutSet.weightKg})`,
      date: sql<string>`max(${workout.startedAt})`,
    })
    .from(workoutSet)
    .innerJoin(workoutExercise, eq(workoutExercise.id, workoutSet.exerciseId))
    .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
    .where(and(eq(workout.userId, u.id), eq(workoutSet.warmup, false), sql`${workoutSet.weightKg} > 0`))
    .groupBy(workoutExercise.name)
    .orderBy(desc(sql`max(${workoutSet.weightKg})`))
    .limit(50);
  res.json(rows);
});

usersRouter.post('/:id/follow', async (req, res) => {
  const me = req.session!.user.id;
  const target = String(req.params.id);
  if (target === me) {
    res.status(400).json({ error: 'Você não pode seguir a si mesmo.' });
    return;
  }
  const [exists] = await db.select({ id: user.id }).from(user).where(eq(user.id, target));
  if (!exists) {
    res.status(404).json({ error: 'Pessoa não encontrada.' });
    return;
  }
  const removed = await db
    .delete(follow)
    .where(and(eq(follow.followerId, me), eq(follow.followingId, target)))
    .returning();
  if (!removed.length) await db.insert(follow).values({ followerId: me, followingId: target }).onConflictDoNothing();
  res.json({ following: !removed.length });
});
