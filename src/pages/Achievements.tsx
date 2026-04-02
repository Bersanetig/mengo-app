import { ArrowLeft, Lock, Trophy, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { achievements } from "@/data/questions";
import { useAchievements } from "@/hooks/useAchievements";

const categories = ["Todas", "Comum", "Raro", "Épico", "Lendário"];

const rarityColors: Record<string, string> = {
  Comum: "border-muted-foreground text-muted-foreground",
  Raro: "border-primary text-primary",
  "Épico": "border-accent text-accent",
  "Lendário": "border-xp text-xp",
};

const Achievements = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("Todas");
  const { isUnlocked, unlockedCount } = useAchievements();

  const filtered = activeCategory === "Todas"
    ? achievements
    : achievements.filter((a) => a.rarity === activeCategory);

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => navigate("/")} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Trophy className="w-5 h-5 text-foreground" />
        <div>
          <h1 className="text-xl font-bold">Conquistas</h1>
          <p className="text-sm text-muted-foreground">{unlockedCount} de {achievements.length} desbloqueadas</p>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-4">
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(unlockedCount / achievements.length) * 100}%` }} />
      </div>

      {/* Achievements list */}
      <div className="flex flex-col gap-3 mt-4">
        {filtered.map((achievement) => {
          const unlocked = isUnlocked(achievement.id);
          return (
            <div key={achievement.id} className={`bg-card rounded-xl p-4 glow-border-subtle ${!unlocked ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${unlocked ? "bg-success/20" : "bg-muted"}`}>
                  {unlocked ? (
                    <Check className="w-5 h-5 text-success" />
                  ) : (
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{achievement.title}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${rarityColors[achievement.rarity] || ""}`}>
                      {achievement.rarity}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{achievement.description}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm text-xp font-semibold">+{achievement.xp}</span>
                  <p className="text-xs text-muted-foreground">XP</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Achievements;
