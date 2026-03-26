import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, BrainCircuit, Rocket, Target } from 'lucide-react';
import { useUserState } from '@/hooks/use-user-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { UpdateMicrolearnUserRequestLevel } from '@workspace/api-client-react';

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { createInitialUser } = useUserState();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [level, setLevel] = useState<UpdateMicrolearnUserRequestLevel>("beginner");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const levels = [
    { id: "beginner" as const, title: "Curious Beginner", icon: Rocket, desc: "Starting from scratch" },
    { id: "intermediate" as const, title: "Building Skills", icon: Target, desc: "Know the basics, want more" },
    { id: "advanced" as const, title: "Deep Diver", icon: BrainCircuit, desc: "Looking for advanced concepts" }
  ];

  const handleNext = async () => {
    if (step === 1 && username.trim().length > 2) {
      setStep(2);
    } else if (step === 2) {
      setIsSubmitting(true);
      try {
        // Pass username and level in one call to avoid state sync issues
        await createInitialUser(username, level);
        setLocation('/');
      } catch (e) {
        console.error("Failed to onboard", e);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-6 overflow-hidden">
      {/* Background Image/Glow */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/dark-mesh.png`} 
          alt="Abstract mesh" 
          className="w-full h-full object-cover opacity-30 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-primary/20 rounded-3xl mx-auto flex items-center justify-center border border-primary/30 shadow-[0_0_30px_hsl(var(--primary)/0.3)]">
                  <Sparkles className="w-10 h-10 text-primary" />
                </div>
                <h1 className="text-4xl font-bold font-display text-white text-glow">MicroLearn AI</h1>
                <p className="text-muted-foreground text-lg">Scroll. Learn. Grow.</p>
              </div>

              <div className="space-y-4 bg-card/50 backdrop-blur-xl p-6 rounded-3xl border border-white/10">
                <label className="text-sm font-medium text-white/80 uppercase tracking-wider">Choose your handle</label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="@learning_ninja"
                  className="h-14 text-lg bg-black/40 border-white/10 rounded-2xl focus:ring-primary focus:border-primary placeholder:text-white/20"
                />
                <Button 
                  className="w-full h-14 rounded-2xl text-lg mt-4 group" 
                  disabled={username.trim().length < 3}
                  onClick={handleNext}
                >
                  Continue
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold font-display text-white">How deep do we dive?</h2>
                <p className="text-muted-foreground">AI will adapt your lessons based on this.</p>
              </div>

              <div className="space-y-4">
                {levels.map((l) => {
                  const Icon = l.icon;
                  const isSelected = level === l.id;
                  return (
                    <button
                      key={l.id}
                      onClick={() => setLevel(l.id)}
                      className={cn(
                        "w-full flex items-center gap-4 p-5 rounded-3xl border-2 transition-all duration-300 text-left",
                        isSelected 
                          ? "border-primary bg-primary/10 shadow-[0_0_20px_hsl(var(--primary)/0.2)]" 
                          : "border-white/10 bg-card/40 backdrop-blur-sm hover:bg-white/5 hover:border-white/20"
                      )}
                    >
                      <div className={cn(
                        "p-3 rounded-2xl",
                        isSelected ? "bg-primary text-primary-foreground" : "bg-white/10 text-white"
                      )}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className={cn("font-bold text-lg", isSelected ? "text-primary" : "text-white")}>{l.title}</h3>
                        <p className="text-muted-foreground text-sm">{l.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Button 
                className="w-full h-14 rounded-2xl text-lg group" 
                onClick={handleNext}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Generating Universe..." : "Start Learning"}
                {!isSubmitting && <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
