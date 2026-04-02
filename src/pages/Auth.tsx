import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Zap, BookOpen, Trophy, Heart, ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

const slides = [
  {
    image: "/logo.png",
    title: "Bem-vindo ao Fixei!",
    subtitle: "Seu app de estudos para o ENEM",
    description: "Aprenda de forma divertida com questões interativas e trilhas de aprendizado personalizadas.",
    icon: Sparkles,
    color: "from-purple-500 to-violet-600",
  },
  {
    image: "/img1.png",
    title: "Ganhe XP e suba de nível",
    subtitle: "Estude jogando",
    description: "Complete lições, acumule pontos de experiência e desbloqueie conquistas enquanto se prepara.",
    icon: Trophy,
    color: "from-amber-500 to-orange-600",
  },
  {
    image: "/img2.png",
    title: "Mais de 100 questões",
    subtitle: "Conteúdo de verdade",
    description: "Questões de Matemática, Física, Química, Biologia, História, Geografia e muito mais!",
    icon: BookOpen,
    color: "from-emerald-500 to-teal-600",
  },
];

const Auth = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showLogin, setShowLogin] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"left" | "right">("left");
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error("Email ou senha incorretos");
      } else {
        navigate("/");
      }
    } else {
      if (!displayName.trim()) {
        toast.error("Digite seu nome");
        setLoading(false);
        return;
      }
      const { error } = await signUp(email, password, displayName);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Conta criada! Verifique seu email.");
        setIsLogin(true);
      }
    }
    setLoading(false);
  };

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setSlideDirection("left");
      setCurrentSlide(currentSlide + 1);
    } else {
      setShowLogin(true);
    }
  };

  const goToSlide = (index: number) => {
    setSlideDirection(index > currentSlide ? "left" : "right");
    setCurrentSlide(index);
  };

  // ─── ONBOARDING SCREEN ───
  if (!showLogin) {
    const slide = slides[currentSlide];
    const SlideIcon = slide.icon;

    return (
      <div className="min-h-screen flex flex-col bg-background overflow-hidden">
        {/* Skip button */}
        <div className="flex justify-end p-4">
          <button
            onClick={() => setShowLogin(true)}
            className="text-muted-foreground text-sm font-medium hover:text-foreground transition-colors px-3 py-1 rounded-lg"
          >
            Pular
          </button>
        </div>

        {/* Slide Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <div key={`slide-${currentSlide}`} className="flex flex-col items-center">
            {/* Image with glow */}
            <div className="relative mb-8">
              <div className={`absolute inset-0 bg-gradient-to-br ${slide.color} rounded-full blur-3xl opacity-20 scale-150`} />
              <img
                src={slide.image}
                alt={slide.title}
                className="relative w-44 h-44 object-contain animate-slide-in drop-shadow-[0_20px_40px_rgba(0,0,0,0.3)]"
              />
            </div>

            {/* Badge */}
            <div
              className={`animate-slide-in flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r ${slide.color} text-white text-xs font-bold uppercase tracking-wider mb-4`}
            >
              <SlideIcon className="w-3.5 h-3.5" />
              {slide.subtitle}
            </div>

            {/* Title */}
            <h1 className="animate-slide-in text-3xl font-extrabold text-foreground text-center mb-3 leading-tight">
              {slide.title}
            </h1>

            {/* Description */}
            <p className="animate-slide-in-delayed text-muted-foreground text-center text-base max-w-xs leading-relaxed">
              {slide.description}
            </p>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="pb-10 px-8 flex flex-col items-center gap-6">
          {/* Dots */}
          <div className="flex gap-2.5">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  index === currentSlide
                    ? "w-8 bg-primary"
                    : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={nextSlide}
            className="w-full max-w-sm py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform border-b-4 border-primary/70 shadow-[0_0_30px_hsl(var(--primary)/0.3)]"
          >
            {currentSlide === slides.length - 1 ? (
              <>
                <Zap className="w-5 h-5" />
                Começar agora
              </>
            ) : (
              <>
                Próximo
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // ─── LOGIN / SIGNUP SCREEN ───
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 animate-slide-in">
          <img src="/Fixei.png" alt="Fixei" className="h-16 w-auto object-contain mb-2" />
          <div className="flex items-center gap-2 mt-2">
            <Heart className="w-4 h-4 text-heart fill-heart" />
            <p className="text-muted-foreground text-sm">
              {isLogin ? "Que bom ter você de volta!" : "Crie sua conta gratuita"}
            </p>
            <Heart className="w-4 h-4 text-heart fill-heart" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Seu nome"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            required
            minLength={6}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform border-b-4 border-primary/70 shadow-[0_0_30px_hsl(var(--primary)/0.3)]"
          >
            <Zap className="w-5 h-5" />
            {loading ? "Carregando..." : isLogin ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <button
          onClick={() => setIsLogin(!isLogin)}
          className="w-full text-center mt-6 text-sm text-muted-foreground"
        >
          {isLogin ? "Não tem conta? " : "Já tem conta? "}
          <span className="text-primary font-semibold">
            {isLogin ? "Criar conta" : "Fazer login"}
          </span>
        </button>

        {/* Back to onboarding */}
        <button
          onClick={() => { setShowLogin(false); setCurrentSlide(0); }}
          className="w-full text-center mt-2 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
        >
          ← Ver apresentação novamente
        </button>
      </div>
    </div>
  );
};

export default Auth;
