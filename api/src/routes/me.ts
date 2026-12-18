import { put } from '@vercel/blob';
import { eq } from 'drizzle-orm';
import express, { Router } from 'express';
import { z } from 'zod';

import { db } from '../db/index.js';
import { profile, user } from '../db/schema.js';
import { requireAuth } from '../session.js';

export const USERNAME_RE = /^[a-z0-9._]{3,20}$/;

const profileInput = z.object({
  username: z.string().trim().toLowerCase().regex(USERNAME_RE),
  goal: z.enum(['massa', 'gordura', 'forca', 'condicionamento', 'saude']).nullable(),
  level: z.enum(['iniciante', 'intermediario', 'avancado']).nullable(),
  restDays: z.array(z.number().int().min(0).max(6)).max(2),
  location: z.enum(['academia', 'casa', 'ambos', 'ar_livre']).nullable(),
  sessionMinutes: z.union([z.literal(30), z.literal(45), z.literal(60), z.literal(90)]).nullable(),
  sheetChoice: z.enum(['fotografar', 'montar', 'explorar']).nullable(),
  sex: z.enum(['mulher', 'homem']),
  birthDate: z.iso.date(),
  heightCm: z.number().int().min(100).max(250),
  weightKg: z.number().min(30).max(300),
});

export const meRouter = Router();

meRouter.use(requireAuth);

meRouter.get('/', async (req, res) => {
  const me = req.session!.user;
  const [row] = await db.select().from(profile).where(eq(profile.userId, me.id));
  res.json({
    user: { id: me.id, name: me.name, email: me.email, image: me.image ?? null },
    profile: row ?? null,
  });
});

meRouter.put('/profile', async (req, res) => {
  const parsed = profileInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos.', issues: parsed.error.issues });
    return;
  }
  const data = { ...parsed.data, restDays: [...new Set(parsed.data.restDays)] };
  const userId = req.session!.user.id;

  const [taken] = await db.select({ userId: profile.userId }).from(profile).where(eq(profile.username, data.username));
  if (taken && taken.userId !== userId) {
    res.status(409).json({ error: 'Esse nome de usuário já está em uso.' });
    return;
  }

  const [row] = await db
    .insert(profile)
    .values({ userId, ...data })
    .onConflictDoUpdate({ target: profile.userId, set: data })
    .returning();
  res.json({ profile: row });
});

const profilePatch = z
  .object({
    name: z.string().trim().min(2).max(60),
    username: z.string().trim().toLowerCase().regex(USERNAME_RE),
    restDays: z.array(z.number().int().min(0).max(6)).max(2),
    heightCm: z.number().int().min(100).max(250),
    weightKg: z.number().min(30).max(300),
  })
  .partial();

// Muda só o que veio (configurações e editar perfil).
meRouter.patch('/profile', async (req, res) => {
  const parsed = profilePatch.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos.', issues: parsed.error.issues });
    return;
  }
  const userId = req.session!.user.id;
  const { name, ...rest } = parsed.data;
  if (rest.username) {
    const [taken] = await db.select({ userId: profile.userId }).from(profile).where(eq(profile.username, rest.username));
    if (taken && taken.userId !== userId) {
      res.status(409).json({ error: 'Esse nome de usuário já está em uso.' });
      return;
    }
  }
  if (rest.restDays) rest.restDays = [...new Set(rest.restDays)];
  if (name) await db.update(user).set({ name }).where(eq(user.id, userId));
  const [row] = Object.keys(rest).length
    ? await db.update(profile).set(rest).where(eq(profile.userId, userId)).returning()
    : await db.select().from(profile).where(eq(profile.userId, userId));
  res.json({ profile: row ?? null });
});

// Foto de perfil: o app manda a imagem já reduzida (JPEG); guardamos no Vercel Blob.
meRouter.post('/avatar', express.raw({ type: 'image/*', limit: '4mb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    res.status(400).json({ error: 'Envie a imagem no corpo da requisição.' });
    return;
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: 'Armazenamento de fotos ainda não configurado.' });
    return;
  }
  const userId = req.session!.user.id;
  const blob = await put(`avatars/${userId}.jpg`, req.body, {
    access: 'public',
    contentType: 'image/jpeg',
    addRandomSuffix: true,
  });
  await db.update(user).set({ image: blob.url }).where(eq(user.id, userId));
  res.json({ image: blob.url });
});
