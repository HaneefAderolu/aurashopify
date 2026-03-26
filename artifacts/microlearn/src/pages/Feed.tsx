import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { Sparkles, Flame, Loader2 } from 'lucide-react';
import { useListMicrolearnLessons, useCompleteMicrolearnLesson } from '@workspace/api-client-react';
import { useUserState } from '@/hooks/use-user-state';
import { BottomNav } from '@/components/BottomNav';
import { LessonCard } from '@/components/LessonCard';
import { useToast } from '@/hooks/use-toast';

export default function Feed() {
  const [, setLocation] = useLocation();
  const { userId, user, isLoading: userLoading, needsOnboarding } = useUserState();
  const { toast } = useToast();
  
  const { data: lessons, isLoading: lessonsLoading } = useListMicrolearnLessons({
    level: user?.level || 'beginner'
  }, {
    query: {
      enabled: !!user,
    }
  });

  const completeMutation = useCompleteMicrolearnLesson();

  useEffect(() => {
    if (needsOnboarding) {
      setLocation('/onboard');
    }
  }, [needsOnboarding, setLocation]);

  if (userLoading || lessonsLoading || !lessons) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-white space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <h2 className="font-display font-semibold text-xl text-glow animate-pulse">Curating your feed...</h2>
      </div>
    );
  }

  const handleLessonComplete = async (lessonId: number, xpReward: number) => {
    if (!userId) return;
    try {
      const res = await completeMutation.mutateAsync({ userId, lessonId });
      
      toast({
        title: "Lesson Complete! 🎉",
        description: `You earned ${xpReward} XP.`,
        duration: 3000,
      });

      if (res.streakUpdated) {
        toast({
          title: "Streak Kept Alive! 🔥",
          description: `You are on a ${res.user.streak} day streak!`,
          duration: 4000,
        });
      }

      if (res.leveledUp) {
        toast({
          title: "Level Up! 🌟",
          description: `You are now a ${res.user.level}!`,
          variant: "default",
          duration: 5000,
        });
      }

      // Automatically handle showing achievements if any
      res.newAchievements.forEach(ach => {
        toast({
          title: `Achievement Unlocked: ${ach.emoji}`,
          description: ach.name,
          duration: 5000,
        });
      });

    } catch (e) {
      console.error("Failed to complete lesson", e);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Top Header Overlay */}
      <div className="fixed top-0 left-0 right-0 z-40 p-4 pt-safe flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <h1 className="font-display font-bold text-2xl text-white text-glow pointer-events-auto">MicroLearn</h1>
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 pointer-events-auto">
          <Flame className="w-4 h-4 text-orange-500" />
          <span className="font-bold text-sm text-white">{user?.streak || 0}</span>
        </div>
      </div>

      {/* Vertical Feed */}
      <div className="snap-y-mandatory h-[100dvh] w-full relative">
        {lessons.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center">
            <Sparkles className="w-16 h-16 text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">You're all caught up!</h2>
            <p className="text-muted-foreground">Go to the Explore tab to generate a new AI lesson.</p>
          </div>
        ) : (
          lessons.map((lesson) => (
            <LessonCard 
              key={lesson.id} 
              lesson={lesson} 
              onComplete={(xp) => handleLessonComplete(lesson.id, xp)} 
            />
          ))
        )}
      </div>

      <BottomNav />
    </div>
  );
}
