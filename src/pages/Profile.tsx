import { ArrowLeft, Settings, Zap, Flame, Heart, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { useLessonProgress } from "@/hooks/useLessonProgress";

const Profile = () => {
  const navigate = useNavigate();
  const { profile, isLoading } = useProfile();
  const { completedCount } = useLessonProgress();

  if (isLoading || !profile) {
    return <div className="pt-4 text-center text-muted-foreground">Carregando...</div>;
  }

  const xpForNextLevel = profile.level * 100;
  const xpProgress = ((profile.xp % 100) / 100) * 100;

  return (
    <div className="pt-4">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate("/")} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button onClick={() => navigate("/configuracoes")} className="text-muted-foreground">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 bg-card rounded-full flex items-center justify-center mb-3">
          <span className="text-5xl">🦫</span>
        </div>
        <h2 className="text-lg font-bold mb-1">{profile.display_name}</h2>
        <span className="px-4 py-1 rounded-full bg-card text-sm font-medium glow-border-subtle">
          Nível {profile.level}
        </span>
      </div>

      {/* Level progress */}
      <div className="bg-card rounded-xl p-4 glow-border-subtle mb-4">
        <div className="flex justify-between mb-2">
          <span className="font-semibold text-sm">Progresso de Nível</span>
          <span className="text-sm text-muted-foreground">{profile.xp % 100} / 100 XP</span>
        </div>
        <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${xpProgress}%` }} />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card rounded-xl p-4 glow-border-subtle">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-5 h-5 text-xp" />
            <span className="text-sm text-muted-foreground">XP Total</span>
          </div>
          <span className="text-2xl font-bold">{profile.xp}</span>
        </div>
        <div className="bg-card rounded-xl p-4 glow-border-subtle">
          <div className="flex items-center gap-2 mb-1">
            <Flame className="w-5 h-5 text-streak" />
            <span className="text-sm text-muted-foreground">Streak</span>
          </div>
          <span className="text-2xl font-bold">{profile.streak} dias</span>
        </div>
        <div className="bg-card rounded-xl p-4 glow-border-subtle">
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-5 h-5 text-success" />
            <span className="text-sm text-muted-foreground">Níveis concluídos</span>
          </div>
          <span className="text-2xl font-bold">{completedCount}</span>
        </div>
        <div className="bg-card rounded-xl p-4 glow-border-subtle">
          <div className="flex items-center gap-2 mb-1">
            <Heart className="w-5 h-5 text-heart" />
            <span className="text-sm text-muted-foreground">Vidas</span>
          </div>
          <span className="text-2xl font-bold">{profile.hearts}/5</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;
