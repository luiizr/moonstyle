// Roda no build da Vercel: aplica as migrações da pasta drizzle/ no Neon.
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { migrate } from 'drizzle-orm/neon-http/migrator';

const url = process.env.DATABASE_URL;
if (!url) {
  console.warn('DATABASE_URL não definida: migrações puladas.');
  process.exit(0);
}

await migrate(drizzle(neon(url)), { migrationsFolder: './drizzle' });
console.log('Migrações aplicadas.');
