import { date, pgTable, real, smallint, text, timestamp } from 'drizzle-orm/pg-core';

import { user } from './auth-schema.js';

// Respostas dos primeiros passos e dados públicos do perfil.
export const profile = pgTable('profile', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  username: text('username').notNull().unique(),
  goal: text('goal'),
  level: text('level'),
  // Dias da semana de folga: 0 = domingo ... 6 = sábado (no máximo 2).
  restDays: smallint('rest_days').array().notNull().default([]),
  location: text('location'),
  sessionMinutes: smallint('session_minutes'),
  sheetChoice: text('sheet_choice'),
  sex: text('sex').notNull(),
  birthDate: date('birth_date').notNull(),
  heightCm: smallint('height_cm').notNull(),
  weightKg: real('weight_kg').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
