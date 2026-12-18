import {
  boolean,
  index,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

import { user } from './auth-schema.js';

// Um treino concluído. É também o post que aparece no feed.
export const workout = pgTable(
  'workout',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    caption: text('caption'),
    photoUrl: text('photo_url'),
    location: text('location'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    durationMin: smallint('duration_min').notNull(),
    volumeKg: real('volume_kg').notNull().default(0),
    setsCount: smallint('sets_count').notNull().default(0),
    prsCount: smallint('prs_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('workout_user_started_idx').on(t.userId, t.startedAt), index('workout_created_idx').on(t.createdAt)],
);

export const workoutExercise = pgTable(
  'workout_exercise',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workoutId: uuid('workout_id')
      .notNull()
      .references(() => workout.id, { onDelete: 'cascade' }),
    position: smallint('position').notNull(),
    name: text('name').notNull(),
    // Músculo principal, em português (ex.: "Peito", "Tríceps").
    muscle: text('muscle'),
  },
  (t) => [index('workout_exercise_workout_idx').on(t.workoutId)],
);

export const workoutSet = pgTable(
  'workout_set',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    exerciseId: uuid('exercise_id')
      .notNull()
      .references(() => workoutExercise.id, { onDelete: 'cascade' }),
    position: smallint('position').notNull(),
    warmup: boolean('warmup').notNull().default(false),
    weightKg: real('weight_kg'),
    reps: smallint('reps'),
    isPr: boolean('is_pr').notNull().default(false),
  },
  (t) => [index('workout_set_exercise_idx').on(t.exerciseId)],
);

export const workoutLike = pgTable(
  'workout_like',
  {
    workoutId: uuid('workout_id')
      .notNull()
      .references(() => workout.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.workoutId, t.userId] })],
);

export const workoutComment = pgTable(
  'workout_comment',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workoutId: uuid('workout_id')
      .notNull()
      .references(() => workout.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('workout_comment_workout_idx').on(t.workoutId)],
);
