import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { dailyMissions } from "@/data/questions";

export const useMissions = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];

  const { data: missionProgress, isLoading } = useQuery({
    queryKey: ["daily_missions", user?.id, today],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_mission_progress")
        .select("*")
        .eq("user_id", user!.id)
        .eq("date", today);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const getMissionProgress = (missionId: string) => {
    return missionProgress?.find((m) => m.mission_id === missionId)?.progress ?? 0;
  };

  const isMissionCompleted = (missionId: string) => {
    return missionProgress?.find((m) => m.mission_id === missionId)?.completed ?? false;
  };

  const updateMissionProgress = async (missionId: string, newProgress: number) => {
    const mission = dailyMissions.find((m) => m.id === missionId);
    if (!mission) return;

    const completed = newProgress >= mission.total;

    await supabase.from("daily_mission_progress").upsert(
      {
        user_id: user!.id,
        mission_id: missionId,
        progress: Math.min(newProgress, mission.total),
        completed,
        date: today,
      },
      { onConflict: "user_id,mission_id,date" }
    );

    queryClient.invalidateQueries({ queryKey: ["daily_missions", user?.id, today] });
  };

  const completedCount = missionProgress?.filter((m) => m.completed).length ?? 0;

  return { missionProgress, isLoading, getMissionProgress, isMissionCompleted, updateMissionProgress, completedCount };
};
