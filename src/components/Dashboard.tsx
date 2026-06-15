import React from "react";
import { 
  Trophy, 
  Flame, 
  Activity, 
  Clock, 
  Award, 
  CheckCircle2, 
  Lock, 
  User, 
  Zap, 
  TrendingUp, 
  Layout, 
  Keyboard 
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from "recharts";
import { UserStats, TypingStats, AchievementBadge, StudyMaterial } from "../types";

interface DashboardProps {
  stats: UserStats;
  typingHistory: TypingStats[];
  badges: AchievementBadge[];
  materials: StudyMaterial[];
}

export default function Dashboard({
  stats,
  typingHistory,
  badges,
  materials,
}: DashboardProps) {
  // Compute recent typing history
  const recentData = typingHistory.map((h, idx) => ({
    session: idx + 1,
    wpm: h.wpm,
    accuracy: h.accuracy,
    errors: h.errorCount,
  }));

  const overallAvgWpm = typingHistory.length > 0 
    ? Math.round(typingHistory.reduce((sum, curr) => sum + curr.wpm, 0) / typingHistory.length)
    : 0;

  const overallAvgAccuracy = typingHistory.length > 0
    ? Math.round(typingHistory.reduce((sum, curr) => sum + curr.accuracy, 0) / typingHistory.length)
    : 100;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8 select-none">
      
      {/* Title block */}
      <div className="space-y-1">
        <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100">
          Typing Statistics & Cognitive Dashboard
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track your real-time muscle memory and theoretical recall progression.
        </p>
      </div>

      {/* Grid of Key Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* XP Card */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-5 rounded-2xl shadow-lg relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-15">
            <Zap className="w-24 h-24" />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-100">
                Cognitive XP
              </span>
              <span className="bg-indigo-400/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                Lvl {Math.floor(stats.xp / 100) + 1}
              </span>
            </div>
            <div>
              <h3 className="text-3xl font-display font-extrabold">{stats.xp} XP</h3>
              <p className="text-[11px] text-indigo-100 mt-1">
                Leveling up increases overall study score.
              </p>
            </div>
          </div>
        </div>

        {/* Average Speed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono font-bold uppercase tracking-wider">
            <span>AVERAGE SPEED</span>
            <Keyboard className="w-4.5 h-4.5 text-indigo-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-display font-extrabold text-slate-800 dark:text-slate-100">
              {overallAvgWpm || stats.averageWpm} <span className="text-sm font-sans font-medium text-slate-400">WPM</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              Based on {typingHistory.length} practicing turns.
            </p>
          </div>
        </div>

        {/* Accuracy Gauge */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono font-bold uppercase tracking-wider">
            <span>TARGET ACCURACY</span>
            <Activity className="w-4.5 h-4.5 text-emerald-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-display font-extrabold text-slate-800 dark:text-slate-100">
              {overallAvgAccuracy || stats.averageAccuracy}%
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              Precision muscle target is 95%+.
            </p>
          </div>
        </div>

        {/* Study Time */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono font-bold uppercase tracking-wider">
            <span>PRACTICE ROTATION</span>
            <Clock className="w-4.5 h-4.5 text-amber-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-display font-extrabold text-slate-800 dark:text-slate-100">
              {stats.completedTypingCount} <span className="text-sm font-sans font-medium text-slate-400">runs</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              Estimated {Math.round(typingHistory.reduce((sum, h) => sum + h.totalTimeSec, 0) / 60)} minutes typed.
            </p>
          </div>
        </div>

      </div>

      {/* Visual Analytics Charts */}
      {recentData.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: SPEED OVER TIME (WPM) */}
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-indigo-500 font-mono tracking-widest block">
                ANALYSIS PROGRESSION
              </span>
              <h4 className="font-display font-bold text-base text-slate-800 dark:text-slate-200">
                Typing Speed Slope (WPM)
              </h4>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={recentData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:opacity-10" />
                  <XAxis dataKey="session" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} label={{ value: 'WPM', angle: -90, position: 'insideLeft', style: { fill: '#94A3B8', fontSize: 10 } }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', background: '#1E293B', color: '#F1F5F9', border: 'none', fontSize: '11px' }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="wpm" 
                    stroke="#4F46E5" 
                    strokeWidth={3} 
                    dot={{ fill: '#4F46E5', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: ACCURACY OVER TIME */}
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-500 font-mono tracking-widest block">
                PRECISION TRACKING
              </span>
              <h4 className="font-display font-bold text-base text-slate-800 dark:text-slate-200">
                Accuracy Percent Accuracy Curve (%)
              </h4>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={recentData}>
                  <defs>
                    <linearGradient id="gradientAccuracy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:opacity-10" />
                  <XAxis dataKey="session" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis domain={[50, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', background: '#1E293B', color: '#F1F5F9', border: 'none', fontSize: '11px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="accuracy" 
                    stroke="#10B981" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#gradientAccuracy)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      ) : (
        // Empty graph stats notice
        <div className="bg-slate-50 dark:bg-slate-800 p-10 rounded-2xl flex flex-col items-center justify-center text-center gap-3 border border-slate-150 dark:border-slate-800/80">
          <TrendingUp className="w-8 h-8 text-slate-300 dark:text-slate-600 animate-pulse" />
          <h4 className="font-display font-semibold text-sm text-slate-700 dark:text-slate-300">
            Performance graphs are cooking!
          </h4>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            As you complete typing practice loops for extracted class materials, historical metrics charts appear here automatically.
          </p>
        </div>
      )}

      {/* Badge Trophy Cabinet Room */}
      <div className="space-y-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-amber-500 font-mono tracking-widest block">
            ACHIEVEMENT LOGS
          </span>
          <h4 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">
            Gamification Trophy Room
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => (
            <div 
              key={badge.id}
              className={`border p-4.5 rounded-2xl transition flex gap-3.5 items-start ${
                badge.unlocked
                  ? "bg-amber-50/20 border-amber-200/50 dark:bg-amber-950/10 dark:border-amber-900/40 shadow-sm"
                  : "bg-slate-50/50 dark:bg-slate-900/50 border-slate-200/40 dark:border-slate-800/50 opacity-60"
              }`}
            >
              {/* Badge Icon Slot */}
              <div className={`p-3 rounded-xl shrink-0 ${
                badge.unlocked
                  ? "bg-amber-500 text-white shadow-md shadow-amber-500/20 font-bold"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600"
              }`}>
                {badge.unlocked ? <Trophy className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>

              {/* Badge Text Info */}
              <div className="space-y-1">
                <h5 className={`font-sans font-extrabold text-sm ${
                  badge.unlocked ? "text-slate-800 dark:text-slate-150" : "text-slate-500 dark:text-slate-550"
                }`}>
                  {badge.title}
                </h5>
                <p className="text-xs text-slate-400 dark:text-slate-450 leading-relaxed font-sans">
                  {badge.description}
                </p>
                {badge.unlocked && (
                  <span className="text-[9px] font-mono font-bold text-amber-600 dark:text-amber-400 block pt-0.5">
                    UNLOCKED ✓
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
