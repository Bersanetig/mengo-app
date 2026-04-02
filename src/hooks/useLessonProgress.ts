import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { lessons } from "@/data/questions";

export const useLessonProgress = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: progressList, isLoading } = useQuery({
    queryKey: ["lesson_progress", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_progress")
        .select("*")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const getLessonStatus = (lessonId: string, index: number) => {
    if (!progressList) {
      return index === 0 ? "available" : "locked";
    }
    const progress = progressList.find((p) => p.lesson_id === lessonId);
    if (progress) return progress.status;

    // First lesson is always available
    if (index === 0) return "available";

    // Available if previous lesson is completed
    const prevLesson = lessons[index - 1];
    const prevProgress = progressList.find((p) => p.lesson_id === prevLesson.id);
    if (prevProgress?.status === "completed") return "available";

    return "locked";
  };

  const completeLesson = async (lessonId: string, score: number) => {
    const { error } = await supabase.from("lesson_progress").upsert(
      {
        user_id: user!.id,
        lesson_id: lessonId,
        status: "completed",
        score,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,lesson_id" }
    );
    if (error) throw error;

    // Unlock next lesson
    const currentIndex = lessons.findIndex((l) => l.id === lessonId);
    if (currentIndex < lessons.length - 1) {
      const nextLesson = lessons[currentIndex + 1];
      const existingNext = progressList?.find((p) => p.lesson_id === nextLesson.id);
      if (!existingNext) {
        await supabase.from("lesson_progress").upsert(
          {
            user_id: user!.id,
            lesson_id: nextLesson.id,
            status: "available",
          },
          { onConflict: "user_id,lesson_id" }
        );
      }
    }

    queryClient.invalidateQueries({ queryKey: ["lesson_progress", user?.id] });
  };

  const completedCount = progressList?.filter((p) => p.status === "completed").length ?? 0;

  return { progressList, isLoading, getLessonStatus, completeLesson, completedCount };
};
