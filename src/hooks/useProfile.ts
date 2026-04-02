import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: { xp?: number; streak?: number; hearts?: number; level?: number; last_active_date?: string }) => {
      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["ranking"] });
    },
  });

  const addXp = async (amount: number) => {
    if (!profile) return;
    const newXp = profile.xp + amount;
    const newLevel = Math.floor(newXp / 100) + 1;
    const today = new Date().toISOString().split("T")[0];
    const lastActive = profile.last_active_date;
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    
    let newStreak = profile.streak;
    if (lastActive !== today) {
      newStreak = lastActive === yesterday ? profile.streak + 1 : 1;
    }

    await updateProfile.mutateAsync({
      xp: newXp,
      level: newLevel,
      streak: newStreak,
      last_active_date: today,
    });
  };

  const loseHeart = async () => {
    if (!profile || profile.hearts <= 0) return;
    const newHearts = profile.hearts - 1;
    await updateProfile.mutateAsync({ hearts: newHearts });
    if (newHearts === 0) {
      localStorage.setItem("hearts_depleted_at", Date.now().toString());
    }
  };

  const resetProgress = async () => {
    await updateProfile.mutateAsync({ xp: 0, streak: 0, hearts: 5, level: 1, last_active_date: null as any });
    localStorage.removeItem("hearts_depleted_at");
    // Also delete lesson progress
    await supabase.from("lesson_progress").delete().eq("user_id", user!.id);
    await supabase.from("daily_mission_progress").delete().eq("user_id", user!.id);
    await supabase.from("user_achievements").delete().eq("user_id", user!.id);
    queryClient.invalidateQueries();
  };

  const HEARTS_COOLDOWN_MS = 5 * 60 * 60 * 1000;

  useEffect(() => {
    if (profile && profile.hearts === 0) {
      const depletedAt = localStorage.getItem("hearts_depleted_at");
      if (depletedAt) {
        const timePassed = Date.now() - parseInt(depletedAt, 10);
        if (timePassed >= HEARTS_COOLDOWN_MS) {
          updateProfile.mutate({ hearts: 5 });
          localStorage.removeItem("hearts_depleted_at");
        }
      } else {
        localStorage.setItem("hearts_depleted_at", Date.now().toString());
      }
    }
  }, [profile?.hearts]);

  const getHeartsRemainingTime = () => {
    if (!profile || profile.hearts > 0) return null;
    const depletedAt = localStorage.getItem("hearts_depleted_at");
    if (!depletedAt) return null;
    const timePassed = Date.now() - parseInt(depletedAt, 10);
    const remaining = HEARTS_COOLDOWN_MS - timePassed;
    return remaining > 0 ? remaining : 0;
  };

  return { profile, isLoading, addXp, loseHeart, updateProfile, resetProgress, getHeartsRemainingTime };
};
