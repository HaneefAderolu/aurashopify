import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mlTopicsTable = pgTable("ml_topics", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  emoji: text("emoji").notNull(),
  description: text("description").notNull(),
  color: text("color").notNull().default("#6366f1"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const mlLessonsTable = pgTable("ml_lessons", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id").notNull().references(() => mlTopicsTable.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary").notNull(),
  keyPoints: jsonb("key_points").$type<string[]>().notNull().default([]),
  quiz: jsonb("quiz").$type<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>().notNull(),
  level: text("level").notNull().default("beginner"),
  xpReward: integer("xp_reward").notNull().default(10),
  estimatedSeconds: integer("estimated_seconds").notNull().default(45),
  isAiGenerated: boolean("is_ai_generated").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const mlUsersTable = pgTable("ml_users", {
  userId: text("user_id").primaryKey(),
  username: text("username").notNull(),
  level: text("level").notNull().default("beginner"),
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  lastActiveDate: text("last_active_date"),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const mlProgressTable = pgTable("ml_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  lessonId: integer("lesson_id").notNull().references(() => mlLessonsTable.id),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const mlAchievementsTable = pgTable("ml_achievements", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  achievementId: text("achievement_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  emoji: text("emoji").notNull(),
  unlockedAt: timestamp("unlocked_at").notNull().defaultNow(),
});

export const insertMlTopicSchema = createInsertSchema(mlTopicsTable).omit({ id: true, createdAt: true });
export type InsertMlTopic = z.infer<typeof insertMlTopicSchema>;
export type MlTopic = typeof mlTopicsTable.$inferSelect;

export const insertMlLessonSchema = createInsertSchema(mlLessonsTable).omit({ id: true, createdAt: true });
export type InsertMlLesson = z.infer<typeof insertMlLessonSchema>;
export type MlLesson = typeof mlLessonsTable.$inferSelect;

export const insertMlUserSchema = createInsertSchema(mlUsersTable).omit({ joinedAt: true });
export type InsertMlUser = z.infer<typeof insertMlUserSchema>;
export type MlUser = typeof mlUsersTable.$inferSelect;
