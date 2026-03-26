import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Bookmark, MessageCircleQuestion, Share2, Flame } from 'lucide-react';
import { QuizCard } from './QuizCard';
import { AskAiSheet } from './AskAiSheet';
import { cn } from '@/lib/utils';
import type { MicrolearnLesson } from '@workspace/api-client-react';

interface LessonCardProps {
  lesson: MicrolearnLesson;
  onComplete: (xp: number) => void;
}

export function LessonCard({ lesson, onComplete }: LessonCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showAiSheet, setShowAiSheet] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleQuizComplete = (isCorrect: boolean) => {
    if (!isCompleted && isCorrect) {
      setIsCompleted(true);
      onComplete(lesson.xpReward);
    }
  };

  return (
    <div className="relative w-full h-[100dvh] snap-start bg-background flex flex-col pt-safe">
      {/* Background Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute -top-[20%] -right-[20%] w-[70%] h-[50%] rounded-full blur-[120px] opacity-20"
          style={{ backgroundColor: `var(--color-${lesson.level === 'advanced' ? 'secondary' : 'primary'})` }}
        />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="relative flex-1 flex">
        {/* Main Content Area - Scrollable internally if content is long, but snaps externally */}
        <div className="flex-1 overflow-y-auto pb-[100px] px-6 pt-12 custom-scrollbar">
          
          <div className="flex items-center gap-3 mb-6">
            <span className="text-4xl bg-white/10 p-3 rounded-2xl border border-white/5 shadow-xl">
              {lesson.topicEmoji}
            </span>
            <div>
              <span className="text-primary font-semibold tracking-wider uppercase text-xs">
                {lesson.topicName}
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border",
                  lesson.level === 'beginner' && "border-green-500/50 text-green-400 bg-green-500/10",
                  lesson.level === 'intermediate' && "border-blue-500/50 text-blue-400 bg-blue-500/10",
                  lesson.level === 'advanced' && "border-secondary/50 text-secondary bg-secondary/10"
                )}>
                  {lesson.level}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border border-amber-500/50 text-amber-400 bg-amber-500/10 flex items-center gap-1">
                  <Flame size={10} /> +{lesson.xpReward} XP
                </span>
              </div>
            </div>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold mb-6 leading-tight text-white">
            {lesson.title}
          </h2>
          
          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-lg text-white/80 leading-relaxed font-medium">
              {lesson.summary}
            </p>
            <div className="my-6 p-5 rounded-2xl bg-white/5 border border-white/10 text-white/90">
              {lesson.content}
            </div>
            
            <h3 className="text-xl font-semibold mt-8 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-primary rounded-full inline-block" />
              Key Takeaways
            </h3>
            <ul className="space-y-3 pl-2">
              {lesson.keyPoints.map((point, i) => (
                <li key={i} className="flex gap-3 text-white/80">
                  <span className="text-primary font-bold">•</span>
                  <span className="leading-snug">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quiz Section at bottom of content */}
          <div className="mt-12 pb-12">
            <QuizCard quiz={lesson.quiz} onComplete={handleQuizComplete} />
          </div>

        </div>

        {/* Right Sidebar Actions */}
        <div className="w-16 flex flex-col justify-end items-center pb-32 pr-2 gap-6 relative z-10">
          
          {/* Profile pic placeholder */}
          <div className="relative w-12 h-12 rounded-full bg-white/10 border-2 border-white mb-4 shadow-[0_0_15px_rgba(255,255,255,0.2)] flex items-center justify-center overflow-hidden">
            <span className="text-2xl">{lesson.topicEmoji}</span>
            <div className="absolute -bottom-2 bg-primary text-[10px] font-bold px-1.5 rounded-full">
              AI
            </div>
          </div>

          <button onClick={() => setIsLiked(!isLiked)} className="flex flex-col items-center gap-1 group">
            <div className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 group-hover:bg-white/10 transition-colors">
              <Heart 
                className={cn("w-6 h-6 transition-all", isLiked ? "fill-secondary text-secondary" : "text-white")} 
              />
            </div>
            <span className="text-[10px] font-medium drop-shadow-md">Like</span>
          </button>

          <button onClick={() => setShowAiSheet(true)} className="flex flex-col items-center gap-1 group">
            <div className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 group-hover:bg-white/10 transition-colors relative">
              <MessageCircleQuestion className="w-6 h-6 text-white" />
              <div className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </div>
            </div>
            <span className="text-[10px] font-medium drop-shadow-md text-primary">Ask AI</span>
          </button>

          <button onClick={() => setIsBookmarked(!isBookmarked)} className="flex flex-col items-center gap-1 group">
            <div className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 group-hover:bg-white/10 transition-colors">
              <Bookmark 
                className={cn("w-6 h-6 transition-all", isBookmarked ? "fill-amber-400 text-amber-400" : "text-white")} 
              />
            </div>
            <span className="text-[10px] font-medium drop-shadow-md">Save</span>
          </button>

          <button className="flex flex-col items-center gap-1 group">
            <div className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 group-hover:bg-white/10 transition-colors">
              <Share2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-[10px] font-medium drop-shadow-md">Share</span>
          </button>

        </div>
      </div>

      <AskAiSheet 
        isOpen={showAiSheet} 
        onClose={() => setShowAiSheet(false)} 
        lessonId={lesson.id}
        topicName={lesson.topicName}
      />
    </div>
  );
}
