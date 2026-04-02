import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { achievements } from "@/data/questions";

export const useAchievements = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: unlockedList, isLoading } = useQuery({
    queryKey: ["achievements", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_achievements")
        .select("*")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const isUnlocked = (achievementId: string) => {
    return unlockedList?.some((a) => a.achievement_id === achievementId) ?? false;
  };

  const checkAndUnlock = async (stats: { levelsCompleted: number; xp: number; streak: number; perfectScore: boolean; subjectsCompleted: number }) => {
    for (const achievement of achievements) {
      if (isUnlocked(achievement.id)) continue;

      let earned = false;
      switch (achievement.condition.type) {
        case "levels_completed":
          earned = stats.levelsCompleted >= achievement.condition.count;
          break;
        case "xp_total":
          earned = stats.xp >= achievement.condition.count;
          break;
        case "streak":
          earned = stats.streak >= achievement.condition.count;
          break;
        case "perfect_score":
          earned = stats.perfectScore;
          break;
        case "subjects_completed":
          earned = stats.subjectsCompleted >= achievement.condition.count;
          break;
      }

      if (earned) {
        await supabase.from("user_achievements").insert({
          user_id: user!.id,
          achievement_id: achievement.id,
        });
      }
    }

    queryClient.invalidateQueries({ queryKey: ["achievements", user?.id] });
  };

  const unlockedCount = unlockedList?.length ?? 0;

  return { unlockedList, isLoading, isUnlocked, checkAndUnlock, unlockedCount };
};
