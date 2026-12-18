import { randomInt } from 'node:crypto';

import { and, asc, desc, eq, gt, gte, inArray, lt, notInArray, sql } from 'drizzle-orm';
import express, { Request, Response, Router } from 'express';
import { z } from 'zod';

import { db } from '../db/index.js';
import { group, groupCheckin, groupMember, groupMessage, profile, user } from '../db/schema.js';
import { saveImage, StorageNotConfigured } from '../lib/images.js';
import { computeStreak, dayKey } from '../lib/streak.js';
import { requireAuth } from '../session.js';

export const groupsRouter = Router();
groupsRouter.use(requireAuth);

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newInviteCode = () => Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');

const restDaysSchema = z.array(z.number().int().min(0).max(6)).max(4);
const uuid = z.uuid();

const authorCols = { id: user.id, name: user.name, image: user.image, username: profile.username };

function notFound(res: Response) {
  res.status(404).json({ error: 'Grupo não encontrado.' });
}

async function getMembership(groupId: string, userId: string) {
  const [m] = await db
    .select()
    .from(groupMember)
    .where(and(eq(groupMember.groupId, groupId), eq(groupMember.userId, userId)));
  return m ?? null;
}

// Carrega o grupo e confere se quem pede é membro. Responde 404/403 sozinho quando não dá.
async function loadForMember(req: Request, res: Response) {
  const id = uuid.safeParse(req.params.id);
  if (!id.success) return notFound(res);
  const [g] = await db.select().from(group).where(eq(group.id, id.data));
  if (!g) return notFound(res);
  const me = await getMembership(g.id, req.session!.user.id);
  if (!me) {
    res.status(403).json({ error: 'Você não faz parte deste grupo.' });
    return;
  }
  return { g, me };
}

// Sequência de cada membro no grupo: dia com foto conta 1; folgas dele não quebram.
async function streaksFor(groupIds: string[]) {
  if (!groupIds.length) return new Map<string, Map<string, number>>();
  const since = new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [members, checkins] = await Promise.all([
    db.select().from(groupMember).where(inArray(groupMember.groupId, groupIds)),
    db
      .select({ groupId: groupCheckin.groupId, userId: groupCheckin.userId, day: groupCheckin.day })
      .from(groupCheckin)
      .where(and(inArray(groupCheckin.groupId, groupIds), gte(groupCheckin.day, since))),
  ]);
  const today = dayKey(new Date());
  const out = new Map<string, Map<string, number>>();
  for (const m of members) {
    const days = new Set(checkins.filter((c) => c.groupId === m.groupId && c.userId === m.userId).map((c) => c.day));
    const s = computeStreak(days, m.restDays, today).streak;
    if (!out.has(m.groupId)) out.set(m.groupId, new Map());
    out.get(m.groupId)!.set(m.userId, s);
  }
  return out;
}

const memberCount = sql<number>`(select count(*)::int from ${groupMember} where ${groupMember.groupId} = ${group.id})`;

// Meus grupos + grupos públicos para descobrir.
groupsRouter.get('/', async (req, res) => {
  const me = req.session!.user.id;
  const today = dayKey(new Date());
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();

  const mine = await db
    .select({
      id: group.id,
      name: group.name,
      imageUrl: group.imageUrl,
      visibility: group.visibility,
      maxRestDays: group.maxRestDays,
      members: memberCount,
      myRestDays: groupMember.restDays,
    })
    .from(groupMember)
    .innerJoin(group, eq(group.id, groupMember.groupId))
    .where(eq(groupMember.userId, me))
    .orderBy(desc(groupMember.joinedAt));

  const ids = mine.map((g) => g.id);
  const streaks = await streaksFor(ids);
  const postedToday = ids.length
    ? await db
        .select({ groupId: groupCheckin.groupId })
        .from(groupCheckin)
        .where(and(inArray(groupCheckin.groupId, ids), eq(groupCheckin.userId, me), eq(groupCheckin.day, today)))
    : [];

  const groups = mine.map((g) => {
    const s = streaks.get(g.id) ?? new Map<string, number>();
    const myStreak = s.get(me) ?? 0;
    const rank = 1 + [...s.values()].filter((v) => v > myStreak).length;
    return {
      ...g,
      myStreak,
      rank,
      postedToday: postedToday.some((p) => p.groupId === g.id),
      restToday: g.myRestDays.includes(weekday),
    };
  });

  const discover = await db
    .select({ id: group.id, name: group.name, imageUrl: group.imageUrl, maxRestDays: group.maxRestDays, members: memberCount })
    .from(group)
    .where(and(eq(group.visibility, 'public'), ids.length ? notInArray(group.id, ids) : undefined))
    .orderBy(desc(memberCount))
    .limit(20);

  res.json({ groups, discover });
});

const groupInput = z.object({
  name: z.string().trim().min(2).max(40),
  description: z.string().trim().max(200).nullish(),
  visibility: z.enum(['invite', 'public']),
  maxRestDays: z.number().int().min(0).max(4),
});

groupsRouter.post('/', async (req, res) => {
  const parsed = groupInput.extend({ restDays: restDaysSchema }).safeParse(req.body);
  if (!parsed.success || parsed.data.restDays.length > parsed.data.maxRestDays) {
    res.status(400).json({ error: 'Dados do grupo inválidos.' });
    return;
  }
  const me = req.session!.user.id;
  const { restDays, ...data } = parsed.data;
  for (let attempt = 0; attempt < 5; attempt++) {
    const [g] = await db
      .insert(group)
      .values({ ...data, description: data.description ?? null, inviteCode: newInviteCode(), ownerId: me })
      .onConflictDoNothing({ target: group.inviteCode })
      .returning();
    if (g) {
      await db.insert(groupMember).values({ groupId: g.id, userId: me, role: 'owner', restDays: [...new Set(restDays)] });
      res.status(201).json(g);
      return;
    }
  }
  res.status(500).json({ error: 'Não foi possível criar o grupo. Tente de novo.' });
});

// Prévia de um grupo pelo código de convite (antes de entrar).
groupsRouter.get('/invite/:code', async (req, res) => {
  const code = String(req.params.code).trim().toUpperCase();
  const [g] = await db
    .select({ id: group.id, name: group.name, description: group.description, imageUrl: group.imageUrl, maxRestDays: group.maxRestDays, members: memberCount, ownerName: user.name })
    .from(group)
    .innerJoin(user, eq(user.id, group.ownerId))
    .where(eq(group.inviteCode, code));
  if (!g) {
    res.status(404).json({ error: 'Código de convite não encontrado.' });
    return;
  }
  res.json(g);
});

groupsRouter.post('/:id/join', async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  const body = z.object({ restDays: restDaysSchema, code: z.string().optional() }).safeParse(req.body);
  if (!id.success || !body.success) {
    res.status(400).json({ error: 'Dados inválidos.' });
    return;
  }
  const [g] = await db.select().from(group).where(eq(group.id, id.data));
  if (!g) return notFound(res);
  const allowed = g.visibility === 'public' || body.data.code?.trim().toUpperCase() === g.inviteCode;
  if (!allowed) {
    res.status(403).json({ error: 'Este grupo é só por convite.' });
    return;
  }
  const restDays = [...new Set(body.data.restDays)];
  if (restDays.length > g.maxRestDays) {
    res.status(400).json({ error: `Este grupo permite até ${g.maxRestDays} folgas por semana.` });
    return;
  }
  await db.insert(groupMember).values({ groupId: g.id, userId: req.session!.user.id, restDays }).onConflictDoNothing();
  res.json({ ok: true });
});

groupsRouter.get('/:id', async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  if (!id.success) return notFound(res);
  const meId = req.session!.user.id;
  const [g] = await db.select().from(group).where(eq(group.id, id.data));
  if (!g) return notFound(res);
  const me = await getMembership(g.id, meId);
  if (!me && g.visibility !== 'public') {
    res.status(403).json({ error: 'Este grupo é só por convite.' });
    return;
  }

  const today = dayKey(new Date());
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  const [members, todayCheckins, streaks] = await Promise.all([
    db
      .select({ user: authorCols, role: groupMember.role, restDays: groupMember.restDays })
      .from(groupMember)
      .innerJoin(user, eq(user.id, groupMember.userId))
      .leftJoin(profile, eq(profile.userId, groupMember.userId))
      .where(eq(groupMember.groupId, g.id)),
    db
      .select({ userId: groupCheckin.userId, createdAt: groupCheckin.createdAt })
      .from(groupCheckin)
      .where(and(eq(groupCheckin.groupId, g.id), eq(groupCheckin.day, today))),
    streaksFor([g.id]),
  ]);
  const s = streaks.get(g.id) ?? new Map<string, number>();

  const ranking = members
    .map((m) => ({
      user: m.user,
      role: m.role,
      streak: s.get(m.user.id) ?? 0,
      restToday: m.restDays.includes(weekday),
      postedAt: todayCheckins.find((c) => c.userId === m.user.id)?.createdAt ?? null,
    }))
    .sort((a, b) => b.streak - a.streak || a.user.name.localeCompare(b.user.name));

  res.json({
    id: g.id,
    name: g.name,
    description: g.description,
    imageUrl: g.imageUrl,
    visibility: g.visibility,
    maxRestDays: g.maxRestDays,
    isOwner: g.ownerId === meId,
    isMember: Boolean(me),
    inviteCode: me ? g.inviteCode : null,
    myRestDays: me?.restDays ?? [],
    ranking,
  });
});

groupsRouter.patch('/:id', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  if (loaded.g.ownerId !== req.session!.user.id) {
    res.status(403).json({ error: 'Só quem criou o grupo pode mudar as regras.' });
    return;
  }
  const parsed = groupInput.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos.' });
    return;
  }
  const [g] = await db.update(group).set(parsed.data).where(eq(group.id, loaded.g.id)).returning();
  // Se o limite de folgas diminuiu, corta as folgas a mais de cada membro.
  if (parsed.data.maxRestDays !== undefined) {
    await db
      .update(groupMember)
      .set({ restDays: sql`${groupMember.restDays}[1:${parsed.data.maxRestDays}]` })
      .where(and(eq(groupMember.groupId, g.id), sql`cardinality(${groupMember.restDays}) > ${parsed.data.maxRestDays}`));
  }
  res.json(g);
});

groupsRouter.post('/:id/image', express.raw({ type: 'image/*', limit: '4mb' }), async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  if (loaded.g.ownerId !== req.session!.user.id) {
    res.status(403).json({ error: 'Só quem criou o grupo pode trocar a foto.' });
    return;
  }
  try {
    const url = await saveImage(`groups/${loaded.g.id}`, req.body);
    await db.update(group).set({ imageUrl: url }).where(eq(group.id, loaded.g.id));
    res.json({ imageUrl: url });
  } catch (e) {
    if (e instanceof StorageNotConfigured) res.status(503).json({ error: 'Armazenamento de fotos ainda não configurado.' });
    else throw e;
  }
});

groupsRouter.put('/:id/rest-days', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  const parsed = z.object({ restDays: restDaysSchema }).safeParse(req.body);
  const restDays = parsed.success ? [...new Set(parsed.data.restDays)] : null;
  if (!restDays || restDays.length > loaded.g.maxRestDays) {
    res.status(400).json({ error: `Este grupo permite até ${loaded.g.maxRestDays} folgas por semana.` });
    return;
  }
  await db
    .update(groupMember)
    .set({ restDays })
    .where(and(eq(groupMember.groupId, loaded.g.id), eq(groupMember.userId, req.session!.user.id)));
  res.json({ restDays });
});

groupsRouter.post('/:id/leave', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  const me = req.session!.user.id;
  await db.delete(groupMember).where(and(eq(groupMember.groupId, loaded.g.id), eq(groupMember.userId, me)));
  if (loaded.g.ownerId === me) {
    // Quem criou saiu: o membro mais antigo vira dono; sem ninguém, o grupo acaba.
    const [next] = await db
      .select()
      .from(groupMember)
      .where(eq(groupMember.groupId, loaded.g.id))
      .orderBy(asc(groupMember.joinedAt))
      .limit(1);
    if (next) {
      await db.update(group).set({ ownerId: next.userId }).where(eq(group.id, loaded.g.id));
      await db
        .update(groupMember)
        .set({ role: 'owner' })
        .where(and(eq(groupMember.groupId, loaded.g.id), eq(groupMember.userId, next.userId)));
    } else {
      await db.delete(group).where(eq(group.id, loaded.g.id));
    }
  }
  res.json({ ok: true });
});

// Foto do dia no grupo (vale para a sequência do grupo).
groupsRouter.post('/:id/checkins', express.raw({ type: 'image/*', limit: '4mb' }), async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    res.status(400).json({ error: 'Envie a foto do treino.' });
    return;
  }
  try {
    const url = await saveImage(`checkins/${loaded.g.id}`, req.body);
    const checkin = await upsertCheckin(loaded.g.id, req.session!.user.id, url, null);
    res.status(201).json(checkin);
  } catch (e) {
    if (e instanceof StorageNotConfigured) res.status(503).json({ error: 'Armazenamento de fotos ainda não configurado.' });
    else throw e;
  }
});

export async function upsertCheckin(groupId: string, userId: string, photoUrl: string, workoutId: string | null) {
  const day = dayKey(new Date());
  const [c] = await db
    .insert(groupCheckin)
    .values({ groupId, userId, day, photoUrl, workoutId })
    .onConflictDoUpdate({ target: [groupCheckin.groupId, groupCheckin.userId, groupCheckin.day], set: { photoUrl, workoutId } })
    .returning();
  return c;
}

// Calendário do mês: quantos membros postaram em cada dia.
groupsRouter.get('/:id/calendar', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  const month = typeof req.query.month === 'string' && /^\d{4}-\d{2}$/.test(req.query.month) ? req.query.month : dayKey(new Date()).slice(0, 7);
  const start = `${month}-01`;
  const [y, m] = month.split('-').map(Number);
  const end = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  const days = await db
    .select({ day: groupCheckin.day, count: sql<number>`count(*)::int`, cover: sql<string>`min(${groupCheckin.photoUrl})` })
    .from(groupCheckin)
    .where(and(eq(groupCheckin.groupId, loaded.g.id), gte(groupCheckin.day, start), lt(groupCheckin.day, end)))
    .groupBy(groupCheckin.day);
  const [{ members }] = await db
    .select({ members: sql<number>`count(*)::int` })
    .from(groupMember)
    .where(eq(groupMember.groupId, loaded.g.id));
  res.json({ month, members, days });
});

groupsRouter.get('/:id/checkins', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  const day = typeof req.query.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.day) ? req.query.day : dayKey(new Date());
  const items = await db
    .select({ id: groupCheckin.id, photoUrl: groupCheckin.photoUrl, createdAt: groupCheckin.createdAt, workoutId: groupCheckin.workoutId, user: authorCols })
    .from(groupCheckin)
    .innerJoin(user, eq(user.id, groupCheckin.userId))
    .leftJoin(profile, eq(profile.userId, groupCheckin.userId))
    .where(and(eq(groupCheckin.groupId, loaded.g.id), eq(groupCheckin.day, day)))
    .orderBy(asc(groupCheckin.createdAt));
  res.json({ day, items });
});

// Chat por consulta periódica: o app pede as mensagens novas desde a última que recebeu.
groupsRouter.get('/:id/messages', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  const after = typeof req.query.after === 'string' ? new Date(req.query.after) : null;
  const validAfter = after && !Number.isNaN(after.getTime()) ? after : null;

  const messages = await db
    .select({ id: groupMessage.id, body: groupMessage.body, createdAt: groupMessage.createdAt, user: authorCols })
    .from(groupMessage)
    .innerJoin(user, eq(user.id, groupMessage.userId))
    .leftJoin(profile, eq(profile.userId, groupMessage.userId))
    .where(and(eq(groupMessage.groupId, loaded.g.id), validAfter ? gt(groupMessage.createdAt, validAfter) : undefined))
    .orderBy(desc(groupMessage.createdAt))
    .limit(50);

  // Avisos de "fulano postou a foto" entram no chat junto com as mensagens.
  const events = await db
    .select({ id: groupCheckin.id, createdAt: groupCheckin.createdAt, photoUrl: groupCheckin.photoUrl, user: authorCols })
    .from(groupCheckin)
    .innerJoin(user, eq(user.id, groupCheckin.userId))
    .leftJoin(profile, eq(profile.userId, groupCheckin.userId))
    .where(
      and(
        eq(groupCheckin.groupId, loaded.g.id),
        validAfter ? gt(groupCheckin.createdAt, validAfter) : gte(groupCheckin.day, dayKey(new Date(Date.now() - 2 * 86400000))),
      ),
    )
    .orderBy(desc(groupCheckin.createdAt))
    .limit(50);

  res.json({ messages: messages.reverse(), events: events.reverse() });
});

groupsRouter.post('/:id/messages', async (req, res) => {
  const loaded = await loadForMember(req, res);
  if (!loaded) return;
  const parsed = z.object({ body: z.string().trim().min(1).max(1000) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Mensagem vazia.' });
    return;
  }
  const [m] = await db
    .insert(groupMessage)
    .values({ groupId: loaded.g.id, userId: req.session!.user.id, body: parsed.data.body })
    .returning();
  res.status(201).json(m);
});
