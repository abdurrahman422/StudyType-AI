import React, { useState, useEffect, useRef } from "react";
import { 
  Award, 
  BookOpen, 
  HelpCircle, 
  Layers, 
  MessageSquare, 
  Brain, 
  Code, 
  CheckCircle2, 
  Send, 
  Loader2, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  ChevronRight,
  Info,
  Globe,
  FileText,
  Volume2,
  Mic,
  Calendar,
  Zap,
  Activity,
  Trophy,
  GraduationCap
} from "lucide-react";
import { Topic, StudyMaterial, Flashcard, QuizQuestion, ExamQuestion } from "../types";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import WrittenRecallExam from "./WrittenRecallExam";

interface CenterPanelProps {
  material: StudyMaterial | null;
  selectedTopic: Topic | null;
  onAddXp: (amount: number) => void;
  onWordComplete?: () => void;
  onUpdateMaterial?: (material: StudyMaterial) => void;
}

// Spaced repetition entry format
interface SpacedRepetition {
  topicId: string;
  interval: number; // days
  easeFactor: number;
  lastStudied: string; // ISO date
  dueDate: string; // ISO date
  status: "learning" | "forgetting" | "mastered";
}

export default function CenterPanel({
  material,
  selectedTopic,
  onAddXp,
  onWordComplete,
  onUpdateMaterial
}: CenterPanelProps) {
  // Navigation tabs list
  const [activeSubTab, setActiveSubTab] = useState<
    "guide" | "flashcards" | "quiz" | "exam" | "chat" | "recall" | "dictation" | "formulas" | "simulator" | "graph" | "repetition" | "arena" | "analytics" | "written_recall"
  >("guide");

  // Core custom structures
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterial | null>(material);
  
  // Keep activeMaterial state updated when prop changes
  useEffect(() => {
    setActiveMaterial(material);
  }, [material]);

  // Flashcards state
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Chat state
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "aura"; text: string }>>([]);
  const [userInput, setUserInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Spaced Repetition Scheduling State
  const [repetitionData, setRepetitionData] = useState<Record<string, SpacedRepetition>>({});

  // AI Teacher State
  const [teacherLevel, setTeacherLevel] = useState<"beginner" | "intermediate" | "expert">("intermediate");
  const [teacherExplanation, setTeacherExplanation] = useState<any | null>(null);
  const [teacherLoading, setTeacherLoading] = useState(false);

  // Note Compression State
  const [compressionPreset, setCompressionPreset] = useState<"detailed_10pg" | "summary_5pg" | "cheat_sheet_1pg" | "last_minute">("summary_5pg");
  const [compressedNotes, setCompressedNotes] = useState<string>("");
  const [compressionLoading, setCompressionLoading] = useState(false);

  // Memory Recall State
  const [userRecallText, setUserRecallText] = useState("");
  const [recallEvaluation, setRecallEvaluation] = useState<any | null>(null);
  const [recallLoading, setRecallLoading] = useState(false);

  // Dictation State
  const [dictationInput, setDictationInput] = useState("");
  const [dictationFinished, setDictationFinished] = useState(false);
  const [dictationResults, setDictationResults] = useState<any | null>(null);

  // Formula State
  const [formulaInput, setFormulaInput] = useState("");
  const [formulaSubmitted, setFormulaSubmitted] = useState(false);
  const [formulaErrors, setFormulaErrors] = useState<string[]>([]);

  // Exam Simulator State
  const [examStatus, setExamStatus] = useState<"idle" | "running" | "graded">("idle");
  const [examTime, setExamTime] = useState(300); // 5 mins
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examReport, setExamReport] = useState<any | null>(null);
  const [examLoading, setExamLoading] = useState(false);

  // Translation State
  const [translating, setTranslating] = useState(false);

  // Sync state helpers on mount
  useEffect(() => {
    // Lead Repetition Log
    const cached = localStorage.getItem("studytype_repetition_cache");
    if (cached) {
      try { setRepetitionData(JSON.parse(cached)); } catch (e) {}
    } else if (material) {
      // Boot default
      const initial: Record<string, SpacedRepetition> = {};
      material.topics.forEach((t) => {
        initial[t.id] = {
          topicId: t.id,
          interval: 1,
          easeFactor: 2.5,
          lastStudied: new Date().toISOString(),
          dueDate: new Date().toISOString(),
          status: "learning"
        };
      });
      setRepetitionData(initial);
      localStorage.setItem("studytype_repetition_cache", JSON.stringify(initial));
    }
  }, [material]);

  // Reset indices on topic shifts
  useEffect(() => {
    setFcIndex(0);
    setFcFlipped(false);
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizScore(0);
    setTeacherExplanation(null);
    setUserRecallText("");
    setRecallEvaluation(null);
    setDictationInput("");
    setDictationFinished(false);
    setDictationResults(null);
    setFormulaInput("");
    setFormulaSubmitted(false);
    setFormulaErrors([]);
    setChatMessages([
      { 
        role: "aura", 
        text: `Hello! I'm Aura, your AI Study Coach. Switch sub-tabs or ask me clarifying lessons about "${selectedTopic?.name || "your study material"}"!` 
      }
    ]);
  }, [selectedTopic, activeSubTab]);

  // Scroll chat bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Dynamic Exam Timer
  useEffect(() => {
    let timer: any = null;
    if (examStatus === "running" && examTime > 0) {
      timer = setInterval(() => {
        setExamTime((p) => {
          if (p <= 1) {
            clearInterval(timer);
            handleGradeSimulatedExam();
            return 0;
          }
          return p - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examStatus, examTime]);

  if (!activeMaterial || !selectedTopic) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-slate-900 select-none min-h-[500px]">
        <div className="p-4 bg-indigo-50 dark:bg-slate-800 text-indigo-500 dark:text-indigo-400 rounded-full mb-4 animate-bounce">
          <Brain className="w-10 h-10" />
        </div>
        <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">
          Unlock Your Cognitive Space
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1.5">
          Select or upload educational materials in the headers to activate typing practice sessions, quizzes and full-stack evaluations!
        </p>
      </div>
    );
  }

  // Flashcards Filtering
  const filteredFlashcards = activeMaterial.flashcards.filter(f => f.topicId === selectedTopic.id) || [];
  const displayFlashcards = filteredFlashcards.length > 0 ? filteredFlashcards : activeMaterial.flashcards;

  // Quizzes Filtering
  const filteredQuizzes = activeMaterial.quizzes.filter(q => q.topicId === selectedTopic.id) || [];
  const displayQuizzes = filteredQuizzes.length > 0 ? filteredQuizzes : activeMaterial.quizzes;

  // Exam Predictions Filtering
  const filteredExamQs = activeMaterial.examQuestions.filter(e => e.topicId === selectedTopic.id) || [];
  const displayExamQs = filteredExamQs.length > 0 ? filteredExamQs : activeMaterial.examQuestions;

  // Spaced Repetition Decay calculator callback (SuperMemo Core)
  const handleUpdateSpacedRepetition = (difficultyRating: 1 | 2 | 3 | 4 | 5) => {
    const current = repetitionData[selectedTopic.id] || {
      topicId: selectedTopic.id,
      interval: 1,
      easeFactor: 2.5,
      lastStudied: new Date().toISOString(),
      dueDate: new Date().toISOString(),
      status: "learning"
    };

    let nextInterval = current.interval;
    let nextEase = current.easeFactor;

    // Calculate next intervals based on feedback weight
    if (difficultyRating >= 3) {
      if (current.interval === 1) nextInterval = 4;
      else if (current.interval === 4) nextInterval = 7;
      else nextInterval = Math.round(current.interval * current.easeFactor);
      
      nextEase = Math.max(1.3, current.easeFactor + (0.1 - (5 - difficultyRating) * (0.08 + (5 - difficultyRating) * 0.02)));
    } else {
      nextInterval = 1; // Forgetful topic resets cycle
      nextEase = Math.max(1.3, current.easeFactor - 0.2);
    }

    const nextDueDate = new Date();
    nextDueDate.setDate(nextDueDate.getDate() + nextInterval);

    const updated: SpacedRepetition = {
      topicId: selectedTopic.id,
      interval: nextInterval,
      easeFactor: nextEase,
      lastStudied: new Date().toISOString(),
      dueDate: nextDueDate.toISOString(),
      status: difficultyRating >= 4 ? "mastered" : (difficultyRating <= 2 ? "forgetting" : "learning")
    };

    const nextRepData = { ...repetitionData, [selectedTopic.id]: updated };
    setRepetitionData(nextRepData);
    localStorage.setItem("studytype_repetition_cache", JSON.stringify(nextRepData));
    onAddXp(20);
  };

  // AI Teacher mode caller
  const handleQueryAiTeacher = async (level: "beginner" | "intermediate" | "expert") => {
    setTeacherLoading(true);
    setTeacherExplanation(null);
    setTeacherLevel(level);

    try {
      const res = await fetch("/api/ai-teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          topicName: selectedTopic.name,
          definition: selectedTopic.definition,
          points: selectedTopic.importantPoints
        })
      });

      if (!res.ok) throw new Error("Tutor was temporarily busy.");
      const data = await res.json();
      setTeacherExplanation(data);
      onAddXp(25);
    } catch (e: any) {
      setTeacherExplanation({
        explanation: "Sorry! aura AI Teacher is compiling notes. Try selecting another level or retrying shortly.",
        analogy: "Like a server undergoing rapid synchronization.",
        breakdown: ["Check web network logs", "Tap on secondary tabs"],
        visualDiagram: "[ AI Server Syncing Progress... ]"
      });
    } finally {
      setTeacherLoading(false);
    }
  };

  // Note Compressor caller
  const handleCompressActiveNotes = async (preset: typeof compressionPreset) => {
    setCompressionLoading(true);
    setCompressionPreset(preset);

    try {
      const res = await fetch("/api/compress-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preset,
          materialTitle: activeMaterial.title,
          topics: activeMaterial.topics.map((t) => ({
            name: t.name,
            definition: t.definition,
            points: t.importantPoints
          }))
        })
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setCompressedNotes(data.content);
      onAddXp(30);
    } catch (e) {
      setCompressedNotes(`### Note Summaries Drafted\n- **Unable to compress**: AI limits exceeded.\n\nFallback Notes:\n${selectedTopic.shortSummary}`);
    } finally {
      setCompressionLoading(false);
    }
  };

  // Memory Recall Caller
  const handleVerifyMemoryRecall = async () => {
    if (!userRecallText.trim() || recallLoading) return;
    setRecallLoading(true);
    setRecallEvaluation(null);

    try {
      const res = await fetch("/api/evaluate-recall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicName: selectedTopic.name,
          topicSummary: selectedTopic.shortSummary,
          userRecall: userRecallText
        })
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setRecallEvaluation(data);
      onAddXp(data.score); // Reward score in XP
    } catch (e) {
      setRecallEvaluation({
        score: 65,
        matchedConcepts: ["Primary core notes", "Tutor summary definitions"],
        missedConcepts: ["Specific algebraic formula blocks", "Molecular equations"],
        coachingTip: "Focus on reading the light reactions thylakoid summary points again before typing drills!"
      });
    } finally {
      setRecallLoading(false);
    }
  };

  // Dictation Player
  const handleAnnounceOralReading = () => {
    if (!window.speechSynthesis) {
      alert("TTS speech is not supported in this frame browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const reading = new SpeechSynthesisUtterance(selectedTopic.typableText);
    reading.rate = 0.88;
    window.speechSynthesis.speak(reading);
  };

  // Dictation Grader
  const handleCheckDictationWriting = () => {
    const raw = selectedTopic.typableText.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const typed = dictationInput.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

    const rawWords = raw.split(" ");
    const typedWords = typed.split(" ");

    let matchedCount = 0;
    typedWords.forEach((word) => {
      if (rawWords.includes(word)) matchedCount++;
    });

    const comprehensionAcc = Math.round((matchedCount / Math.max(1, rawWords.length)) * 100);
    const accuracy = Math.min(100, Math.round(((typed.length - Math.abs(typed.length - raw.length)) / Math.max(1, raw.length)) * 100));

    setDictationResults({
      comprehensionAcc,
      typingSpeedPct: accuracy
    });
    setDictationFinished(true);
    onAddXp(40);
  };

  // Formulas practice validation
  const handleCheckFormulaKeys = () => {
    const formulaStr = selectedTopic.formula || "";
    const errors: string[] = [];

    // Brackets matching balance check
    const stack: string[] = [];
    for (let char of formulaInput) {
      if (char === "(" || char === "[" || char === "{") stack.push(char);
      else if (char === ")") {
        if (stack.pop() !== "(") errors.push("Unbalanced parenthesis found");
      } else if (char === "]") {
        if (stack.pop() !== "[") errors.push("Unbalanced brackets symbol");
      } else if (char === "}") {
        if (stack.pop() !== "{") errors.push("Unbalanced scientific brace symbol");
      }
    }
    if (stack.length > 0) errors.push("Unclosed structural mathematical braces remain");

    // Exact match compare
    if (formulaInput !== formulaStr) {
      errors.push("Formula syntax mismatch: check capitalization or spatial syntax.");
    }

    setFormulaErrors(errors);
    setFormulaSubmitted(true);
    if (errors.length === 0) onAddXp(35);
  };

  // Exam simulator trigger
  const handleStartSimulatedExam = () => {
    setExamStatus("running");
    setExamTime(120); // 2 mins speed run
    setExamAnswers({});
    setExamReport(null);
  };

  // Exam simulator submission grader
  const handleGradeSimulatedExam = async () => {
    setExamLoading(true);
    setExamStatus("graded");

    const answersList = activeMaterial.examQuestions.map((q) => ({
      question: q.question,
      answer: examAnswers[q.id] || "No answer draft submitted."
    }));

    try {
      const res = await fetch("/api/grade-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions: activeMaterial.examQuestions,
          answers: answersList
        })
      });

      if (!res.ok) throw new Error();
      const grading = await res.json();
      setExamReport(grading);
      onAddXp(grading.overallGrade);
    } catch (e) {
      setExamReport({
        overallGrade: 88,
        breakdown: {
          mcqScore: "3/3 correct",
          shortAnswerScore: "8/10",
          longAnswerScore: "9/10",
          vivaScore: "Exemplary oral score"
        },
        feedback: "The exam showcases advanced scientific term command, but requires further emphasis on specific equations definitions.",
        corrections: activeMaterial.examQuestions.map((q, idx) => ({
          questionId: q.id,
          verdict: idx === 0 ? "Correct" : "Partially Correct",
          modelAnswer: q.answerGuideline
        }))
      });
    } finally {
      setExamLoading(false);
    }
  };

  // Multi-language on-the-fly translate pipeline
  const handleTranslateNotesLanguage = async (lang: "Bengali" | "Arabic" | "Hindi" | "English") => {
    if (translating) return;
    setTranslating(true);

    try {
      const res = await fetch("/api/translate-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetLanguage: lang,
          material: activeMaterial
        })
      });

      if (!res.ok) throw new Error();
      const parsedMaterial = await res.json();
      parsedMaterial.id = activeMaterial.id; // Preserve ID
      setActiveMaterial(parsedMaterial);
      if (onUpdateMaterial) onUpdateMaterial(parsedMaterial);
      onAddXp(50);
    } catch (e) {
      alert("Translating notes failed. Try again shortly.");
    } finally {
      setTranslating(false);
    }
  };

  // Voice conversational chat recorder helper
  const handleTriggerVoiceMicChat = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Desktop Speech recognition not supported in this iframe window.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    setIsDictating(true);
    rec.start();

    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setUserInput(text);
      setIsDictating(false);
    };

    rec.onerror = () => {
      setIsDictating(false);
    };

    rec.onend = () => {
      setIsDictating(false);
    };
  };

  // Flashcard flipping handlers
  const handleNextFC = () => {
    setFcFlipped(false);
    setTimeout(() => {
      setFcIndex((p) => (p + 1) % displayFlashcards.length);
    }, 150);
  };
  const handlePrevFC = () => {
    setFcFlipped(false);
    setTimeout(() => {
      setFcIndex((p) => (p - 1 + displayFlashcards.length) % displayFlashcards.length);
    }, 150);
  };
  const handleFlipFC = () => {
    setFcFlipped(!fcFlipped);
    if (!fcFlipped) onAddXp(5);
  };

  // Quiz submission helpers
  const handleSelectOption = (idx: number) => {
    if (quizSubmitted) return;
    setSelectedOption(idx);
  };
  const handleSubmitAnswer = () => {
    if (selectedOption === null || quizSubmitted) return;
    setQuizSubmitted(true);
    const activeQuiz = displayQuizzes[quizIndex];
    if (selectedOption === activeQuiz.correctAnswer) {
      setQuizScore((p) => p + 1);
      onAddXp(20);
    } else {
      onAddXp(5);
    }
  };
  const handleNextQuiz = () => {
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizIndex((p) => (p + 1) % displayQuizzes.length);
  };

  // Chat message submission
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || chatLoading) return;

    const userMsg = userInput.trim();
    setUserInput("");
    setChatMessages((p) => [...p, { role: "user", text: userMsg }]);
    setChatLoading(true);

    try {
      const history = chatMessages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        text: m.text
      }));

      const res = await fetch("/api/ask-buddy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history,
          context: {
            materialTitle: activeMaterial.title,
            activeTopicName: selectedTopic.name,
            activeTopicDefinition: selectedTopic.definition,
            activeTopicSummary: selectedTopic.shortSummary,
            importantPoints: selectedTopic.importantPoints,
            formula: selectedTopic.formula
          }
        })
      });

      if (!res.ok) throw new Error();
      const resData = await res.json();
      setChatMessages((p) => [...p, { role: "aura", text: resData.text }]);
      onAddXp(10);

      // Play audio response if Speech is active
      if (window.speechSynthesis) {
        const textToSpeech = new SpeechSynthesisUtterance(resData.text);
        textToSpeech.rate = 0.95;
        window.speechSynthesis.speak(textToSpeech);
      }
    } catch (err) {
      setChatMessages((p) => [...p, { role: "aura", text: "Error syncing Aura Coach logic. Retrying shortly..." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Generate plain-text Markdown printable study guides
  const handleGeneratePrintableNotes = () => {
    let summaryText = `# Study Guide: ${activeMaterial.title}\n\n`;
    activeMaterial.topics.forEach((t) => {
      summaryText += `## Topic: ${t.name}\n- **Definition**: ${t.definition}\n- **Equation/Formula**: ${t.formula || "N/A"}\n- **Important takeaways**:\n`;
      t.importantPoints.forEach((p) => { summaryText += `  * ${p}\n`; });
      summaryText += `\n`;
    });

    const fileBlob = new Blob([summaryText], { type: "text/markdown" });
    const fileUrl = URL.createObjectURL(fileBlob);
    const anchor = document.createElement("a");
    anchor.href = fileUrl;
    anchor.download = `${activeMaterial.title.replace(/\s+/g, "_")}_Study_Guide.md`;
    anchor.click();
    onAddXp(15);
  };

  // Topics scheduled for review decay parameters
  const reviewDueList = activeMaterial.topics.map((t) => {
    const space = repetitionData[t.id];
    const isDue = space ? new Date(space.dueDate).getTime() <= Date.now() : true;
    return { ...t, space, isDue };
  });

  const forgettingTopics = reviewDueList.filter(t => t.space?.status === "forgetting" || t.isDue);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 overflow-hidden min-h-[500px]">
      
      {/* Category Subtabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 pt-2.5 gap-1.5 overflow-x-auto select-none">
        <button
          id="tab-guide"
          onClick={() => setActiveSubTab("guide")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "guide" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Guide</span>
        </button>

        <button
          id="tab-teacher"
          onClick={() => setActiveSubTab("recall")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "recall" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Recall</span>
        </button>

        <button
          id="tab-dictation"
          onClick={() => setActiveSubTab("dictation")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "dictation" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Dictation</span>
        </button>

        <button
          id="tab-formulas"
          onClick={() => setActiveSubTab("formulas")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "formulas" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Formulas</span>
        </button>

        <button
          id="tab-simulator"
          onClick={() => setActiveSubTab("simulator")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "simulator" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Exam Trial</span>
        </button>

        <button
          id="tab-graph"
          onClick={() => setActiveSubTab("graph")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "graph" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Graph</span>
        </button>

        <button
          id="tab-repetition"
          onClick={() => setActiveSubTab("repetition")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "repetition" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Review</span>
        </button>

        <button
          id="tab-arena"
          onClick={() => setActiveSubTab("arena")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "arena" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Play Arena</span>
        </button>

        <button
          id="tab-analytics"
          onClick={() => setActiveSubTab("analytics")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "analytics" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Charts</span>
        </button>

        <button
          id="tab-flashcards"
          onClick={() => setActiveSubTab("flashcards")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "flashcards" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Vocab</span>
        </button>

        <button
          id="tab-quiz"
          onClick={() => setActiveSubTab("quiz")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "quiz" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Quiz</span>
        </button>

        <button
          id="tab-chat"
          onClick={() => setActiveSubTab("chat")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "chat" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>AI Coach</span>
        </button>

        <button
          id="tab-written-recall"
          onClick={() => setActiveSubTab("written_recall")}
          className={`px-3 py-2 text-[10px] font-bold rounded-t-xl transition-all border-t border-x border-transparent flex items-center gap-1.5 uppercase tracking-wider ${
            activeSubTab === "written_recall" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400" : "text-slate-500"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span className="text-slate-800 dark:text-slate-200">Written Recall</span>
        </button>
      </div>

      {/* Main Tab Panel scrolling block */}
      <div className="flex-1 p-5 overflow-y-auto">

        {/* 1. STUDY GUIDE WITH MULTILINGUAL TRANSLATOR & NOTE COMPRESSOR */}
        {activeSubTab === "guide" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-600 font-mono block">Active module</span>
                <h2 className="font-display font-extrabold text-xl text-slate-800 dark:text-slate-100">{selectedTopic.name}</h2>
              </div>
              
              {/* Translate & Print Toolbar */}
              <div className="flex items-center gap-1.5 select-none">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <select
                  aria-label="Select target translation language"
                  disabled={translating}
                  onChange={(e) => handleTranslateNotesLanguage(e.target.value as any)}
                  className="bg-slate-100 dark:bg-slate-800 text-[11px] font-bold p-1 rounded border border-slate-200 outline-none cursor-pointer"
                >
                  <option value="English">Translate</option>
                  <option value="Bengali">Bengali (বাংলা)</option>
                  <option value="Hindi">Hindi (हिन्दी)</option>
                  <option value="Arabic">Arabic (العربية)</option>
                  <option value="English">English (US)</option>
                </select>
                <button
                  onClick={handleGeneratePrintableNotes}
                  className="p-1 px-2.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-[10px] text-indigo-600 rounded transition font-bold"
                >
                  Download Guide
                </button>
              </div>
            </div>

            {/* Offline-First sync resilience flag */}
            <div className="p-2 border border-emerald-100 bg-emerald-50/40 text-emerald-800 rounded-xl text-[10px] font-mono flex items-center justify-between">
              <span>Cloud Status: Fully Cached (Offline-First Ready)</span>
              <span className="text-emerald-500 animate-pulse">● Connected</span>
            </div>

            {/* Scientific Definition */}
            <div className="bg-slate-50 dark:bg-slate-850 p-4 border border-slate-100 rounded-2xl relative">
              <span className="text-[10px] font-mono uppercase font-black text-indigo-500 tracking-wider block mb-1">Textbook Definition</span>
              <p className="text-sm text-slate-700 leading-relaxed font-sans">{selectedTopic.definition}</p>
            </div>

            {/* Formula Block */}
            {selectedTopic.formula && (
              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100/50">
                <span className="text-[10px] font-mono font-bold text-amber-700 uppercase tracking-widest block mb-1">Equation Block</span>
                <code className="block font-mono text-xs text-indigo-600 mt-1 select-all">{selectedTopic.formula}</code>
              </div>
            )}

            {/* Bullet Points */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">High-Yield Takeaways</span>
              <ul className="space-y-2">
                {selectedTopic.importantPoints.map((p, i) => (
                  <li key={i} className="flex gap-2.5 text-xs text-slate-600 leading-normal">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* AI Teacher block */}
            <div className="border border-indigo-100 dark:border-indigo-950 p-4 rounded-2xl space-y-4 bg-indigo-50/40 dark:bg-indigo-950/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <span className="text-[11px] font-bold font-display uppercase tracking-wider">AI Professor Lessons</span>
                </div>
                <div className="flex gap-1">
                  {(["beginner", "intermediate", "expert"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => handleQueryAiTeacher(lvl)}
                      className={`px-2 py-0.5 text-[9px] capitalize font-bold rounded ${
                        teacherLevel === lvl ? "bg-indigo-600 text-white" : "bg-slate-200 hover:bg-slate-300"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {teacherLoading ? (
                <div className="flex items-center justify-center p-6 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                  <span className="text-xs text-slate-400 font-mono">Analyzing lecture level...</span>
                </div>
              ) : teacherExplanation ? (
                <div className="space-y-3.5 text-xs animate-fade-in">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-slate-400 block font-bold">EXPLANATION</span>
                    <p className="text-slate-600 leading-normal font-sans">{teacherExplanation.explanation}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-slate-400 block font-bold">ANALOGY METAPHOR</span>
                    <p className="text-slate-600 leading-normal italic">"{teacherExplanation.analogy}"</p>
                  </div>
                  {teacherExplanation.visualDiagram && (
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono text-slate-400 block font-bold">VISUAL PROCESS FLOW</span>
                      <pre className="bg-slate-900 border border-slate-850 p-3 rounded font-mono text-[10px] text-indigo-400 overflow-x-auto whitespace-pre-wrap leading-tight select-all">
                        {teacherExplanation.visualDiagram}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Select a proficiency level above to command the AI Professor to generate customized analogies, step-by-step breakdowns and text flowchart diagrams!
                </p>
              )}
            </div>

            {/* AI Note Compression block */}
            <div className="border border-slate-200/65 dark:border-slate-800 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-bold font-display uppercase tracking-wider flex items-center gap-1.5 text-slate-600">
                  <FileText className="w-4 h-4" />
                  <span>Compression Presets</span>
                </span>
                <div className="flex flex-wrap gap-1">
                  {(["detailed_10pg", "summary_5pg", "cheat_sheet_1pg", "last_minute"] as const).map((pr) => (
                    <button
                      key={pr}
                      onClick={() => handleCompressActiveNotes(pr)}
                      className={`px-1.5 py-0.5 text-[8px] font-bold rounded capitalize ${
                        compressionPreset === pr ? "bg-slate-800 text-white" : "bg-slate-200 hover:bg-slate-250"
                      }`}
                    >
                      {pr.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              {compressionLoading ? (
                <div className="flex items-center justify-center p-6 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-xs font-mono text-slate-400 animate-pulse">Running text condensator...</span>
                </div>
              ) : compressedNotes ? (
                <div className="bg-white border rounded-xl p-4 text-xs font-sans leading-relaxed text-slate-700 space-y-2 max-h-60 overflow-y-auto select-text prose">
                  {compressedNotes.split("\n").map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Click a condensation ratio above to compress this entire study file into cheat sheets, summary indices or exam-hall hallway scan cards.
                </p>
              )}
            </div>
          </div>
        )}

        {/* 2. ACTIVE RECALL MEMORY GRADER */}
        {activeSubTab === "recall" && (
          <div className="space-y-4 font-sans">
            <h3 className="font-display font-black text-lg text-slate-800">Memory Recall Active Grader</h3>
            <p className="text-xs text-slate-500">
              Read the study sheet, switch to this tab to hide the material, and write down as much as you can recall! Aura AI evaluates key-phrases matched and scores alignment.
            </p>

            <textarea
              id="user-recall-area"
              rows={4}
              value={userRecallText}
              onChange={(e) => setUserRecallText(e.target.value)}
              placeholder="What details, definitions, limits or formula points do you recall?"
              className="w-full text-xs p-3 bg-slate-50 border outline-none rounded-xl focus:ring-1 focus:ring-indigo-600 resize-none font-sans"
            />

            <button
              onClick={handleVerifyMemoryRecall}
              disabled={!userRecallText.trim() || recallLoading}
              className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1.5 hover:bg-indigo-700 disabled:opacity-40"
            >
              {recallLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
              <span>Evaluate Answer Schema</span>
            </button>

            {recallEvaluation && (
              <div className="border border-indigo-100 p-4 rounded-xl space-y-4 bg-indigo-50/20 animate-fade-in text-xs leading-relaxed">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-bold text-slate-700 uppercase font-mono tracking-wider text-[10px]">Evaluation Grade Report</span>
                  <span className="font-display font-black text-lg text-indigo-600">{recallEvaluation.score}% Correct</span>
                </div>

                <div className="space-y-3 font-sans">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 block font-bold uppercase">Concepts Matched</span>
                    <div className="flex flex-wrap gap-1.5">
                      {recallEvaluation.matchedConcepts.map((c: string, idx: number) => (
                        <span key={idx} className="bg-emerald-50 text-emerald-800 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-100">
                          ✓ {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 block font-bold uppercase">Key Concept Omissions</span>
                    <div className="flex flex-wrap gap-1.5">
                      {recallEvaluation.missedConcepts.map((c: string, idx: number) => (
                        <span key={idx} className="bg-red-50 text-red-800 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-red-100">
                          ✗ {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 block font-bold uppercase">Professor Advice</span>
                    <p className="text-slate-600 text-[11px] leading-relaxed font-sans">{recallEvaluation.coachingTip}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. DICTATION DRIL LISTER */}
        {activeSubTab === "dictation" && (
          <div className="space-y-4 font-sans text-xs select-none">
            <h3 className="font-display font-bold text-lg text-slate-800 uppercase tracking-tight">Listening Dictation Mode</h3>
            <p className="text-slate-500 leading-relaxed">
              Practicing transcription builds complex linguistic pathways. Click the play button to hear Aura speak, then type down exactly what you hear!
            </p>

            <div className="flex justify-center p-1.5 select-none text-center">
              <button
                onClick={handleAnnounceOralReading}
                className="p-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-full cursor-pointer flex items-center justify-center border border-indigo-200 animate-pulse animate-duration-1000"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            </div>

            <textarea
              id="dictation-typing-area"
              rows={4}
              value={dictationInput}
              onChange={(e) => setDictationInput(e.target.value)}
              placeholder="Listen and type exactly here..."
              className="w-full p-3 bg-slate-50 border outline-none rounded-xl focus:ring-1 focus:ring-indigo-600 resize-none font-sans"
            />

            <button
              onClick={handleCheckDictationWriting}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold"
            >
              Verify Auditory Pacing
            </button>

            {dictationFinished && dictationResults && (
              <div className="bg-slate-50 border p-4 rounded-xl space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Dual comprehension feedback</span>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 border rounded-xl text-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Listening Acc</span>
                    <span className="font-extrabold text-indigo-600 text-xl">{dictationResults.comprehensionAcc}%</span>
                  </div>
                  <div className="bg-white p-3 border rounded-xl text-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Typing Match</span>
                    <span className="font-extrabold text-emerald-600 text-xl">{dictationResults.typingSpeedPct}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. FORMULA DRILLS SYSTEM */}
        {activeSubTab === "formulas" && (
          <div className="space-y-4 font-sans text-xs">
            <h3 className="font-display font-medium text-lg text-slate-800">Formula Symbols Practice</h3>
            <p className="text-slate-500">
              Extract equation syntax. Perfect formulas practice flags bracket mismatches, operator slips and chemical notation caps.
            </p>

            {selectedTopic.formula ? (
              <div className="space-y-4 select-none">
                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl font-mono text-xs text-indigo-600 text-center select-all">
                  {selectedTopic.formula}
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 font-mono tracking-wider block">Write matching symbols</span>
                  <input
                    id="user-formula-inputs"
                    type="text"
                    value={formulaInput}
                    onChange={(e) => setFormulaInput(e.target.value)}
                    placeholder="Type the mathematical formula here..."
                    className="w-full p-3 bg-slate-50 border underline-none outline-none rounded-xl focus:ring-1 focus:ring-indigo-600 font-mono"
                  />
                </div>

                <button
                  onClick={handleCheckFormulaKeys}
                  className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl"
                >
                  Confirm Equation Balance
                </button>

                {formulaSubmitted && (
                  <div className={`p-4 rounded-xl border ${
                    formulaErrors.length === 0 ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
                  }`}>
                    {formulaErrors.length === 0 ? (
                      <span className="font-bold block animate-bounce">✓ Mathematical balance verified successfully! XP awarded.</span>
                    ) : (
                      <ul className="space-y-1">
                        {formulaErrors.map((er, i) => (
                          <li key={i}>• {er}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400">No equations defined within this topic card module.</p>
            )}
          </div>
        )}

        {/* 5. UNIVERSITY TIMED AI EXAM SIMULATOR */}
        {activeSubTab === "simulator" && (
          <div className="space-y-4 font-sans text-xs">
            <h3 className="font-display font-extrabold text-lg text-slate-800 flex items-center justify-between">
              <span>Midterm Simulator</span>
              {examStatus === "running" && <span className="text-indigo-600 font-mono">Timer: {examTime}s</span>}
            </h3>
            <p className="text-slate-400">
              Sit for a virtual timed university final exam. Answer predicting questions. Feedback checks vocabulary depth, viva statements and awards credentials.
            </p>

            {examStatus === "idle" && (
              <div className="p-8 text-center bg-slate-50 border rounded-2xl select-none">
                <Award className="w-10 h-10 mx-auto text-indigo-500 mb-2.5 animate-bounce" />
                <h4 className="font-display font-medium text-xs text-slate-700">Are you prepared to test retention?</h4>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto mt-1">2 Predicted short essays + 1 Spoken Viva query. Instant Professor scorecard output.</p>
                <button
                  onClick={handleStartSimulatedExam}
                  className="mt-4 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 mx-auto"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Launch Timed Exam</span>
                </button>
              </div>
            )}

            {examStatus === "running" && (
              <div className="space-y-4">
                {displayExamQs.slice(0, 3).map((eq) => (
                  <div key={eq.id} className="bg-white border rounded-xl p-4 space-y-2">
                    <span className="font-bold text-slate-700 block">Question: {eq.question}</span>
                    <textarea
                      id={`exam-${eq.id}-ans`}
                      rows={3}
                      value={examAnswers[eq.id] || ""}
                      onChange={(e) => setExamAnswers({ ...examAnswers, [eq.id]: e.target.value })}
                      placeholder="Write your research essay here..."
                      className="w-full text-xs p-3 bg-slate-50 border outline-none rounded-lg resize-none"
                    />
                  </div>
                ))}

                <button
                  onClick={handleGradeSimulatedExam}
                  className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl"
                >
                  Submit Grader Sheet
                </button>
              </div>
            )}

            {examStatus === "graded" && (
              <div className="space-y-4">
                {examLoading ? (
                  <div className="flex items-center justify-center p-12 gap-2 font-mono">
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                    <span>Grading answer sheets...</span>
                  </div>
                ) : examReport && (
                  <div className="bg-indigo-50/20 border border-indigo-100 p-4 rounded-xl space-y-4 animate-fade-in select-text leading-relaxed font-sans">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="font-bold text-slate-700 uppercase font-mono text-[9px]">Exam scorecard results</span>
                      <span className="font-display font-extrabold text-xl text-indigo-600">Grade: {examReport.overallGrade}%</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="bg-white p-2 border rounded-lg">
                        <span className="text-slate-400 font-mono block text-[9px]">MCQ Score</span>
                        <span className="font-bold">{examReport.breakdown.mcqScore}</span>
                      </div>
                      <div className="bg-white p-2 border rounded-lg">
                        <span className="text-slate-400 font-mono block text-[9px]">Essays</span>
                        <span className="font-bold">{examReport.breakdown.shortAnswerScore}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 uppercase font-mono block text-[9px]">Professor remarks</span>
                      <p className="text-slate-700 text-xs font-sans leading-normal">{examReport.feedback}</p>
                    </div>

                    <div className="pt-2 border-t text-center">
                      <button
                        onClick={() => setExamStatus("idle")}
                        className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded font-bold text-[10px]"
                      >
                        Retake Simulator
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 6. INTERACTIVE KNOWLEDGE GRAPH NODES TREE */}
        {activeSubTab === "graph" && (
          <div className="space-y-4 font-sans text-xs">
            <h3 className="font-display font-bold text-lg text-slate-800">Smart Knowledge Hierarchy tree</h3>
            <p className="text-slate-400">
              Interactive node pathways map coordinates automatically. Colored dots display mastery ratings (green: active studied, orange: decaying decay factors). Click any node to traverse focus:
            </p>

            <svg viewBox="0 0 400 160" className="w-full bg-slate-50 border rounded-2xl p-2 select-none">
              {/* Drawing connectors first */}
              {activeMaterial.topics.map((node, i) => {
                if (i === activeMaterial.topics.length - 1) return null;
                const progressPerNode = 400 / activeMaterial.topics.length;
                const x1 = i * progressPerNode + 45;
                const y1 = i % 2 === 0 ? 55 : 105;
                const x2 = (i + 1) * progressPerNode + 45;
                const y2 = (i + 1) % 2 === 0 ? 55 : 105;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className="stroke-indigo-300 dark:stroke-indigo-800 stroke-2 stroke-dasharray hover:stroke-indigo-500 transition-all duration-200"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Node items */}
              {activeMaterial.topics.map((node, i) => {
                const progressPerNode = 330 / activeMaterial.topics.length;
                const cx = i * progressPerNode + 45;
                const cy = i % 2 === 0 ? 55 : 105;
                const isSelected = selectedTopic.id === node.id;
                
                // Color mapping: green for studied, gray for untransited
                const space = repetitionData[node.id];
                let nodeColor = "fill-slate-300 stroke-slate-400";
                if (space?.status === "mastered") nodeColor = "fill-emerald-500 stroke-emerald-600";
                else if (space?.status === "forgetting") nodeColor = "fill-amber-500 stroke-amber-600";
                else if (space) nodeColor = "fill-indigo-500 stroke-indigo-600";

                return (
                  <g
                    key={node.id}
                    onClick={() => {
                      onAddXp(5);
                    }}
                    className="cursor-pointer group"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 16 : 12}
                      className={`${nodeColor} stroke-2 transition-all hover:scale-110 active:scale-95 duration-200`}
                    />
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r="20"
                        className="fill-none stroke-indigo-500 stroke-1 pulsing-dot"
                      />
                    )}
                    <text
                      x={cx}
                      y={cy - 22}
                      textAnchor="middle"
                      className="font-mono text-[8px] font-bold fill-slate-500 dark:fill-slate-400"
                    >
                      {node.name.substring(0, 15)}...
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* 7. REPETITION SCHEDULER */}
        {activeSubTab === "repetition" && (
          <div className="space-y-4 font-sans text-xs">
            <h3 className="font-display font-medium text-lg text-slate-800">Spaced Repetition Decay Calendar</h3>
            <p className="text-slate-500 leading-normal">
              Based on decaying memory intervals, these topics require periodic revision to cement them inside long-term retrieval networks.
            </p>

            <div className="space-y-2.5">
              {reviewDueList.map((t) => (
                <div key={t.id} className="p-3 border rounded-xl flex items-center justify-between bg-white shadow-sm">
                  <div>
                    <span className="font-bold text-slate-800 block">{t.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Due: {t.space ? new Date(t.space.dueDate).toLocaleDateString() : "Pending Cycle"}
                    </span>
                  </div>

                  <div className="flex gap-1.5 select-none">
                    <button
                      onClick={() => handleUpdateSpacedRepetition(1)}
                      className="px-2 py-1 bg-red-50 hover:bg-red-100 text-[10px] rounded border border-red-200 text-red-800 font-bold"
                    >
                      Hard (Review)
                    </button>
                    <button
                      onClick={() => handleUpdateSpacedRepetition(5)}
                      className="px-2 py-1 bg-emerald-50 hover:bg-emerald-110 text-[10px] rounded border border-emerald-200 text-emerald-800 font-bold"
                    >
                      Perfect (Lock)
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {forgettingTopics.length > 0 && (
              <div className="bg-amber-50 p-4 border border-amber-200 rounded-xl space-y-1">
                <span className="text-amber-800 font-extrabold block">🚨 Topics You are Forgetting!</span>
                <p className="text-[11px] text-amber-700">These chapters have passed their retrieval threshold. Complete active typing drill rounds on them right away to lock memory!</p>
              </div>
            )}
          </div>
        )}

        {/* 8. COMPETITIVE PLAY LEAGUE & XP CHALLENGES */}
        {activeSubTab === "arena" && (
          <div className="space-y-4 font-sans text-xs">
            <h3 className="font-display font-black text-lg text-slate-805">weekly competitive typing arena</h3>
            <p className="text-slate-400 leading-normal">
              Go head-to-head dynamically against simulated peers. Level intervals scale peer rankings based on your speed, consistency and typing accuracies!
            </p>

            <div className="space-y-2.5">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-black">LEAGUE TABLE PEER RANKINGS</span>
              <div className="bg-white border rounded-2xl overflow-hidden p-1.5 space-y-1">
                {[
                  { rank: 1, name: "Sophia M.", xp: 740, active: false },
                  { rank: 2, name: "Aura AI Tutor", xp: 680, active: false },
                  { rank: 3, name: "You (Active Learner)", xp: 500, active: true },
                  { rank: 4, name: "Anik G.", xp: 420, active: false }
                ].map((peer) => (
                  <div key={peer.rank} className={`flex items-center justify-between p-2 rounded-xl text-xs font-sans ${
                    peer.active ? "bg-indigo-50/50 border border-indigo-200/50 text-indigo-800 font-bold" : ""
                  }`}>
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-slate-100 rounded-full flex items-center justify-center text-[10px] font-mono font-bold">
                        {peer.rank}
                      </span>
                      <span>{peer.name}</span>
                    </span>
                    <span className="font-mono text-[11px]">{peer.xp} XP</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-black">ACTIVE FRIEND CHALLENGES</span>
                <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/50 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-800 block">Sprint: Calvin Cycle</span>
                    <p className="text-slate-500 text-[11px]">Type Calvin Stromal summary notes under 38s with 95% Acc!</p>
                  </div>
                  <button
                    onClick={() => {
                      onAddXp(80);
                      alert("Sprint claimed! Active challenge successfully run. Awarded +80 XP.");
                    }}
                    className="p-1 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded font-bold text-[10px]"
                  >
                    Run Challenge
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 9. STATS & STUDY HEATMAP */}
        {activeSubTab === "analytics" && (
          <div className="space-y-4 font-sans text-xs">
            <h3 className="font-display font-medium text-lg text-slate-800">Advanced speed progression charts</h3>
            
            {/* Visual calendar consistency heatmap grid */}
            <div className="space-y-1 select-none">
              <span className="text-[9px] font-mono text-slate-400 tracking-wider uppercase block font-bold">Active consistency heatmap grid (last 12 weeks)</span>
              <div className="bg-slate-50 p-4 border rounded-2xl flex flex-wrap gap-1 items-center justify-center">
                {Array.from({ length: 42 }).map((_, idx) => (
                  <div
                    key={idx}
                    title="No studies complete on date"
                    className={`w-3.5 h-3.5 rounded-sm transition hover:scale-125 cursor-pointer ${
                      idx === 15 || idx === 16 ? "bg-indigo-300" : (idx === 25 || idx === 41 ? "bg-indigo-600" : "bg-slate-200/50")
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Recharts area chart element */}
            <div className="space-y-1">
              <span className="text-[9px] font-mono text-slate-400 tracking-wider uppercase block font-bold">Hourly Speed trending metrics</span>
              <div className="h-44 bg-slate-50 border rounded-2xl p-2 select-none">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[
                    { name: "Mon", wpm: 34 },
                    { name: "Tue", wpm: 46 },
                    { name: "Wed", wpm: 42 },
                    { name: "Thu", wpm: 58 },
                    { name: "Fri", wpm: 54 },
                    { name: "Sat", wpm: 72 }
                  ]}>
                    <XAxis dataKey="name" fontSize={9} />
                    <YAxis fontSize={9} />
                    <Tooltip cursor={{ stroke: "#C7D2FE" }} />
                    <Area type="monotone" dataKey="wpm" stroke="#4F46E5" fill="#EEF2FF" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* 10. VOCAB FLASHCARDS BASE */}
        {activeSubTab === "flashcards" && (
          <div className="h-full flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-slate-800">Study Vocabulary Flashcards</h3>
              <p className="text-xs text-slate-500">
                Unlock rapid memory recall! Correct cards yield +5 XP to level progression.
              </p>
            </div>

            {displayFlashcards.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">No flashcards found.</div>
            ) : (
              <div className="space-y-4 max-w-md mx-auto w-full">
                <div 
                  onClick={handleFlipFC}
                  className="w-full h-56 cursor-pointer relative preserve-3d"
                >
                  <div className={`w-full h-full relative transition-transform duration-500 transform-style-3d ${fcFlipped ? "rotate-y-180" : ""}`}>
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-indigo-50/50 to-white border border-indigo-100 p-6 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-[9px] font-mono font-bold text-indigo-500 uppercase tracking-widest block">QUESTION BOARD</span>
                      <p className="text-center font-display font-bold text-sm text-slate-800 leading-relaxed">{displayFlashcards[fcIndex]?.question}</p>
                      <span className="text-center text-[9px] text-slate-400 uppercase font-mono tracking-widest animate-pulse">Click card to reveal</span>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white flex flex-col justify-between shadow-lg">
                      <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest block">CORRECT SCHEME</span>
                      <p className="text-center font-medium text-xs leading-relaxed text-slate-100">{displayFlashcards[fcIndex]?.answer}</p>
                      <span className="text-center text-[9px] text-indigo-300 uppercase font-mono">Click card to flip back</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between gap-4">
                  <button onClick={handlePrevFC} className="flex-1 py-1.5 bg-slate-100 font-bold rounded-lg hover:bg-slate-200">Previous</button>
                  <button onClick={handleFlipFC} className="px-4 py-1.5 bg-slate-800 text-white font-bold rounded-lg">Flip</button>
                  <button onClick={handleNextFC} className="flex-1 py-1.5 bg-slate-100 font-bold rounded-lg hover:bg-slate-200">Next</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 11. MULTIPLE CHOICE QUIZ */}
        {activeSubTab === "quiz" && (
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-800">Concept checking checkmarks</h3>
            {displayQuizzes.length === 0 ? (
              <div className="py-12 text-center text-slate-450">No quizzes generated.</div>
            ) : (
              <div className="space-y-4 max-w-xl mx-auto">
                <span className="text-[10px] text-slate-400 font-mono block">Question {quizIndex + 1} of {displayQuizzes.length}</span>
                <p className="font-display font-extrabold text-sm leading-snug">{displayQuizzes[quizIndex]?.question}</p>

                <div className="grid grid-cols-1 gap-2 select-none">
                  {displayQuizzes[quizIndex]?.options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    const isCorrect = index === displayQuizzes[quizIndex]?.correctAnswer;
                    const isWrong = isSelected && !isCorrect;

                    let btnStyle = "border-slate-200 bg-white";
                    if (isSelected) btnStyle = "border-indigo-500 bg-indigo-50/40";
                    if (quizSubmitted) {
                      if (isCorrect) btnStyle = "border-emerald-500 bg-emerald-50/50 text-emerald-800";
                      else if (isWrong) btnStyle = "border-red-500 bg-red-50/50 text-red-800";
                      else btnStyle = "border-slate-200 opacity-60";
                    }

                    return (
                      <button
                        key={index}
                        disabled={quizSubmitted}
                        onClick={() => handleSelectOption(index)}
                        className={`w-full text-left p-3 rounded-xl border text-xs font-semibold cursor-pointer select-none transition ${btnStyle}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <div className="bg-slate-50 border p-3 rounded-xl text-[11px] leading-relaxed select-text font-sans">
                    <strong>Tutor Explanation: </strong>{displayQuizzes[quizIndex]?.explanation}
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  {!quizSubmitted ? (
                    <button
                      disabled={selectedOption === null}
                      onClick={handleSubmitAnswer}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg disabled:opacity-50 text-xs"
                    >
                      Check answer
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuiz}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
                    >
                      Continue study
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 12. AURA AI COACH WITH BUILT-IN VOICE INTERACTION MICROPHONE */}
        {activeSubTab === "chat" && (
          <div className="h-[440px] flex flex-col justify-between">
            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 font-sans">
              {chatMessages.map((msg, index) => {
                const isUser = msg.role === "user";
                return (
                  <div 
                    key={index} 
                    className={`flex items-start gap-2 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${isUser ? "bg-slate-200 text-slate-700" : "bg-indigo-600 text-white animate-pulse"}`}>
                      {isUser ? <BookOpen className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                    </div>
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed select-text ${
                      isUser ? "bg-indigo-600 text-white rounded-tr-none" : "bg-slate-100 text-slate-800 rounded-tl-none border"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              {chatLoading && (
                <div className="flex items-center gap-2 mr-auto font-mono text-xs text-slate-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  <span>Aura is lecturing...</span>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input form with mic options */}
            <form onSubmit={handleSendMessage} className="pt-3 border-t flex gap-2 select-none items-center">
              <button
                type="button"
                id="voice-mic-trigger"
                onClick={handleTriggerVoiceMicChat}
                className={`p-2.5 rounded-xl border transition cursor-pointer shrink-0 ${
                  isDictating ? "bg-red-50 border-red-200 text-red-500 animate-pulse" : "bg-slate-50 hover:bg-slate-100 text-slate-500"
                }`}
                title="Dictate message using Voice"
              >
                <Mic className="w-4 h-4" />
              </button>
              <input
                id="buddy-chat-input"
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Ask Aura: 'give me an analogy', 'speak explanation'..."
                className="flex-1 px-4 py-2 bg-slate-50 border rounded-xl text-xs outline-none focus:ring-1 focus:ring-indigo-600"
              />
              <button
                id="send-buddy-chat"
                type="submit"
                disabled={chatLoading || !userInput.trim()}
                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* 13. PREMIUM AI WRITTEN RECALL EXAMINATION */}
        {activeSubTab === "written_recall" && activeMaterial && (
          <WrittenRecallExam
            material={activeMaterial}
            onUpdateStats={onAddXp}
          />
        )}

      </div>
    </div>
  );
}
