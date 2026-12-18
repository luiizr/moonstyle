import { date, index, pgTable, primaryKey, smallint, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

import { user } from './auth-schema.js';
import { workout } from './workout-schema.js';

export const group = pgTable('group', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  // 'invite' = só por convite; 'public' = aparece na busca e qualquer um entra.
  visibility: text('visibility').notNull().default('invite'),
  // Quantas folgas por semana cada membro pode escolher neste grupo.
  maxRestDays: smallint('max_rest_days').notNull().default(2),
  inviteCode: text('invite_code').notNull().unique(),
  ownerId: text('owner_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const groupMember = pgTable(
  'group_member',
  {
    groupId: uuid('group_id')
      .notNull()
      .references(() => group.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    role: text('role').notNull().default('member'),
    // Folgas deste membro neste grupo (0 = domingo ... 6 = sábado).
    restDays: smallint('rest_days').array().notNull().default([]),
    joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.userId] }), index('group_member_user_idx').on(t.userId)],
);

// Foto diária: um registro por membro, por grupo, por dia (horário de Brasília).
export const groupCheckin = pgTable(
  'group_checkin',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => group.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    day: date('day').notNull(),
    photoUrl: text('photo_url').notNull(),
    workoutId: uuid('workout_id').references(() => workout.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [unique('group_checkin_once_a_day').on(t.groupId, t.userId, t.day), index('group_checkin_group_day_idx').on(t.groupId, t.day)],
);

export const groupMessage = pgTable(
  'group_message',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => group.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('group_message_group_created_idx').on(t.groupId, t.createdAt)],
);
