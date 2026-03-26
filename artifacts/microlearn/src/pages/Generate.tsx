import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Cpu, Globe, Rocket, Zap, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGenerateAiLesson, useListMicrolearnTopics } from '@workspace/api-client-react';
import { useUserState } from '@/hooks/use-user-state';
import { BottomNav } from '@/components/BottomNav';
import { cn } from '@/lib/utils';

export default function Generate() {
  const [, setLocation] = useLocation();
  const { user } = useUserState();
  const { data: topics } = useListMicrolearnTopics();
  const generateMutation = useGenerateAiLesson();
  
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!selectedTopic || !user) return;
    
    try {
      const lesson = await generateMutation.mutateAsync({
        data: {
          topicId: selectedTopic,
          level: user.level,
          userId: user.userId
        }
      });
      // Navigate to home feed which will now fetch the new lesson at top
      setLocation('/');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 pt-safe relative overflow-hidden">
      {/* Background Effect */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] opacity-50 mix-blend-screen" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] opacity-50 mix-blend-screen" />
      </div>

      <div className="relative z-10 px-6 pt-8 max-w-md mx-auto h-full flex flex-col">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-xl">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-display font-bold text-white mb-3">AI Magic</h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Choose a topic and our AI will generate a personalized micro-lesson tailored to your {user?.level} skill level.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 flex-1">
          {topics?.map((topic) => (
            <button
              key={topic.id}
              onClick={() => setSelectedTopic(topic.id)}
              className={cn(
                "p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-3 transition-all duration-300",
                selectedTopic === topic.id 
                  ? "border-primary bg-primary/10 shadow-[0_0_20px_hsl(var(--primary)/0.2)] scale-105" 
                  : "border-white/10 bg-card/50 hover:bg-white/5 hover:border-white/20"
              )}
            >
              <span className="text-4xl">{topic.emoji}</span>
              <span className="font-semibold text-white">{topic.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 mb-6">
          <Button
            size="lg"
            className="w-full h-16 rounded-2xl text-xl shadow-[0_0_30px_hsl(var(--primary)/0.4)] hover:shadow-[0_0_40px_hsl(var(--primary)/0.6)]"
            disabled={!selectedTopic || generateMutation.isPending}
            onClick={handleGenerate}
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="mr-2 w-6 h-6 animate-spin" />
                Crafting Lesson...
              </>
            ) : (
              <>
                <Zap className="mr-2 w-6 h-6" />
                Generate Now
              </>
            )}
          </Button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
