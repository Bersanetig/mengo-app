import { ArrowLeft, BookOpen, Target, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { dailyMissions } from "@/data/questions";
import { useMissions } from "@/hooks/useMissions";

const iconMap: Record<string, React.ElementType> = {
  BookOpen,
  Target,
  Flame,
};

const Missions = () => {
  const navigate = useNavigate();
  const { getMissionProgress, isMissionCompleted, completedCount, isLoading } = useMissions();

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => navigate("/")} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Target className="w-5 h-5 text-foreground" />
        <div>
          <h1 className="text-xl font-bold">Missões Diárias</h1>
          <p className="text-sm text-muted-foreground">{completedCount}/{dailyMissions.length} concluídas hoje</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-6">
        {dailyMissions.map((mission) => {
          const Icon = iconMap[mission.icon] || Target;
          const progress = getMissionProgress(mission.id);
          const completed = isMissionCompleted(mission.id);

          return (
            <div key={mission.id} className={`bg-card rounded-xl p-4 glow-border-subtle ${completed ? "opacity-60" : ""}`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${completed ? "bg-success/20" : "bg-muted"}`}>
                  <Icon className={`w-5 h-5 ${completed ? "text-success" : "text-primary"}`} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{mission.title}</h3>
                    <span className="text-sm text-xp font-semibold">
                      {completed ? "✅" : `+${mission.xp} XP`}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{mission.description}</p>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>{progress} / {mission.total}</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${completed ? "bg-success" : "bg-primary"}`}
                        style={{ width: `${(progress / mission.total) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Missions;
