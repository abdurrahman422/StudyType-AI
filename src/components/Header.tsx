import React from "react";
import { 
  Sparkles, 
  Flame, 
  Trophy, 
  Sun, 
  Moon, 
  UploadCloud, 
  Award, 
  LayoutDashboard, 
  Trash,
  BookOpen
} from "lucide-react";
import { StudyMaterial, UserStats } from "../types";

interface HeaderProps {
  materials: StudyMaterial[];
  selectedMaterialId: string | null;
  onSelectMaterial: (id: string) => void;
  onDeleteMaterial: (id: string) => void;
  stats: UserStats;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenUpload: () => void;
  onViewStats: () => void;
  onViewBadges: () => void;
  currentView: "study" | "dashboard" | "badges";
  onSetView: (view: "study" | "dashboard" | "badges") => void;
}

export default function Header({
  materials,
  selectedMaterialId,
  onSelectMaterial,
  onDeleteMaterial,
  stats,
  theme,
  onToggleTheme,
  onOpenUpload,
  onViewStats,
  onViewBadges,
  currentView,
  onSetView,
}: HeaderProps) {
  const currentMaterial = materials.find((m) => m.id === selectedMaterialId);

  // Simple calculation for XP current level (e.g. 100 XP per level)
  const currentLevel = Math.floor(stats.xp / 100) + 1;
  const levelProgress = stats.xp % 100;

  return (
    <header className="border-b transition-colors duration-200 bg-white/85 dark:bg-slate-900/85 backdrop-blur-lg border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand Title */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onSetView("study")}>
          <div className="bg-indigo-600 dark:bg-violet-600 text-white p-2 rounded-xl shadow-md shadow-indigo-500/20 dark:shadow-violet-500/20 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-violet-500 dark:from-violet-400 dark:to-fuchsia-400 bg-clip-text text-transparent">
              StudyType AI
            </h1>
            <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 select-none">
              TYPING & COGNITIVE LEARNING
            </p>
          </div>
        </div>

        {/* Content Select and Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {materials.length > 0 && (
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200/50 dark:border-slate-700/50">
              <BookOpen className="w-4 h-4 ml-2 text-slate-500 dark:text-slate-400" />
              <select
                id="material-selector"
                value={selectedMaterialId || ""}
                onChange={(e) => onSelectMaterial(e.target.value)}
                className="bg-transparent text-sm font-sans font-medium text-slate-700 dark:text-slate-200 focus:outline-none pr-8 pl-1 max-w-[180px] md:max-w-[240px] truncate"
              >
                {materials.map((m) => (
                  <option key={m.id} value={m.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                    {m.title}
                  </option>
                ))}
              </select>

              {selectedMaterialId && (
                <button
                  id="delete-material-btn"
                  onClick={() => onDeleteMaterial(selectedMaterialId)}
                  title="Remove this material"
                  className="p-1 hover:text-red-500 text-slate-400 dark:text-slate-500 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  <Trash className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <button
            id="upload-material-btn"
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload notes</span>
          </button>
        </div>

        {/* Gamification Dashboard & Controls */}
        <div className="flex items-center gap-4">
          
          {/* Daily Streak */}
          <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400 font-display select-none" title="Study Streak">
            <Flame className="w-5 h-5 fill-amber-500 dark:fill-amber-400 pulsing-dot" />
            <span className="font-bold text-sm">{stats.streak}d</span>
          </div>

          {/* Level Progression */}
          <div className="flex flex-col items-end select-none hidden sm:flex">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Trophy className="w-3.5 h-3.5 text-yellow-500" />
              <span className="font-mono font-semibold">Lvl {currentLevel}</span>
              <span className="text-slate-400 font-mono">({stats.xp} XP)</span>
            </div>
            <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full transition-all duration-300" 
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>

          {/* Navigation Views */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-700/50 text-xs">
            <button
              id="view-study-tab"
              onClick={() => onSetView("study")}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                currentView === "study"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              Study
            </button>
            <button
              id="view-dashboard-tab"
              onClick={() => onSetView("dashboard")}
              className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                currentView === "dashboard"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <LayoutDashboard className="w-3 h-3" />
              <span>Stats</span>
            </button>
            <button
              id="view-badges-tab"
              onClick={() => onSetView("badges")}
              className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                currentView === "badges"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Award className="w-3 h-3" />
              <span>Badges</span>
            </button>
          </div>

          {/* Dark Mode Toggle */}
          <button
            id="theme-toggler"
            onClick={onToggleTheme}
            className="p-2 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </header>
  );
}
