import { eq } from 'drizzle-orm';
import { Router } from 'express';

import { db } from '../db/index.js';
import { profile } from '../db/schema.js';
import { requireAuth } from '../session.js';
import { USERNAME_RE } from './me.js';

export const usernamesRouter = Router();

usernamesRouter.get('/:username', requireAuth, async (req, res) => {
  const username = String(req.params.username).toLowerCase();
  if (!USERNAME_RE.test(username)) {
    res.json({ available: false, reason: 'invalido' });
    return;
  }
  const [row] = await db.select({ userId: profile.userId }).from(profile).where(eq(profile.username, username));
  res.json({ available: !row || row.userId === req.session!.user.id });
});
