import { ArrowLeft, Moon, Volume2, RotateCcw, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "sonner";

const SettingsPage = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { resetProgress } = useProfile();
  const [darkMode, setDarkMode] = useState(true);
  const [sounds, setSounds] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  const handleReset = async () => {
    if (confirm("Tem certeza? Isso apagará todo seu progresso!")) {
      await resetProgress();
      toast.success("Progresso resetado!");
    }
  };

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate("/perfil")} className="text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">Configurações</h1>
      </div>

      <div className="flex flex-col gap-3">
        {/* Theme toggle */}
        <div className="bg-card rounded-xl p-4 glow-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Moon className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-semibold text-sm">Tema</h3>
              <p className="text-xs text-muted-foreground">Modo escuro</p>
            </div>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`w-12 h-7 rounded-full transition-colors relative ${darkMode ? "bg-primary" : "bg-muted"}`}
          >
            <div className={`w-5 h-5 rounded-full bg-foreground absolute top-1 transition-transform ${darkMode ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </div>

        {/* Sounds toggle */}
        <div className="bg-card rounded-xl p-4 glow-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-semibold text-sm">Sons do app</h3>
              <p className="text-xs text-muted-foreground">{sounds ? "Ativado" : "Desativado"}</p>
            </div>
          </div>
          <button
            onClick={() => setSounds(!sounds)}
            className={`w-12 h-7 rounded-full transition-colors relative ${sounds ? "bg-primary" : "bg-muted"}`}
          >
            <div className={`w-5 h-5 rounded-full bg-foreground absolute top-1 transition-transform ${sounds ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </div>

        {/* Reset progress */}
        <div className="bg-card rounded-xl p-4 glow-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-streak" />
            <div>
              <h3 className="font-semibold text-sm">Resetar progresso</h3>
              <p className="text-xs text-muted-foreground">Apaga XP, níveis e streak</p>
            </div>
          </div>
          <button onClick={handleReset} className="px-3 py-1.5 rounded-lg border border-streak text-streak text-sm font-medium">
            Resetar
          </button>
        </div>

        {/* Logout */}
        <div className="bg-card rounded-xl p-4 glow-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5 text-muted-foreground" />
            <div>
              <h3 className="font-semibold text-sm">Sair da conta</h3>
              <p className="text-xs text-muted-foreground">Você precisará fazer login novamente</p>
            </div>
          </div>
          <button onClick={handleLogout} className="px-3 py-1.5 rounded-lg border border-primary text-primary text-sm font-medium">
            Sair
          </button>
        </div>
      </div>

      <div className="text-center mt-8 text-sm text-muted-foreground">
        <p>Fixei v1.0</p>
        <p>Feito com 🦫 para o ENEM</p>
      </div>
    </div>
  );
};

export default SettingsPage;
