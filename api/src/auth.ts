import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';

import { db } from './db/index.js';
import * as schema from './db/schema.js';

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? (vercelUrl ? `https://${vercelUrl}` : undefined),
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  plugins: [expo()],
  trustedOrigins: [
    'moonstyle://',
    // Expo Go durante o desenvolvimento
    'exp://',
    'exp://**',
  ],
});
