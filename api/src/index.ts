import { toNodeHandler } from 'better-auth/node';
import express from 'express';

import { auth } from './auth.js';
import { hasDatabase, sql } from './db/index.js';
import { exercisesRouter } from './routes/exercises.js';
import { groupsRouter } from './routes/groups.js';
import { meRouter } from './routes/me.js';
import { usernamesRouter } from './routes/usernames.js';
import { routinesRouter } from './routes/routines.js';
import { usersRouter } from './routes/users.js';
import { workoutsRouter } from './routes/workouts.js';

const app = express();

// Libera chamadas do app rodando no navegador do PC (Expo web em localhost).
// O app no celular não passa por CORS, então não precisa disso.
const isLocalOrigin = (origin: string) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isLocalOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

// O Better Auth lê o corpo da requisição sozinho, então vem antes do express.json().
app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.json());
// Fotos de exercícios e músculos (na Vercel, public/ já sai pela CDN).
app.use('/media', express.static('public/media', { maxAge: '30d' }));

// Rotas abertas antes dos roteadores, porque o de treinos (em /api) exige login.
app.get('/', (_req, res) => {
  res.json({ name: 'Stride API', status: 'ok' });
});

app.get('/api/health', async (_req, res) => {
  if (!hasDatabase) {
    res.status(503).json({ api: 'ok', banco: 'não conectado' });
    return;
  }
  try {
    const rows =
      await sql`select count(*)::int as tabelas from information_schema.tables where table_schema = 'public'`;
    res.json({ api: 'ok', banco: 'ok', tabelas: rows[0]?.tabelas ?? 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ api: 'ok', banco: 'erro' });
  }
});

app.use('/api/me', meRouter);
app.use('/api/usernames', usernamesRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/exercises', exercisesRouter);
app.use('/api/users', usersRouter);
app.use('/api/routines', routinesRouter);
app.use('/api', workoutsRouter);

// Erros inesperados viram uma resposta em JSON, sem derrubar a função.
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({ error: 'Erro inesperado. Tente de novo.' });
});

export default app;
