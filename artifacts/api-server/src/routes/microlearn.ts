import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  mlTopicsTable,
  mlLessonsTable,
  mlUsersTable,
  mlProgressTable,
  mlAchievementsTable,
} from "@workspace/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

// ── Topics ──────────────────────────────────────────────────────────────────

router.get("/microlearn/topics", async (_req, res) => {
  const topics = await db.select().from(mlTopicsTable).orderBy(mlTopicsTable.name);

  const withCounts = await Promise.all(
    topics.map(async (t) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(mlLessonsTable)
        .where(eq(mlLessonsTable.topicId, t.id));
      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        emoji: t.emoji,
        description: t.description,
        lessonCount: count,
        color: t.color,
      };
    })
  );
  res.json(withCounts);
});

// ── Lessons ──────────────────────────────────────────────────────────────────

router.get("/microlearn/lessons", async (req, res) => {
  const { topicId, level } = req.query as Record<string, string>;
  const conditions = [];
  if (topicId) conditions.push(eq(mlLessonsTable.topicId, parseInt(topicId)));
  if (level) conditions.push(eq(mlLessonsTable.level, level));

  const lessons = await db
    .select()
    .from(mlLessonsTable)
    .innerJoin(mlTopicsTable, eq(mlLessonsTable.topicId, mlTopicsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(mlLessonsTable.createdAt);

  res.json(lessons.map(({ ml_lessons: l, ml_topics: t }) => formatLesson(l, t)));
});

router.get("/microlearn/lessons/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const rows = await db
    .select()
    .from(mlLessonsTable)
    .innerJoin(mlTopicsTable, eq(mlLessonsTable.topicId, mlTopicsTable.id))
    .where(eq(mlLessonsTable.id, id));

  if (rows.length === 0) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  const { ml_lessons: l, ml_topics: t } = rows[0];
  res.json(formatLesson(l, t));
});

// ── Users ────────────────────────────────────────────────────────────────────

router.get("/microlearn/users/:userId", async (req, res) => {
  const { userId } = req.params;
  const [user] = await db.select().from(mlUsersTable).where(eq(mlUsersTable.userId, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(formatUser(user));
});

router.put("/microlearn/users/:userId", async (req, res) => {
  const { userId } = req.params;
  const { username, level } = req.body as { username?: string; level?: string };

  const existing = await db.select().from(mlUsersTable).where(eq(mlUsersTable.userId, userId));

  if (existing.length === 0) {
    const [newUser] = await db
      .insert(mlUsersTable)
      .values({
        userId,
        username: username || "Learner",
        level: level || "beginner",
        xp: 0,
        streak: 0,
        longestStreak: 0,
        lessonsCompleted: 0,
      })
      .returning();
    res.json(formatUser(newUser));
    return;
  }

  const updates: Partial<typeof mlUsersTable.$inferInsert> = {};
  if (username) updates.username = username;
  if (level) updates.level = level;

  const [updated] = await db
    .update(mlUsersTable)
    .set(updates)
    .where(eq(mlUsersTable.userId, userId))
    .returning();
  res.json(formatUser(updated));
});

router.post("/microlearn/users/:userId/complete/:lessonId", async (req, res) => {
  const { userId, lessonId: lessonIdStr } = req.params;
  const lessonId = parseInt(lessonIdStr);

  const [user] = await db.select().from(mlUsersTable).where(eq(mlUsersTable.userId, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [lesson] = await db.select().from(mlLessonsTable).where(eq(mlLessonsTable.id, lessonId));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  // Check if already completed
  const already = await db
    .select()
    .from(mlProgressTable)
    .where(and(eq(mlProgressTable.userId, userId), eq(mlProgressTable.lessonId, lessonId)));

  if (already.length > 0) {
    res.json({
      user: formatUser(user),
      xpEarned: 0,
      streakUpdated: false,
      newAchievements: [],
      leveledUp: false,
    });
    return;
  }

  // Record progress
  await db.insert(mlProgressTable).values({ userId, lessonId });

  // Calculate streak
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  let newStreak = user.streak;
  let streakUpdated = false;

  if (user.lastActiveDate === today) {
    // Already active today, streak unchanged
  } else if (user.lastActiveDate === yesterday) {
    newStreak = user.streak + 1;
    streakUpdated = true;
  } else {
    newStreak = 1;
    streakUpdated = true;
  }

  const xpEarned = lesson.xpReward;
  const newXp = user.xp + xpEarned;
  const newLessonsCompleted = user.lessonsCompleted + 1;
  const newLongestStreak = Math.max(user.longestStreak, newStreak);

  // Determine level from XP
  const prevLevel = user.level;
  let newLevel = prevLevel;
  if (newXp >= 2000) newLevel = "advanced";
  else if (newXp >= 500) newLevel = "intermediate";
  else newLevel = "beginner";
  const leveledUp = newLevel !== prevLevel;

  const [updatedUser] = await db
    .update(mlUsersTable)
    .set({
      xp: newXp,
      streak: newStreak,
      longestStreak: newLongestStreak,
      lessonsCompleted: newLessonsCompleted,
      lastActiveDate: today,
      level: newLevel,
    })
    .where(eq(mlUsersTable.userId, userId))
    .returning();

  // Check achievements
  const newAchievements: Array<{ id: string; name: string; description: string; emoji: string; unlockedAt: string }> = [];
  const existingAchievements = await db
    .select()
    .from(mlAchievementsTable)
    .where(eq(mlAchievementsTable.userId, userId));
  const earnedIds = new Set(existingAchievements.map((a) => a.achievementId));

  const checks = [
    { id: "first_lesson", name: "First Step!", description: "Completed your first lesson", emoji: "🎓", cond: newLessonsCompleted >= 1 },
    { id: "lessons_5", name: "Getting Started", description: "Completed 5 lessons", emoji: "⭐", cond: newLessonsCompleted >= 5 },
    { id: "lessons_25", name: "On a Roll", description: "Completed 25 lessons", emoji: "🌟", cond: newLessonsCompleted >= 25 },
    { id: "lessons_100", name: "Century Club", description: "Completed 100 lessons", emoji: "💯", cond: newLessonsCompleted >= 100 },
    { id: "streak_3", name: "3-Day Streak", description: "Maintained a 3-day learning streak", emoji: "🔥", cond: newStreak >= 3 },
    { id: "streak_7", name: "Week Warrior", description: "Maintained a 7-day streak", emoji: "🏆", cond: newStreak >= 7 },
    { id: "streak_30", name: "Monthly Master", description: "Maintained a 30-day streak", emoji: "👑", cond: newStreak >= 30 },
    { id: "xp_100", name: "XP Hunter", description: "Earned 100 XP", emoji: "💫", cond: newXp >= 100 },
    { id: "xp_500", name: "Level Up!", description: "Reached intermediate level", emoji: "🚀", cond: newXp >= 500 },
    { id: "xp_2000", name: "Expert", description: "Reached advanced level", emoji: "🎯", cond: newXp >= 2000 },
  ];

  for (const check of checks) {
    if (check.cond && !earnedIds.has(check.id)) {
      const now = new Date().toISOString();
      await db.insert(mlAchievementsTable).values({
        userId,
        achievementId: check.id,
        name: check.name,
        description: check.description,
        emoji: check.emoji,
      });
      newAchievements.push({ id: check.id, name: check.name, description: check.description, emoji: check.emoji, unlockedAt: now });
    }
  }

  res.json({
    user: formatUser(updatedUser),
    xpEarned,
    streakUpdated,
    newAchievements,
    leveledUp,
  });
});

router.get("/microlearn/users/:userId/progress", async (req, res) => {
  const { userId } = req.params;
  const [user] = await db.select().from(mlUsersTable).where(eq(mlUsersTable.userId, userId));

  const progress = await db
    .select()
    .from(mlProgressTable)
    .where(eq(mlProgressTable.userId, userId));

  res.json({
    userId,
    completedLessonIds: progress.map((p) => p.lessonId),
    totalXp: user?.xp ?? 0,
    streak: user?.streak ?? 0,
  });
});

router.get("/microlearn/users/:userId/achievements", async (req, res) => {
  const { userId } = req.params;
  const achievements = await db
    .select()
    .from(mlAchievementsTable)
    .where(eq(mlAchievementsTable.userId, userId))
    .orderBy(mlAchievementsTable.unlockedAt);

  res.json(
    achievements.map((a) => ({
      id: a.achievementId,
      name: a.name,
      description: a.description,
      emoji: a.emoji,
      unlockedAt: a.unlockedAt.toISOString(),
    }))
  );
});

// ── AI ───────────────────────────────────────────────────────────────────────

router.post("/microlearn/ai/generate-lesson", async (req, res) => {
  const { topicId, level } = req.body as { topicId: number; level: string; userId?: string };

  const [topic] = await db.select().from(mlTopicsTable).where(eq(mlTopicsTable.id, topicId));
  if (!topic) {
    res.status(404).json({ error: "Topic not found" });
    return;
  }

  const levelDesc =
    level === "beginner"
      ? "simple language, no jargon, very practical everyday examples"
      : level === "intermediate"
      ? "some technical terms okay, assume basic knowledge, real-world application"
      : "technical depth, nuanced concepts, advanced examples";

  const prompt = `You are an expert micro-lesson creator for the topic "${topic.name}". Create a 45-second lesson for a ${level} learner (${levelDesc}).

Return ONLY valid JSON in this exact format:
{
  "title": "Concise catchy lesson title (max 8 words)",
  "content": "The main lesson content (2-4 engaging paragraphs, 150-200 words total). Make it immediately useful and surprising.",
  "summary": "One-sentence takeaway (max 20 words)",
  "keyPoints": ["Key point 1", "Key point 2", "Key point 3"],
  "quiz": {
    "question": "A clear multiple-choice question testing the lesson",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Why this is correct (1-2 sentences)"
  },
  "xpReward": 15,
  "estimatedSeconds": 45
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  const [newLesson] = await db
    .insert(mlLessonsTable)
    .values({
      topicId,
      title: parsed.title,
      content: parsed.content,
      summary: parsed.summary,
      keyPoints: parsed.keyPoints,
      quiz: parsed.quiz,
      level,
      xpReward: parsed.xpReward ?? 15,
      estimatedSeconds: parsed.estimatedSeconds ?? 45,
      isAiGenerated: true,
    })
    .returning();

  res.json(formatLesson(newLesson, topic));
});

router.post("/microlearn/ai/ask", async (req, res) => {
  const { lessonId, question } = req.body as { lessonId: number; question: string; userId?: string };

  const rows = await db
    .select()
    .from(mlLessonsTable)
    .innerJoin(mlTopicsTable, eq(mlLessonsTable.topicId, mlTopicsTable.id))
    .where(eq(mlLessonsTable.id, lessonId));

  if (rows.length === 0) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  const { ml_lessons: lesson, ml_topics: topic } = rows[0];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const stream = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 512,
    messages: [
      {
        role: "system",
        content: `You are a friendly, expert tutor for the topic "${topic.name}". The student just read this lesson: "${lesson.title}". 
Lesson content: ${lesson.content}
Answer questions concisely (2-3 sentences max). Be encouraging and clear.`,
      },
      { role: "user", content: question },
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatLesson(
  l: typeof mlLessonsTable.$inferSelect,
  t: typeof mlTopicsTable.$inferSelect
) {
  return {
    id: l.id,
    topicId: l.topicId,
    topicName: t.name,
    topicEmoji: t.emoji,
    title: l.title,
    content: l.content,
    summary: l.summary,
    keyPoints: (l.keyPoints as string[]) || [],
    quiz: l.quiz,
    level: l.level,
    xpReward: l.xpReward,
    estimatedSeconds: l.estimatedSeconds,
    isAiGenerated: l.isAiGenerated,
  };
}

function formatUser(u: typeof mlUsersTable.$inferSelect) {
  return {
    userId: u.userId,
    username: u.username,
    level: u.level,
    xp: u.xp,
    streak: u.streak,
    longestStreak: u.longestStreak,
    lessonsCompleted: u.lessonsCompleted,
    lastActiveDate: u.lastActiveDate ?? null,
    joinedAt: u.joinedAt.toISOString(),
  };
}

export default router;
