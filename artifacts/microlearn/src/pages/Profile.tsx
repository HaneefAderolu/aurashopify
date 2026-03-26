import { useUserState } from '@/hooks/use-user-state';
import { useGetMicrolearnAchievements, useGetMicrolearnProgress } from '@workspace/api-client-react';
import { Flame, Trophy, Star, Target, LogOut } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

export default function Profile() {
  const { user, userId, logout } = useUserState();
  const [, setLocation] = useLocation();

  const { data: achievements } = useGetMicrolearnAchievements(userId || '', {
    query: { enabled: !!userId }
  });

  const { data: progress } = useGetMicrolearnProgress(userId || '', {
    query: { enabled: !!userId }
  });

  if (!user) return null;

  // Calculate level progress (Simplified logic based on standard XP thresholds)
  const getLevelInfo = (xp: number) => {
    if (xp < 500) return { current: xp, max: 500, label: 'Beginner' };
    if (xp < 2000) return { current: xp - 500, max: 1500, label: 'Intermediate' };
    return { current: xp - 2000, max: 5000, label: 'Advanced' }; // Arbitrary max for advanced
  };

  const levelInfo = getLevelInfo(user.xp);
  const progressPercent = (levelInfo.current / levelInfo.max) * 100;

  const handleLogout = () => {
    logout();
    setLocation('/onboard');
  };

  return (
    <div className="min-h-screen bg-background pb-24 pt-safe px-6">
      <div className="py-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-1">Profile</h1>
          <p className="text-muted-foreground">@{user.username}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={handleLogout}>
          <LogOut className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>

      {/* Avatar & Level Card */}
      <div className="bg-card/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6 relative overflow-hidden flex flex-col items-center text-center">
        {/* Decorative background circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[60px]" />
        
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-black/50 border-4 border-primary p-2 flex items-center justify-center relative z-10">
            <img 
              src={`${import.meta.env.BASE_URL}images/level-up.png`} 
              alt="Level" 
              className="w-full h-full object-contain"
            />
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider border-2 border-background z-20 whitespace-nowrap">
            Lvl. {levelInfo.label}
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mt-2">{user.xp} XP</h2>
        
        <div className="w-full mt-6">
          <div className="flex justify-between text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
            <span>{levelInfo.current}</span>
            <span>Next Level: {levelInfo.max}</span>
          </div>
          <Progress value={progressPercent} className="h-4" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-card/50 border border-white/10 rounded-3xl p-5 flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center mb-1">
            <Flame className="w-6 h-6" />
          </div>
          <span className="text-3xl font-display font-bold text-white">{user.streak}</span>
          <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Day Streak</span>
        </div>
        <div className="bg-card/50 border border-white/10 rounded-3xl p-5 flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center mb-1">
            <Target className="w-6 h-6" />
          </div>
          <span className="text-3xl font-display font-bold text-white">{user.lessonsCompleted}</span>
          <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Completed</span>
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h3 className="text-xl font-bold flex items-center gap-2 mb-4 text-white">
          <Trophy className="text-secondary w-6 h-6" /> Achievements
        </h3>
        
        {achievements && achievements.length > 0 ? (
          <div className="grid grid-cols-1 gap-3">
            {achievements.map((ach) => (
              <div key={ach.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                <div className="text-4xl bg-black/40 p-3 rounded-2xl border border-white/5 shadow-inner">
                  {ach.emoji}
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg">{ach.name}</h4>
                  <p className="text-sm text-muted-foreground">{ach.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 bg-white/5 border border-white/10 rounded-3xl border-dashed">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground font-medium">Keep learning to unlock achievements!</p>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
