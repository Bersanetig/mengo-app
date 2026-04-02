import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { lessons } from "@/data/questions";
import { useProfile } from "@/hooks/useProfile";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useMissions } from "@/hooks/useMissions";
import { useAchievements } from "@/hooks/useAchievements";
import { ArrowLeft, Check, X, Zap, Heart } from "lucide-react";
import { toast } from "sonner";

const Quiz = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const lesson = lessons.find((l) => l.id === lessonId);
  const { profile, addXp, loseHeart } = useProfile();
  const { completeLesson, completedCount } = useLessonProgress();
  const { getMissionProgress, updateMissionProgress } = useMissions();
  const { checkAndUnlock } = useAchievements();

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!lesson) {
    navigate("/");
    return null;
  }

  const question = lesson.questions[currentQ];
  const totalQuestions = lesson.questions.length;
  const progress = ((currentQ + (answered ? 1 : 0)) / totalQuestions) * 100;

  const handleSelect = (index: number) => {
    if (answered) return;
    setSelected(index);
  };

  const handleConfirm = async () => {
    if (selected === null) return;

    if (!answered) {
      setAnswered(true);
      const isCorrect = selected === question.correctIndex;

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        setConsecutiveCorrect((c) => {
          const newVal = c + 1;
          // Update mission: sequencia certeira
          const currentSeq = getMissionProgress("sequencia-certeira");
          updateMissionProgress("sequencia-certeira", Math.max(currentSeq, newVal));
          return newVal;
        });
      } else {
        setConsecutiveCorrect(0);
        await loseHeart();
      }
    } else {
      // Move to next question or finish
      if (currentQ < totalQuestions - 1) {
        setCurrentQ((q) => q + 1);
        setSelected(null);
        setAnswered(false);
      } else {
        // Finish quiz
        setFinished(true);
        const score = correctCount;
        const isPerfect = score === totalQuestions;
        const xpEarned = Math.round((score / totalQuestions) * lesson.xp);

        await completeLesson(lesson.id, score);
        await addXp(xpEarned);

        // Update missions
        const estudanteDoDia = getMissionProgress("estudante-do-dia");
        await updateMissionProgress("estudante-do-dia", estudanteDoDia + 1);

        const maratonista = getMissionProgress("maratonista");
        await updateMissionProgress("maratonista", maratonista + 1);

        // Count unique subjects completed
        const newCompletedCount = completedCount + 1;

        // Check achievements
        await checkAndUnlock({
          levelsCompleted: newCompletedCount,
          xp: (profile?.xp ?? 0) + xpEarned,
          streak: profile?.streak ?? 0,
          perfectScore: isPerfect,
          subjectsCompleted: 0, // simplified
        });

        if (isPerfect) {
          toast.success("🎉 Gabaritou! Parabéns!");
        } else {
          toast.success(`+${xpEarned} XP ganhos!`);
        }
      }
    }
  };

  if (finished) {
    const xpEarned = Math.round((correctCount / totalQuestions) * lesson.xp);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
        <div className="w-full max-w-sm text-center">
          <div className="w-24 h-24 bg-card rounded-full flex items-center justify-center mx-auto mb-6 glow-border">
            <span className="text-5xl">{correctCount === totalQuestions ? "🏆" : "🦫"}</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">
            {correctCount === totalQuestions ? "Perfeito!" : "Nível Concluído!"}
          </h1>
          <p className="text-muted-foreground mb-6">
            Você acertou {correctCount} de {totalQuestions} questões
          </p>

          <div className="bg-card rounded-xl p-4 glow-border-subtle mb-6">
            <div className="flex items-center justify-center gap-2">
              <Zap className="w-6 h-6 text-xp" />
              <span className="text-2xl font-bold text-xp">+{xpEarned} XP</span>
            </div>
          </div>

          <button
            onClick={() => navigate("/")}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold glow-border"
          >
            Voltar à Trilha
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: profile?.hearts ?? 5 }).map((_, i) => (
            <Heart key={i} className="w-4 h-4 text-heart fill-heart" />
          ))}
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 px-4 py-6 flex flex-col">
        <p className="text-xs text-muted-foreground mb-1">
          {lesson.subject} • Questão {currentQ + 1}/{totalQuestions}
        </p>
        <h2 className="text-lg font-semibold mb-6">{question.text}</h2>

        <div className="flex flex-col gap-3 flex-1">
          {question.alternatives.map((alt, i) => {
            let borderClass = "border-border";
            if (answered) {
              if (i === question.correctIndex) borderClass = "border-success bg-success/10";
              else if (i === selected) borderClass = "border-destructive bg-destructive/10";
            } else if (i === selected) {
              borderClass = "border-primary bg-primary/10";
            }

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                className={`w-full text-left px-4 py-3 rounded-xl bg-card border-2 ${borderClass} transition-all flex items-center gap-3`}
              >
                <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-semibold shrink-0">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="text-sm">{alt}</span>
                {answered && i === question.correctIndex && (
                  <Check className="w-5 h-5 text-success ml-auto shrink-0" />
                )}
                {answered && i === selected && i !== question.correctIndex && (
                  <X className="w-5 h-5 text-destructive ml-auto shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {answered && (
          <div className={`mt-4 p-4 rounded-xl ${selected === question.correctIndex ? "bg-success/10 border border-success/30" : "bg-destructive/10 border border-destructive/30"}`}>
            <p className="text-sm font-semibold mb-1">
              {selected === question.correctIndex ? "✅ Correto!" : "❌ Incorreto"}
            </p>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {/* Confirm button */}
        <button
          onClick={handleConfirm}
          disabled={selected === null}
          className="mt-4 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-50 glow-border"
        >
          {!answered ? "Confirmar" : currentQ < totalQuestions - 1 ? "Próxima" : "Finalizar"}
        </button>
      </div>
    </div>
  );
};

export default Quiz;
