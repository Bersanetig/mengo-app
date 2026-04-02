import { ArrowLeft, Trophy, Flame, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRanking } from "@/hooks/useRanking";
import { useAuth } from "@/contexts/AuthContext";

const medals = ["🥇", "🥈", "🥉"];

const Ranking = () => {
  const navigate = useNavigate();
  const { data: players, isLoading } = useRanking();
  const { user } = useAuth();

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate("/")} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Trophy className="w-5 h-5 text-xp" />
        <h1 className="text-xl font-bold">Ranking Global</h1>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-8">Carregando...</div>
      ) : !players?.length ? (
        <div className="text-center text-muted-foreground py-8">Nenhum jogador ainda</div>
      ) : (
        <div className="flex flex-col gap-3">
          {players.map((player, index) => {
            const isMe = player.user_id === user?.id;
            return (
              <div
                key={player.id}
                className={`bg-card rounded-xl p-4 ${index < 3 ? "glow-border" : "glow-border-subtle"} ${isMe ? "ring-2 ring-primary" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl w-8 text-center">
                    {index < 3 ? medals[index] : <span className="text-sm text-muted-foreground font-bold">#{index + 1}</span>}
                  </span>
                  <div className="flex-1">
                    <h3 className={`font-semibold ${isMe ? "text-primary" : ""}`}>
                      {player.display_name || "Jogador"}
                      {isMe && " (você)"}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-xp" />
                        <span className="text-xs text-xp">{player.xp} XP</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Flame className="w-3 h-3 text-streak" />
                        <span className="text-xs text-streak">{player.streak}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">Nível {player.level}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Ranking;
