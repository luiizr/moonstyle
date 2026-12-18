import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';

import { db } from './db/index.js';
import * as schema from './db/schema.js';

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// Endereço(s) da versão web do app, separados por vírgula (variável WEB_URL na Vercel).
const webOrigins = (process.env.WEB_URL ?? '')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? (vercelUrl ? `https://${vercelUrl}` : undefined),
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  // Permite que a pessoa apague a própria conta (os dados dela somem junto, em cascata).
  user: { deleteUser: { enabled: true } },
  plugins: [expo()],
  trustedOrigins: [
    'stride://',
    'moonstyle://',
    ...webOrigins,
    // Expo Go durante o desenvolvimento
    'exp://',
    'exp://**',
  ],
});
