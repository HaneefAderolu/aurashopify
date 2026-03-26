import { db, mlTopicsTable, mlLessonsTable } from "@workspace/db";

const topics = [
  { name: "Coding", slug: "coding", emoji: "💻", description: "Programming concepts, algorithms, and dev tools", color: "#6366f1" },
  { name: "Finance", slug: "finance", emoji: "💰", description: "Personal finance, investing, and money management", color: "#10b981" },
  { name: "Career", slug: "career", emoji: "🚀", description: "Job skills, leadership, and professional growth", color: "#f59e0b" },
  { name: "Science", slug: "science", emoji: "🧪", description: "Physics, biology, chemistry, and the natural world", color: "#3b82f6" },
  { name: "History", slug: "history", emoji: "📚", description: "World history, civilizations, and key events", color: "#8b5cf6" },
  { name: "Marketing", slug: "marketing", emoji: "📱", description: "Digital marketing, branding, and growth strategies", color: "#ec4899" },
];

const lessons = [
  // Coding - Beginner
  {
    topicSlug: "coding",
    title: "What Is a Variable?",
    content: "A variable is like a labeled box where you store information in a computer program. Imagine you're packing for a trip. You might have a box labeled 'clothes' and another labeled 'toiletries.' In programming, variables work the same way.\n\nYou give the variable a name (the label) and store some data in it. For example: `age = 25` or `name = 'Alex'`. The computer remembers that data and lets you use it later.\n\nVariables can hold different types of data: numbers, text (called strings), or true/false values (called booleans). The beauty is you can change what's inside the box at any time — that's why it's called a *variable*.",
    summary: "Variables are named storage containers for data in your program.",
    keyPoints: ["Variables store data under a name", "Types include numbers, text, and booleans", "You can change a variable's value any time"],
    quiz: { question: "What is a variable in programming?", options: ["A type of error", "A named storage container for data", "A loop that repeats code", "A function that returns values"], correctIndex: 1, explanation: "A variable is a named container that stores data. You can think of it like a labeled box that holds a value." },
    level: "beginner", xpReward: 10, estimatedSeconds: 40,
  },
  {
    topicSlug: "coding",
    title: "What Is a Function?",
    content: "Functions are reusable blocks of code that perform a specific task. Think of them like recipes: you write the recipe once and can use it as many times as you need.\n\nFor example, you might write a function called `greet()` that prints 'Hello!' Every time you call `greet()`, it performs that action. Functions save you from writing the same code over and over.\n\nFunctions can also accept inputs (called parameters) and return outputs. A function `add(a, b)` might take two numbers and return their sum. This makes functions incredibly powerful building blocks for any program.",
    summary: "Functions are reusable code blocks that perform specific tasks.",
    keyPoints: ["Functions are reusable blocks of code", "They can accept inputs (parameters)", "They can return output values"],
    quiz: { question: "Why do we use functions in programming?", options: ["To make code slower", "To avoid rewriting the same code repeatedly", "To confuse other programmers", "To add more lines of code"], correctIndex: 1, explanation: "Functions let you write code once and reuse it many times, making programs shorter and easier to maintain." },
    level: "beginner", xpReward: 10, estimatedSeconds: 40,
  },
  // Coding - Intermediate
  {
    topicSlug: "coding",
    title: "Big O Notation Explained",
    content: "Big O notation describes how an algorithm's performance scales as input grows. It answers: 'If I double the data, how much longer does this take?'\n\nO(1) is constant time — it takes the same time no matter how much data you have, like looking up a value in a dictionary by key.\n\nO(n) is linear — double the data, double the time. Like finding a name in an unsorted list. O(n²) is quadratic — double the data, quadruple the time. Nested loops are often O(n²).\n\nThe goal is to write algorithms with better (lower) Big O complexity. This is the difference between code that handles 1 million records in a second vs. one that would take years.",
    summary: "Big O notation describes how algorithm performance scales with data size.",
    keyPoints: ["O(1) = constant time", "O(n) = linear time (scales with data)", "Lower Big O = better performance at scale"],
    quiz: { question: "An algorithm that doubles in time when data doubles is called:", options: ["O(1) — constant", "O(log n) — logarithmic", "O(n) — linear", "O(n²) — quadratic"], correctIndex: 2, explanation: "O(n) linear time means the algorithm's time grows proportionally with the size of the input." },
    level: "intermediate", xpReward: 15, estimatedSeconds: 50,
  },
  // Finance - Beginner
  {
    topicSlug: "finance",
    title: "The 50/30/20 Budget Rule",
    content: "The 50/30/20 rule is one of the simplest budgeting methods ever created, and it actually works. Here's the breakdown of your after-tax income:\n\n**50% for Needs:** Rent, groceries, utilities, minimum debt payments — things you can't live without.\n\n**30% for Wants:** Dining out, Netflix, hobbies, gym membership — the things that make life enjoyable but aren't essential.\n\n**20% for Savings & Debt:** Emergency fund, retirement contributions, paying off credit cards beyond the minimum.\n\nIf you earn $4,000/month after taxes: $2,000 for needs, $1,200 for wants, $800 for savings. The simplicity is the power — it gives you permission to enjoy life while building financial security.",
    summary: "Split income: 50% needs, 30% wants, 20% savings and debt.",
    keyPoints: ["50% for essential needs", "30% for lifestyle wants", "20% for savings and extra debt payment"],
    quiz: { question: "According to the 50/30/20 rule, what percentage goes to savings?", options: ["10%", "20%", "30%", "50%"], correctIndex: 1, explanation: "The 20% allocation covers savings, investments, and extra debt payments beyond minimums." },
    level: "beginner", xpReward: 10, estimatedSeconds: 45,
  },
  {
    topicSlug: "finance",
    title: "Compound Interest: The 8th Wonder",
    content: "Einstein allegedly called compound interest the 8th wonder of the world — and for good reason. It's interest earned on interest, creating an exponential growth effect.\n\nHere's the magic: If you invest $10,000 at 8% annual return, after year 1 you have $10,800. But year 2, you earn 8% on $10,800 — not just the original $10,000. After 30 years, you'd have $100,627. Without compounding, you'd have just $34,000.\n\nThe Rule of 72 is a shortcut: divide 72 by your annual return to find how many years to double your money. At 8% return: 72 ÷ 8 = 9 years to double. Start early — time is the biggest factor in compound growth.",
    summary: "Compound interest earns interest on interest, creating exponential wealth growth over time.",
    keyPoints: ["Interest earned on previous interest", "The Rule of 72: 72 ÷ rate = years to double", "Starting early dramatically increases outcomes"],
    quiz: { question: "Using the Rule of 72, at 9% annual return, how long to double your money?", options: ["4 years", "8 years", "12 years", "18 years"], correctIndex: 1, explanation: "72 ÷ 9 = 8 years. The Rule of 72 estimates how long an investment takes to double at a given return rate." },
    level: "beginner", xpReward: 12, estimatedSeconds: 50,
  },
  // Finance - Intermediate
  {
    topicSlug: "finance",
    title: "Index Funds vs. Stock Picking",
    content: "Here's a fact that surprises most people: about 90% of actively managed funds underperform simple index funds over 20-year periods. This isn't an opinion — it's consistently demonstrated data.\n\nAn index fund simply tracks a market index like the S&P 500, which contains the 500 largest US companies. When you buy it, you own a tiny slice of all 500. You can't 'beat the market' because you ARE the market.\n\nStock picking (choosing individual stocks) is appealing — we've all heard stories of someone buying Apple in 2004. But most stock pickers lose to the index when you account for their time, fees, and emotional trading decisions.\n\nThe simple, boring answer? A low-cost index fund (like Vanguard's VOO) is likely the best investment most people can make.",
    summary: "Index funds consistently outperform most active stock pickers over the long term.",
    keyPoints: ["90% of active funds underperform index funds long-term", "Index funds own a slice of the whole market", "Lower fees mean more money stays with you"],
    quiz: { question: "What does an S&P 500 index fund track?", options: ["The top 500 global companies", "The 500 largest US companies", "500 random stocks", "Technology companies only"], correctIndex: 1, explanation: "The S&P 500 tracks the 500 largest publicly traded companies in the United States by market capitalization." },
    level: "intermediate", xpReward: 15, estimatedSeconds: 55,
  },
  // Career - Beginner
  {
    topicSlug: "career",
    title: "How to Write a Cold Email That Gets Replies",
    content: "Most cold emails fail for one reason: they're about the sender, not the recipient. A great cold email is laser-focused on what's relevant to them.\n\n**The formula:** Subject line that's specific and intriguing. Opening line that references something specific about them (their work, a podcast they did, a company milestone). One sentence about you — only what's relevant. A clear, single ask that's easy to say yes to.\n\n**Example:** 'Hi Sarah, I loved your post on remote team culture last week — the 'async-first' principle really stuck with me. I'm a product designer who's worked on similar distributed team tools at [Company]. Would you be open to a 20-minute call to share your experience? Totally understand if you're busy.'\n\nKeep it under 100 words. The shorter the email, the more likely it gets read and replied to.",
    summary: "Great cold emails are short, specific, and focused on the recipient.",
    keyPoints: ["Reference something specific about them", "Make your ask clear and easy to accept", "Keep it under 100 words"],
    quiz: { question: "What is the biggest mistake in most cold emails?", options: ["Being too short", "Focusing on what you want instead of the recipient", "Using formal language", "Sending at the wrong time"], correctIndex: 1, explanation: "Most cold emails fail because they lead with the sender's needs. Effective cold emails focus on what's relevant to the recipient." },
    level: "beginner", xpReward: 10, estimatedSeconds: 45,
  },
  // Science - Beginner
  {
    topicSlug: "science",
    title: "Why Does the Sky Look Blue?",
    content: "The sky is blue because of a phenomenon called Rayleigh scattering — and understanding it completely changes how you see light.\n\nSunlight looks white but contains all colors of the rainbow. Each color is a different wavelength: red light has long waves, blue light has short waves. When sunlight enters Earth's atmosphere, it collides with gas molecules.\n\nShort waves (blue) scatter in all directions far more than long waves (red). So when you look anywhere in the sky, scattered blue light reaches your eyes — the sky looks blue everywhere.\n\nAt sunset, sunlight travels through much more atmosphere to reach you, so most blue is scattered away before arrival. Only the long red and orange waves survive the journey — that's why sunsets are red and orange.",
    summary: "Blue light scatters more than other colors in our atmosphere, making the sky appear blue.",
    keyPoints: ["Sunlight contains all colors", "Blue light scatters more due to shorter wavelength", "Sunsets are red because blue light scatters away first"],
    quiz: { question: "Why does the sky appear blue?", options: ["The ocean reflects blue light upward", "Blue light scatters more in the atmosphere", "Clouds filter out other colors", "The sun emits mostly blue light"], correctIndex: 1, explanation: "Rayleigh scattering causes short-wavelength blue light to scatter in all directions, making the sky appear blue from any direction you look." },
    level: "beginner", xpReward: 10, estimatedSeconds: 40,
  },
  // Marketing - Intermediate
  {
    topicSlug: "marketing",
    title: "The Psychology of Viral Content",
    content: "Jonah Berger's research on viral content identified 6 key ingredients in his STEPPS framework. Two dominate all others.\n\n**Social Currency:** People share things that make them look good. That's why 'I found this hidden gem' posts spread — sharing it elevates the sharer's status.\n\n**Emotion:** High-arousal emotions drive sharing — awe, excitement, amusement, anger. Low-arousal emotions like contentment and sadness don't drive sharing nearly as much. This is why outrage spreads so fast online.\n\nThe other four: Triggers (what cues remind people of your product), Public visibility, Practical value (useful info), and Stories (narratives that carry the message).\n\nTo make content viral: ask yourself 'Does sharing this make the person look good?' and 'Does this create a strong emotional reaction?'",
    summary: "Viral content spreads when it gives social currency and triggers high-arousal emotions.",
    keyPoints: ["Social currency = content that makes sharers look good", "High-arousal emotions (awe, amusement, anger) drive sharing", "STEPPS: Social Currency, Triggers, Emotion, Public, Practical, Stories"],
    quiz: { question: "Which emotion is MOST likely to make content go viral?", options: ["Contentment", "Sadness", "Awe and excitement", "Boredom"], correctIndex: 2, explanation: "High-arousal emotions like awe, excitement, and amusement drive sharing behavior. Low-arousal emotions like contentment rarely motivate action." },
    level: "intermediate", xpReward: 15, estimatedSeconds: 50,
  },
  // History
  {
    topicSlug: "history",
    title: "Why Rome Really Fell",
    content: "The fall of Rome is often presented as a dramatic moment — barbarians breaching the gates in 476 AD. But historians know the truth is far more interesting: Rome didn't fall in a day. It decayed over centuries, and its causes look eerily familiar today.\n\n**Economic collapse:** Rome debased its currency by adding less silver to coins, causing inflation. Citizens and soldiers lost faith in money. Sound familiar?\n\n**Political instability:** In the 3rd century AD alone, Rome had 26 emperors in 50 years. Constant leadership upheaval prevented long-term planning.\n\n**Overexpansion:** The empire grew too large to defend or administer effectively. Maintaining borders consumed enormous resources.\n\nThe Eastern Roman Empire (Byzantium) survived another 1,000 years after Rome's western fall in 476 — proving geography and governance matter as much as military might.",
    summary: "Rome fell due to economic collapse, political instability, and overexpansion — not just barbarian invasion.",
    keyPoints: ["Currency debasement caused runaway inflation", "26 emperors in 50 years created political chaos", "The Eastern Empire survived 1,000 more years"],
    quiz: { question: "In the 3rd century AD, how many Roman emperors ruled in just 50 years?", options: ["5", "12", "26", "50"], correctIndex: 2, explanation: "The Crisis of the Third Century (235-284 AD) saw approximately 26 emperors in roughly 50 years, causing massive political instability." },
    level: "beginner", xpReward: 10, estimatedSeconds: 50,
  },
];

async function seedMicrolearn() {
  console.log("Seeding MicroLearn topics and lessons...");

  const existingTopics = await db.select().from(mlTopicsTable);
  if (existingTopics.length > 0) {
    console.log("MicroLearn already seeded, skipping.");
    process.exit(0);
  }

  const insertedTopics = await db.insert(mlTopicsTable).values(topics).returning();
  const topicMap = new Map(insertedTopics.map((t) => [t.slug, t.id]));

  const lessonsToInsert = lessons.map((l) => ({
    topicId: topicMap.get(l.topicSlug)!,
    title: l.title,
    content: l.content,
    summary: l.summary,
    keyPoints: l.keyPoints,
    quiz: l.quiz,
    level: l.level,
    xpReward: l.xpReward,
    estimatedSeconds: l.estimatedSeconds,
    isAiGenerated: false,
  }));

  await db.insert(mlLessonsTable).values(lessonsToInsert as any);

  console.log(`Seeded ${insertedTopics.length} topics and ${lessonsToInsert.length} lessons.`);
  process.exit(0);
}

seedMicrolearn().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
