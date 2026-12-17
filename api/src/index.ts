import { toNodeHandler } from 'better-auth/node';
import express from 'express';

import { auth } from './auth.js';
import { hasDatabase, sql } from './db/index.js';

const app = express();

// O Better Auth lê o corpo da requisição sozinho, então vem antes do express.json().
app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ name: 'MoonStyle API', status: 'ok' });
});

app.get('/api/health', async (_req, res) => {
  if (!hasDatabase) {
    res.status(503).json({ api: 'ok', banco: 'não conectado' });
    return;
  }
  try {
    const rows = await sql`select count(*)::int as tabelas from information_schema.tables where table_schema = 'public'`;
    res.json({ api: 'ok', banco: 'ok', tabelas: rows[0]?.tabelas ?? 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ api: 'ok', banco: 'erro' });
  }
});

export default app;
