import React from "react";
import { 
  CheckCircle2, 
  Circle, 
  FileText, 
  BookOpen, 
  ChevronRight,
  Clock,
  Sparkles
} from "lucide-react";
import { Topic, StudyMaterial } from "../types";

interface LeftPanelProps {
  material: StudyMaterial | null;
  selectedTopicId: string | null;
  onSelectTopic: (topicId: string) => void;
  completedTopics: Record<string, boolean>; // map of topicId -> completed boolean
}

export default function LeftPanel({
  material,
  selectedTopicId,
  onSelectTopic,
  completedTopics,
}: LeftPanelProps) {
  if (!material) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 min-h-[400px]">
        <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-full mb-3">
          <BookOpen className="w-8 h-8" />
        </div>
        <h4 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200">
          No Study Module
        </h4>
        <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
          Upload some lecture PDFs or pasted notes to extract topic tracks.
        </p>
      </div>
    );
  }

  const topicsCount = material.topics.length;
  const completedCount = material.topics.filter(t => completedTopics[t.id]).length;
  const progressPercent = topicsCount > 0 ? Math.round((completedCount / topicsCount) * 100) : 0;

  return (
    <div className="h-full flex flex-col bg-slate-50/50 dark:bg-slate-900/30 border-r border-slate-200 dark:border-slate-800">
      
      {/* Material Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2 select-none">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          <span>Active Material</span>
        </div>
        <h2 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 line-clamp-2" title={material.title}>
          {material.title}
        </h2>
        
        {/* Course Progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Progress ({completedCount}/{topicsCount})</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Topics List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        <div className="px-2 py-1.5 text-xs font-mono font-bold text-slate-400 uppercase tracking-widest select-none">
          EXTRACTED TOPICS ({material.topics.length})
        </div>

        {material.topics.map((topic, index) => {
          const isSelected = topic.id === selectedTopicId;
          const isCompleted = !!completedTopics[topic.id];

          return (
            <button
              key={topic.id}
              id={`topic-btn-${topic.id}`}
              onClick={() => onSelectTopic(topic.id)}
              className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer flex items-start gap-2.5 border group ${
                isSelected
                  ? "bg-white dark:bg-slate-800 border-indigo-200 dark:border-violet-800 shadow-md shadow-slate-100 dark:shadow-none text-indigo-600 dark:text-indigo-400"
                  : "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 border-transparent text-slate-600/90 dark:text-slate-350"
              }`}
            >
              {/* Checkmark Status Indicator */}
              <div className="mt-0.5" id={`status-indicator-${topic.id}`}>
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 fill-emerald-500/10" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 group-hover:text-slate-500 shrink-0" />
                )}
              </div>

              {/* Topic Information */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 select-none">
                    TOPIC 0{index + 1}
                  </span>
                </div>
                <h3 className={`font-sans font-semibold text-xs leading-tight transition ${
                  isSelected ? "text-slate-900 dark:text-slate-100 font-bold" : "text-slate-700 dark:text-slate-300"
                }`}>
                  {topic.name}
                </h3>
                <p className="text-[10px] text-slate-400 truncate mt-1">
                  {topic.shortSummary}
                </p>
              </div>

              <ChevronRight className={`w-4 h-4 mt-1 transition-transform pl-0.5 shrink-0 ${
                isSelected ? "translate-x-0.5 text-indigo-500" : "text-transparent group-hover:text-slate-450"
              }`} />
            </button>
          );
        })}
      </div>

    </div>
  );
}
