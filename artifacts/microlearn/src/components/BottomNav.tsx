import { Link, useLocation } from "wouter";
import { Home, Compass, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Feed" },
    { href: "/topics", icon: Compass, label: "Explore" },
    { href: "/generate", icon: Sparkles, label: "AI Magic" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pb-safe bg-background/80 backdrop-blur-xl border-t border-white/10">
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="w-full">
              <div className="flex flex-col items-center justify-center gap-1 group cursor-pointer p-2 rounded-xl transition-all">
                <div className={cn(
                  "relative p-2 rounded-full transition-all duration-300",
                  isActive ? "bg-primary/20 text-primary" : "text-muted-foreground group-hover:text-white"
                )}>
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  {isActive && (
                    <div className="absolute inset-0 rounded-full shadow-[0_0_15px_hsl(var(--primary)/0.5)] opacity-50 blur-sm pointer-events-none" />
                  )}
                </div>
                <span className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
