import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import confetti from 'canvas-confetti';
import { cn } from '@/lib/utils';
import type { MicrolearnQuiz } from '@workspace/api-client-react';

interface QuizCardProps {
  quiz: MicrolearnQuiz;
  onComplete: (isCorrect: boolean) => void;
}

export function QuizCard({ quiz, onComplete }: QuizCardProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const isCorrect = selectedIndex === quiz.correctIndex;

  const handleSelect = (idx: number) => {
    if (isSubmitted) return;
    setSelectedIndex(idx);
  };

  const handleSubmit = () => {
    if (selectedIndex === null) return;
    setIsSubmitted(true);
    
    if (selectedIndex === quiz.correctIndex) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#00f0ff', '#ff0055', '#ffffff']
      });
    }
    
    // Call onComplete after a short delay so user sees explanation
    setTimeout(() => {
      onComplete(selectedIndex === quiz.correctIndex);
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-card/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-primary w-5 h-5" />
        <h3 className="font-display font-semibold text-lg text-foreground">Knowledge Check</h3>
      </div>
      
      <p className="text-foreground/90 mb-6 font-medium leading-relaxed">
        {quiz.question}
      </p>

      <div className="space-y-3 mb-6">
        {quiz.options.map((option, idx) => {
          const isSelected = selectedIndex === idx;
          const showAsCorrect = isSubmitted && idx === quiz.correctIndex;
          const showAsWrong = isSubmitted && isSelected && !isCorrect;

          return (
            <button
              key={idx}
              disabled={isSubmitted}
              onClick={() => handleSelect(idx)}
              className={cn(
                "w-full text-left p-4 rounded-xl border-2 transition-all duration-300 font-medium flex justify-between items-center",
                !isSubmitted && !isSelected && "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20",
                !isSubmitted && isSelected && "border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,240,255,0.2)]",
                showAsCorrect && "border-green-500 bg-green-500/20 text-green-100",
                showAsWrong && "border-destructive bg-destructive/20 text-red-100"
              )}
            >
              <span>{option}</span>
              {showAsCorrect && <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />}
              {showAsWrong && <XCircle className="w-5 h-5 text-destructive shrink-0" />}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {!isSubmitted ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Button 
              className="w-full" 
              disabled={selectedIndex === null}
              onClick={handleSubmit}
            >
              Check Answer
            </Button>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            className="rounded-xl bg-white/5 p-4 border border-white/10"
          >
            <p className={cn("font-bold mb-2", isCorrect ? "text-green-400" : "text-secondary")}>
              {isCorrect ? "Nailed it! 🎯" : "Not quite! 💡"}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {quiz.explanation}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
