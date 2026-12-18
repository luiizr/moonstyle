import { and, count, eq } from 'drizzle-orm';
import { Router } from 'express';

import { db } from '../db/index.js';
import { follow, profile, user, workout } from '../db/schema.js';
import { requireAuth } from '../session.js';

export const usersRouter = Router();
usersRouter.use(requireAuth);

// Perfil público de alguém pelo @ (contadores e se eu sigo).
usersRouter.get('/:username', async (req, res) => {
  const me = req.session!.user.id;
  const [u] = await db
    .select({ id: user.id, name: user.name, image: user.image, username: profile.username })
    .from(profile)
    .innerJoin(user, eq(user.id, profile.userId))
    .where(eq(profile.username, String(req.params.username).toLowerCase()));
  if (!u) {
    res.status(404).json({ error: 'Pessoa não encontrada.' });
    return;
  }
  const [[workouts], [followers], [following], [mine]] = await Promise.all([
    db.select({ n: count() }).from(workout).where(eq(workout.userId, u.id)),
    db.select({ n: count() }).from(follow).where(eq(follow.followingId, u.id)),
    db.select({ n: count() }).from(follow).where(eq(follow.followerId, u.id)),
    db.select({ n: count() }).from(follow).where(and(eq(follow.followerId, me), eq(follow.followingId, u.id))),
  ]);
  res.json({ ...u, workouts: workouts.n, followers: followers.n, following: following.n, followedByMe: mine.n > 0, isMe: u.id === me });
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
