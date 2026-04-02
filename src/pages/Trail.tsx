import { Check, Lock, Zap, FileText, BookOpen, Beaker, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { lessons } from "@/data/questions";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "sonner";

const iconMap: Record<string, React.ElementType> = {
  math: Zap,
  text: FileText,
  history: BookOpen,
  science: Beaker,
  geography: Globe,
};

const Trail = () => {
  const navigate = useNavigate();
  const { getLessonStatus, isLoading } = useLessonProgress();
  const { profile, getHeartsRemainingTime } = useProfile();

  const remainingTime = getHeartsRemainingTime();
  const isHeartBlocked = profile?.hearts === 0 && (remainingTime === null || remainingTime > 0);

  return (
    <div className="flex flex-col items-center pt-6">
      {/* Mascot */}
      <img src="/logo.png" alt="Logo" className="w-28 h-28 object-contain mb-4" />

      {/* Speech bubble */}
      <div className="bg-card rounded-2xl px-5 py-3 mb-10 glow-border-subtle">
        <p className="text-sm text-center">Tá esperando o quê? O ENEM não espera.</p>
      </div>

      {/* Lessons path per Section */}
      <div className="w-full flex flex-col items-center pb-12">
        {[1, 2].map((sectionIndex) => {
          const sectionLessons = lessons.filter(l => l.section === sectionIndex);
          if (sectionLessons.length === 0) return null;

          const sectionColor = sectionIndex === 1 ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground";
          const sectionTitle = sectionIndex === 1 ? "O Básico" : "Intermediário";

          return (
            <div key={sectionIndex} className="w-full max-w-md flex flex-col items-center mb-16">
              {/* Section Header */}
              <div className="sticky top-[100px] z-40 w-full px-4 mb-10 transition-all duration-300">
                <div className={`w-full ${sectionColor} p-4 rounded-2xl shadow-xl border-b-4 border-black/20 flex items-center justify-between`}>
                  <div>
                    <h2 className="text-xl font-bold uppercase tracking-tight">Sessão {sectionIndex}</h2>
                    <p className="text-sm font-semibold opacity-90">{sectionTitle}</p>
                  </div>
                  <BookOpen className="w-8 h-8 opacity-50" />
                </div>
              </div>

              {/* Lessons Path */}
              <div className="relative flex flex-col items-center gap-12 w-full">
                {sectionLessons.map((lesson, localIndex) => {
                  const globalIndex = lessons.findIndex(l => l.id === lesson.id);
                  const status = getLessonStatus(lesson.id, globalIndex);
                  const Icon = iconMap[lesson.icon] || FileText;

                  // Calcula o desvio horizontal para criar o efeito de "cobra"
                  const offset = Math.sin(localIndex * 0.6) * 70;

                  const isAvailable = status === "available";
                  const isCompleted = status === "completed";
                  const isLocked = status === "locked";

                  return (
                    <div
                      key={lesson.id}
                      className="relative flex flex-col items-center justify-center w-full"
                    >
                      <div
                        className="relative flex flex-col items-center"
                        style={{ transform: `translateX(${offset}px)` }}
                      >

                        {/* Tooltip 'Começar' para a lição atual */}
                        {isAvailable && (
                          <div className="absolute -top-12 animate-bounce z-10 w-max">
                            <div className="bg-card px-4 py-2 rounded-xl text-primary font-bold text-sm border-2 border-primary shadow-[0_0_15px_hsl(var(--primary)/0.3)] relative">
                              COMEÇAR
                              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-card border-b-2 border-r-2 border-primary rotate-45" />
                            </div>
                          </div>
                        )}

                        {/* Botão da lição com efeito 3D */}
                        <button
                          disabled={isLocked}
                          onClick={() => {
                            if (isAvailable) {
                              if (isHeartBlocked) {
                                const remaining = remainingTime ?? (5 * 60 * 60 * 1000);
                                const hours = Math.floor(remaining / (1000 * 60 * 60));
                                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                                toast.error(`Sem corações! Volte em ${hours}h e ${minutes}m.`);
                              } else {
                                navigate(`/quiz/${lesson.id}`);
                              }
                            }
                          }}
                          className={`relative z-0 w-[72px] h-[72px] rounded-full flex items-center justify-center transition-transform active:scale-95 border-x-[3px] border-t-[3px] border-b-[8px] ${isCompleted
                              ? "bg-primary border-primary hover:bg-primary/90 text-primary-foreground border-b-black/30"
                              : isAvailable
                                ? "bg-card border-primary text-primary shadow-[0_0_20px_hsl(var(--glow-purple)/0.4)] animate-pulse-glow"
                                : "bg-muted border-muted-foreground/20 text-muted-foreground"
                            }`}
                        >
                          {isCompleted ? (
                            <Check className="w-8 h-8" />
                          ) : isAvailable ? (
                            <Icon className="w-8 h-8 text-primary" />
                          ) : (
                            <Lock className="w-7 h-7 opacity-50" />
                          )}
                        </button>

                        {/* Título da lição embaixo */}
                        <div className="absolute -bottom-8 w-32 flex flex-col items-center">
                          <span className={`text-xs font-bold text-center ${isLocked ? 'text-muted-foreground/50' : 'text-foreground'}`}>
                            {lesson.title}
                          </span>
                          {isCompleted && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Zap className="w-3 h-3 text-xp" />
                              <span className="text-[10px] font-bold text-xp">+{lesson.xp}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Trail;
