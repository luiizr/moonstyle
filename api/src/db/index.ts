import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

import * as schema from './schema.js';

export const hasDatabase = Boolean(process.env.DATABASE_URL);

if (!hasDatabase) {
  console.warn('DATABASE_URL não definida. Conecte o Neon ao projeto na Vercel.');
}

// Sem DATABASE_URL a API sobe mesmo assim; só as rotas que usam o banco falham.
export const sql = neon(process.env.DATABASE_URL ?? 'postgresql://sem-banco@localhost/sem-banco');
export const db = drizzle(sql, { schema });
