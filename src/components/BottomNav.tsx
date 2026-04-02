import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Target, Trophy, BarChart3, User } from "lucide-react";

const tabs = [
  { path: "/", label: "Trilha", icon: BookOpen },
  { path: "/missoes", label: "Missões", icon: Target },
  { path: "/conquistas", label: "Conquistas", icon: Trophy },
  { path: "/ranking", label: "Ranking", icon: BarChart3 },
  { path: "/perfil", label: "Perfil", icon: User },
];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50">
      <div className="flex justify-around items-center py-2 max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
