import { Flame, Zap, Heart } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { ThemeToggle } from "./ThemeToggle";

const TopBar = () => {
  const { profile } = useProfile();

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-background sticky top-0 z-50">
      <img src="/Fixei.png" alt="Fixei" className="h-20 w-auto object-contain" />
      <div className="flex items-center gap-3 text-sm">
        <div className="flex items-center gap-1">
          <Flame className="w-4 h-4 text-streak" />
          <span className="font-semibold">{profile?.streak ?? 0}</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap className="w-4 h-4 text-xp" />
          <span className="font-semibold">{profile?.xp ?? 0}</span>
          <span className="text-muted-foreground text-xs">XP</span>
        </div>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: profile?.hearts ?? 5 }).map((_, i) => (
            <Heart key={i} className="w-4 h-4 text-heart fill-heart" />
          ))}
          {Array.from({ length: 5 - (profile?.hearts ?? 5) }).map((_, i) => (
            <Heart key={`empty-${i}`} className="w-4 h-4 text-heart/40" />
          ))}
        </div>
        <ThemeToggle />
      </div>
    </div>
  );
};

export default TopBar;
