import { useListMicrolearnTopics } from '@workspace/api-client-react';
import { Compass } from 'lucide-react';
import { BottomNav } from '@/components/BottomNav';
import { Link } from 'wouter';

export default function Topics() {
  const { data: topics, isLoading } = useListMicrolearnTopics();

  return (
    <div className="min-h-screen bg-background pb-24 pt-safe px-6">
      <div className="py-8">
        <h1 className="text-3xl font-display font-bold flex items-center gap-3 mb-2 text-white">
          <Compass className="text-primary" /> Explore
        </h1>
        <p className="text-muted-foreground">Dive into different universes of knowledge.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-32 bg-white/5 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics?.map((topic) => (
            <Link key={topic.id} href="/" className="block">
              <div 
                className="relative overflow-hidden p-6 rounded-3xl border border-white/10 flex items-center gap-6 group hover:border-primary/50 transition-all duration-500"
                style={{
                  background: `linear-gradient(135deg, hsl(var(--card)) 0%, ${topic.color}20 100%)`
                }}
              >
                <div className="text-5xl group-hover:scale-110 transition-transform duration-500">
                  {topic.emoji}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">
                    {topic.name}
                  </h3>
                  <p className="text-sm text-white/60 mb-2">{topic.description}</p>
                  <p className="text-xs font-semibold text-primary/80 uppercase tracking-wider">
                    {topic.lessonCount} Lessons
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
