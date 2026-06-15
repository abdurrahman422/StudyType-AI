import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import LeftPanel from "./components/LeftPanel";
import CenterPanel from "./components/CenterPanel";
import RightPanel from "./components/RightPanel";
import Dashboard from "./components/Dashboard";
import UploadModal from "./components/UploadModal";
import { StudyMaterial, UserStats, TypingStats, AchievementBadge, Topic } from "./types";
import { Sparkles, Brain, Award, Play, Trophy, CheckCircle2 } from "lucide-react";

// Initializing beautiful pre-loaded material for smooth out-of-the-box experience
const DEFAULT_MATERIAL: StudyMaterial = {
  id: "material_photosynthesis",
  title: "Biology: Photosynthesis and Cellular Respiration",
  uploadedAt: new Date().toLocaleDateString(),
  topics: [
    {
      id: "topic_light_reactions",
      name: "Light-Dependent Reactions",
      definition: "The initial, photochemically active stage of photosynthesis where photosynthetic pigments, such as chlorophyll, absorb light energy to synthesize ATP and NADPH, releasing molecular oxygen as a byproduct.",
      importantPoints: [
        "Occurs across the thylakoid membrane structure inside chloroplasts.",
        "Photosystem II splits water molecules to restock chlorophyll electrons.",
        "Generates a strong proton electrochemical gradient in the thylakoid lumen.",
        "Protons flow through ATP Synthase to drive phosphorylation of ADP."
      ],
      formula: "2 H2O + 2 NADP+ + 3 ADP + 3 Pi + Light -> O2 + 2 NADPH + 2 H+ + 3 ATP",
      shortSummary: "Converts physical solar photon energy into chemical ATP and NADPH power while releasing oxygen gas.",
      typableText: "The light reactions utilize raw solar photons to synthesize ATP and NADPH across the thylakoid membrane, splitting water molecules and releasing oxygen gas.",
      bengaliExplanation: "সালোকসংশ্লেষণের আলোক-নির্ভর পর্যায় যেখানে ক্লোরোফিল সৌরশক্তি শোষণ করে ATP এবং NADPH তৈরি করে, এবং উপজাত হিসেবে অক্সিজেন গ্যাস নির্গত হয়।",
      examples: ["Chloroplast thylakoid membrane excitation", "Photolysis of water molecules during mid-day sunlight"]
    },
    {
      id: "topic_calvin_cycle",
      name: "The Calvin Cycle (Stromal Reactions)",
      definition: "A light-independent metabolic pathway occurring in the stroma of chloroplasts, incorporating gaseous carbon dioxide into organic sugar molecules using ATP and NADPH produced in light reactions.",
      importantPoints: [
        "Catalyzed by the leaf's primary carbon-fixing enzyme, Rubisco.",
        "Involves three metabolic phases: Carbon Fixation, Reduction, and RuBP Regeneration.",
        "Requires exactly 9 ATP and 6 NADPH molecules to synthesize each G3P molecule."
      ],
      formula: "3 CO2 + 9 ATP + 6 NADPH + 6 H+ -> G3P + 9 ADP + 8 Pi + 6 NADP+",
      shortSummary: "Synthesizes simple G3P carbon sugars from gaseous carbon dioxide using light-reaction energy payloads.",
      typableText: "In the chloroplast stroma, the Calvin Cycle uses carbon dioxide, Rubisco, ATP, and NADPH to synthesize high-energy G3P carbon sugars independently of direct sunlight.",
      bengaliExplanation: "সালোকসংশ্লেষণের আলোক-নিরপেক্ষ পর্যায় যেখানে ক্লোরোপ্লাস্টের স্ট্রোমাতে ATP ও NADPH ব্যবহার করে কার্বন ডাই অক্সাইড থেকে গ্লুকোজ বা শর্করা উৎপন্ন হয়।",
      examples: ["Carbon dioxide fixation in spinach leaves", "Synthesis of starch components inside plant stroma"]
    },
    {
      id: "topic_glycolysis",
      name: "The Glycolysis Pathway",
      definition: "An anaerobic biochemical pathway in the cytosol of all living cells that splits a six-carbon glucose molecule into two three-carbon pyruvates, yielding a net of two ATP.",
      importantPoints: [
        "The most primitive respiratory pathway, shared by all cellular life.",
        "Operates completely anaerobically in the cytosol, independent of oxygen.",
        "Reduces two NAD+ molecules into two NADH reduction equivalents."
      ],
      formula: "Glucose + 2 NAD+ + 2 ADP + 2 Pi -> 2 Pyruvate + 2 NADH + 2 ATP + 2 H2O",
      shortSummary: "Anaerobically cleaves single glucose molecules into pyruvates to gain immediate, ATP and NADH currencies.",
      typableText: "Glycolysis breaks down glucose molecules anaerobically within the cytoplasm, producing custom pyruvate molecules, a net of two ATP, and NADH reduction equivalents.",
      bengaliExplanation: "কোষের সাইটোপ্লাজমে বা সাইটোসলে সংঘটিত একটি অবাত শ্বসন প্রক্রিয়া যেখানে এক অণু গ্লুকোজ ভেঙে দুই অণু পাইরুভেট ও দুই অণু ATP তৈরি হয়।",
      examples: ["Anaerobic respiration in muscle during run", "Yeast fermentation initialization process"]
    },
    {
      id: "topic_krebs_cycle",
      name: "The Krebs Cycle (Citric Acid Cycle)",
      definition: "A cyclic series of biochemical reactions in the mitochondrial matrix that oxidizes acetyl-CoA, releasing carbon dioxide and yielding NADH, FADH2, and ATP.",
      importantPoints: [
        "Takes place inside the mitochondrial matrix of eukaryotic cells.",
        "Oxidizes Acetyl-CoA derived from carbohydrates, fats, or proteins.",
        "Yields high-energy electron carriers: 3 NADH and 1 FADH2 per turn."
      ],
      formula: "Acetyl-CoA + 3 NAD+ + FAD + ADP + Pi + 2 H2O -> CoA-SH + 3 NADH + 3 H+ + FADH2 + ATP + 2 CO2",
      shortSummary: "Cyclically breaks down acetyl molecules in mitochondria to generate electron transfer power cargo.",
      typableText: "The Krebs cycle oxidizes acetyl molecules cyclically within the mitochondria to yield essential NADH, FADH2, and ATP power outputs.",
      bengaliExplanation: "মাইটোকন্ড্রিয়ার অভ্যন্তরে সংঘটিত একটি চক্রীয় প্রক্রিয়া যেখানে অ্যাসিটাইল-কোএ জারিত হয়ে কার্বন ডাই অক্সাইড, ATP এবং উচ্চ-শক্তি সম্পন্ন NADH ও FADH2 তৈরি করে।",
      examples: ["Mitochondrial breakdown of acetyl groups", "Main glucose oxidation cycle inside human liver cells"]
    },
    {
      id: "topic_oxidative_phosphorylation",
      name: "Oxidative Phosphorylation",
      definition: "The final aerobic respiratory phase where electrons from NADH and FADH2 are transferred through the Electron Transport Chain to phosphorylate ADP into ATP using oxygen as the terminal electron acceptor.",
      importantPoints: [
        "Located on the inner mitochondrial membrane (cristae).",
        "Uses the Electron Transport Chain to establish a chemiosmotic proton gradient.",
        "Oxygen acts as the final terminal electron acceptor, forming water."
      ],
      formula: "10 NADH + 2 FADH2 + 6 O2 + 28 ADP + 28 Pi -> 10 NAD+ + 2 FAD + 12 H2O + 28 ATP",
      shortSummary: "Uses chemiosmosis and the inner membrane electron chains to synthesize massive amounts of ATP.",
      typableText: "Oxidative phosphorylation synthesizes massive ATP amounts across the inner mitochondrial membrane using oxygen and electron transport gradient channels.",
      bengaliExplanation: "মাইটোকন্ড্রিয়ার অন্তর্বর্তী পর্দায় অক্সিজেন ব্যবহার করে ইলেকট্রন প্রবাহের মাধ্যমে ADP থেকে প্রচুর পরিমাণে ATP সংশ্লেষণ করার শেষ সবাত শ্বসন ধাপ।",
      examples: ["Proton pumping across mitochondrial cristae", "ATP production under running/aerobic activity"]
    }
  ],
  flashcards: [
    {
      id: "fc_1",
      topicId: "topic_light_reactions",
      question: "Where precisely do the Light-Dependent Reactions of photosynthesis occur?",
      answer: "Across the lipid-bilayer thylakoid membrane of chloroplasts."
    },
    {
      id: "fc_2",
      topicId: "topic_calvin_cycle",
      question: "Which leaf enzyme catalyzes carbon fixation in stromal reactions?",
      answer: "Rubisco (Ribulose-1,5-bisphosphate carboxylase-oxygenase)."
    },
    {
      id: "fc_3",
      topicId: "topic_glycolysis",
      question: "Is raw oxygen required for Glycolysis to progress?",
      answer: "No, glycolysis is an anaerobic pathway that operates solely in the cytosol."
    },
    {
      id: "fc_4",
      topicId: "topic_light_reactions",
      question: "What molecules split to restore Photosystem II electrons?",
      answer: "Water molecules (H2O), releasing oxygen as a byproduct."
    }
  ],
  quizzes: [
    {
      id: "q_1",
      topicId: "topic_light_reactions",
      question: "What chemical gas is released during the photolysis step of photosynthesis?",
      options: [
        "Hydrogen gas H2",
        "Carbon dioxide CO2",
        "Oxygen gas O2",
        "Methane gas CH4"
      ],
      correctAnswer: 2,
      explanation: "Water photolysis splits H2O molecules, freeing molecular oxygen (O2) gas, which escapes into the atmosphere."
    },
    {
      id: "q_2",
      topicId: "topic_calvin_cycle",
      question: "How many ATP molecules are consumed by stroma enzymes to produce one net G3P sugar?",
      options: [
        "2 ATP",
        "6 ATP",
        "9 ATP",
        "18 ATP"
      ],
      correctAnswer: 2,
      explanation: "Anabolic synthesis of 1 G3P sugar molecule uses precisely 9 ATP and 6 NADPH molecules."
    },
    {
      id: "q_3",
      topicId: "topic_glycolysis",
      question: "In what cellular compartment does glycolysis take place?",
      options: [
        "Cytosol",
        "Mitochondrial Matrix",
        "Inner Membrane",
        "Lysozyme"
      ],
      correctAnswer: 0,
      explanation: "Glycolysis takes place anaerobically inside the cell's fluid cytosol, while aerobic respiration takes place inside Mitochondria."
    }
  ],
  examQuestions: [
    {
      id: "eq_1",
      topicId: "topic_light_reactions",
      question: "Delineate how the proton gradient is established during light capture and how it connects to chemiosmosis.",
      answerGuideline: "A perfect score requires: 1) Water photolysis in the thylakoid lumen releases protons; 2) The electron transport chain (PQ-Cytochrome b6f) pumps stroma protons inward; 3) This creates a pH/membrane potential gradient; 4) Protons flow down back to stroma through ATP Synthase rotor to force ATP phosphorylation."
    },
    {
      id: "eq_2",
      topicId: "topic_calvin_cycle",
      question: "Detail the metabolic stages of the Calvin Cycle and explain Rubisco's biological limit.",
      answerGuideline: "The essay must present: 1) Fixation: Rubisco binds CO2 to RuBP; 2) Reduction: ATP and NADPH reduce PGA to G3P; 3) RuBP Regeneration; 4) State Rubisco's competitive limit: Photorespiration, where it can fix oxygen instead of carbon when CO2 is low."
    }
  ]
};

const INITIAL_BADGES: AchievementBadge[] = [
  { id: "badge_first_upload", title: "First Ascent", description: "Successfully upload your first study material PDF or notes.", icon: "UploadCloud", unlocked: false },
  { id: "badge_word_smith", title: "Word Smith", description: "Achieve 40+ WPM on a completed typing practice Loop.", icon: "Zap", unlocked: false },
  { id: "badge_typing_legend", title: "Typing Legend", description: "Achieve 70+ WPM on a completed typing practice Loop.", icon: "Award", unlocked: false },
  { id: "badge_perfect_sync", title: "Perfect Sync", description: "Finish typing a topic summary with exactly 100% accuracy.", icon: "Trophy", unlocked: false },
  { id: "badge_streak_rookie", title: "Streak Rookie", description: "Maintain study practices 2 consecutive days or more.", icon: "Flame", unlocked: false },
  { id: "badge_insight_master", title: "Insight Master", description: "Accumulate 5 or more completed typing practice Loops.", icon: "Brain", unlocked: false },
  { id: "badge_xp_collector", title: "XP Collector", description: "Acquire a total of 500+ Cognitive XP Points.", icon: "Sparkles", unlocked: false },
  { id: "badge_elite_academic", title: "Elite Academic", description: "Upload and analyze 3 or more distinct study materials.", icon: "BookOpen", unlocked: false }
];

export default function App() {
  // Navigation: "study" | "dashboard" | "badges"
  const [currentView, setCurrentView] = useState<"study" | "dashboard" | "badges">("study");

  // Theme support
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Core Data Materials
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  // Completed Topics tracks: map of topicId -> completed
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});

  // Dynamic user statistics
  const [stats, setStats] = useState<UserStats>({
    xp: 25,
    streak: 1,
    lastStudyDate: null,
    totalTimeMin: 0,
    averageWpm: 0,
    averageAccuracy: 100,
    completedTopicsCount: 0,
    completedTypingCount: 0
  });

  // Typing History list for graphs
  const [typingHistory, setTypingHistory] = useState<TypingStats[]>([]);
  const [badges, setBadges] = useState<AchievementBadge[]>([]);

  // Modals state
  const [uploadOpen, setUploadOpen] = useState(false);

  // LOAD LOCAL STORAGE DATA ON MOUNT
  useEffect(() => {
    // Theme setup
    const savedTheme = localStorage.getItem("studytype_theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    } else {
      // Default light
      applyTheme("light");
    }

    // Load materials
    const savedMaterials = localStorage.getItem("studytype_materials");
    if (savedMaterials) {
      try {
        const parsed = JSON.parse(savedMaterials);
        setMaterials(parsed);
        if (parsed.length > 0) {
          setSelectedMaterialId(parsed[0].id);
          if (parsed[0].topics?.length > 0) {
            setSelectedTopicId(parsed[0].topics[0].id);
          }
        }
      } catch (err) {
        setMaterials([DEFAULT_MATERIAL]);
        setSelectedMaterialId(DEFAULT_MATERIAL.id);
        setSelectedTopicId(DEFAULT_MATERIAL.topics[0].id);
      }
    } else {
      // Inject preloaded courses
      setMaterials([DEFAULT_MATERIAL]);
      setSelectedMaterialId(DEFAULT_MATERIAL.id);
      setSelectedTopicId(DEFAULT_MATERIAL.topics[0].id);
      localStorage.setItem("studytype_materials", JSON.stringify([DEFAULT_MATERIAL]));
    }

    // Load progress checks
    const savedCompleted = localStorage.getItem("studytype_completed_topics");
    if (savedCompleted) {
      try {
        setCompletedTopics(JSON.parse(savedCompleted));
      } catch (e) {}
    }

    // Load stats
    const savedStats = localStorage.getItem("studytype_stats");
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats));
      } catch (e) {}
    }

    // Load history
    const savedHistory = localStorage.getItem("studytype_history");
    if (savedHistory) {
      try {
        setTypingHistory(JSON.parse(savedHistory));
      } catch (e) {}
    }

    // Load badges
    const savedBadges = localStorage.getItem("studytype_badges");
    if (savedBadges) {
      try {
        setBadges(JSON.parse(savedBadges));
      } catch (e) {
        setBadges(INITIAL_BADGES);
      }
    } else {
      setBadges(INITIAL_BADGES);
      localStorage.setItem("studytype_badges", JSON.stringify(INITIAL_BADGES));
    }
  }, []);

  // Theme application
  const applyTheme = (t: "light" | "dark") => {
    const root = window.document.documentElement;
    if (t === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    applyTheme(nextTheme);
    localStorage.setItem("studytype_theme", nextTheme);
  };

  // PERSIST TO STORAGE HELPERS
  const saveMaterialsList = (updated: StudyMaterial[]) => {
    setMaterials(updated);
    localStorage.setItem("studytype_materials", JSON.stringify(updated));
  };

  const saveStatsData = (updated: UserStats) => {
    setStats(updated);
    localStorage.setItem("studytype_stats", JSON.stringify(updated));
  };

  const saveBadgeState = (updated: AchievementBadge[]) => {
    setBadges(updated);
    localStorage.setItem("studytype_badges", JSON.stringify(updated));
  };

  const handleSelectMaterial = (id: string) => {
    setSelectedMaterialId(id);
    const mat = materials.find(m => m.id === id);
    if (mat && mat.topics?.length > 0) {
      setSelectedTopicId(mat.topics[0].id);
    } else {
      setSelectedTopicId(null);
    }
  };

  const handleDeleteMaterial = (id: string) => {
    const filtered = materials.filter(m => m.id !== id);
    saveMaterialsList(filtered);
    if (filtered.length > 0) {
      setSelectedMaterialId(filtered[0].id);
      if (filtered[0].topics?.length > 0) {
        setSelectedTopicId(filtered[0].topics[0].id);
      } else {
        setSelectedTopicId(null);
      }
    } else {
      setSelectedMaterialId(null);
      setSelectedTopicId(null);
    }
  };

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
  };

  const handleAddXp = (amount: number) => {
    const updatedStats = {
      ...stats,
      xp: stats.xp + amount
    };
    saveStatsData(updatedStats);
    checkXPCollectorBadge(updatedStats.xp);
  };

  // CHECK AND UNLOCK BADGES
  const checkXPCollectorBadge = (currentXp: number) => {
    if (currentXp >= 500) {
      unlockBadge("badge_xp_collector");
    }
  };

  const unlockBadge = (badgeId: string) => {
    let changed = false;
    const updated = badges.map(b => {
      if (b.id === badgeId && !b.unlocked) {
        changed = true;
        return { ...b, unlocked: true, unlockedAt: new Date().toLocaleDateString() };
      }
      return b;
    });
    if (changed) {
      saveBadgeState(updated);
    }
  };

  // UPLOAD METADATA HANDLERS
  const handleUploadSuccess = (newMaterial: StudyMaterial) => {
    const updated = [newMaterial, ...materials];
    saveMaterialsList(updated);
    setSelectedMaterialId(newMaterial.id);
    if (newMaterial.topics?.length > 0) {
      setSelectedTopicId(newMaterial.topics[0].id);
    } else {
      setSelectedTopicId(null);
    }

    // Badge triggers
    unlockBadge("badge_first_upload");

    if (updated.length >= 3) {
      unlockBadge("badge_elite_academic");
    }

    // Award XP bonus
    handleAddXp(100);
  };

  const handleUpdateMaterial = (updatedMaterial: StudyMaterial) => {
    const updated = materials.map(m => m.id === updatedMaterial.id ? updatedMaterial : m);
    saveMaterialsList(updated);
  };

  // COMPLETE HANDLER FOR PRACTICING TYPING
  const handleCompleteTyping = (newStats: TypingStats) => {
    if (!selectedTopicId) return;

    // Persist completed state for this specific topic
    const nextCompleted = {
      ...completedTopics,
      [selectedTopicId]: true
    };
    setCompletedTopics(nextCompleted);
    localStorage.setItem("studytype_completed_topics", JSON.stringify(nextCompleted));

    // Save history item
    const nextHistory = [...typingHistory, newStats];
    setTypingHistory(nextHistory);
    localStorage.setItem("studytype_history", JSON.stringify(nextHistory));

    // Update general averages
    const totalRuns = nextHistory.length;
    const avgWpm = Math.round(nextHistory.reduce((sum, h) => sum + h.wpm, 0) / totalRuns);
    const avgAcc = Math.round(nextHistory.reduce((sum, h) => sum + h.accuracy, 0) / totalRuns);

    // Calculate Streak
    let newStreak = stats.streak;
    const todayStr = new Date().toDateString();
    
    if (stats.lastStudyDate) {
      const lastDate = new Date(stats.lastStudyDate);
      const diffTime = Math.abs(new Date(todayStr).getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1; // reset streak if missed a day
      }
    } else {
      newStreak = 1;
    }

    // Update overall Stats
    const nextStatsObj: UserStats = {
      ...stats,
      xp: stats.xp + 50, // completions grant 50 XP
      streak: newStreak,
      lastStudyDate: todayStr,
      averageWpm: avgWpm,
      averageAccuracy: avgAcc,
      completedTypingCount: totalRuns,
      completedTopicsCount: Object.keys(nextCompleted).length
    };
    saveStatsData(nextStatsObj);

    // Badge calculations on typing stats
    if (newStats.wpm >= 40) {
      unlockBadge("badge_word_smith");
    }
    if (newStats.wpm >= 70) {
      unlockBadge("badge_typing_legend");
    }
    if (newStats.accuracy === 100) {
      unlockBadge("badge_perfect_sync");
    }
    if (newStreak >= 2) {
      unlockBadge("badge_streak_rookie");
    }
    if (totalRuns >= 5) {
      unlockBadge("badge_insight_master");
    }
    
    checkXPCollectorBadge(nextStatsObj.xp);
  };

  // Find active content objects
  const activeMaterial = materials.find(m => m.id === selectedMaterialId) || null;
  const activeTopic = activeMaterial?.topics.find(t => t.id === selectedTopicId) || null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-200">
      
      {/* Navigation Headers */}
      <Header
        materials={materials}
        selectedMaterialId={selectedMaterialId}
        onSelectMaterial={handleSelectMaterial}
        onDeleteMaterial={handleDeleteMaterial}
        stats={stats}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenUpload={() => setUploadOpen(true)}
        onViewStats={() => setCurrentView("dashboard")}
        onViewBadges={() => setCurrentView("badges")}
        currentView={currentView}
        onSetView={setCurrentView}
      />

      {/* Main Container Views */}
      <main className="max-w-7xl mx-auto min-h-[calc(100vh-66px)]">
        {currentView === "study" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-66px)]">
            
            {/* Split Sidebar Frame */}
            <div className="lg:col-span-3 border-b lg:border-b-0">
              <LeftPanel
                material={activeMaterial}
                selectedTopicId={selectedTopicId}
                onSelectTopic={handleSelectTopic}
                completedTopics={completedTopics}
              />
            </div>

            {/* Split Mid Guide Frame */}
            <div className="lg:col-span-5 border-b lg:border-b-0">
              <CenterPanel
                material={activeMaterial}
                selectedTopic={activeTopic}
                onAddXp={handleAddXp}
                onUpdateMaterial={handleUpdateMaterial}
              />
            </div>

            {/* Split Right Typing Practice Frame */}
            <div className="lg:col-span-4">
              <RightPanel
                selectedTopic={activeTopic}
                onCompleteTyping={handleCompleteTyping}
                typingHistory={typingHistory}
              />
            </div>

          </div>
        )}

        {/* Dynamic overall dashboard stats page */}
        {currentView === "dashboard" && (
          <Dashboard
            stats={stats}
            typingHistory={typingHistory}
            badges={badges}
            materials={materials}
          />
        )}

        {/* Trophy Room Specific subset panel */}
        {currentView === "badges" && (
          <div className="p-6 max-w-7xl mx-auto space-y-6 select-none">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-6 h-6 text-indigo-500" />
                <span>Rewards & Achievement Trophies</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Level up your skills, finish active recall challenges, and unlock academic badging.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {badges.map((badge) => (
                <div 
                  key={badge.id}
                  className={`border p-5 rounded-2xl flex gap-4 transition items-start ${
                    badge.unlocked
                      ? "bg-white border-indigo-200/50 dark:bg-slate-900 dark:border-violet-800/50 shadow-md shadow-indigo-650/5"
                      : "bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/50 dark:border-slate-850 opacity-55"
                  }`}
                >
                  <div className={`p-3 rounded-xl shrink-0 ${
                    badge.unlocked
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-550"
                  }`}>
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-sans font-extrabold text-sm text-slate-800 dark:text-slate-100">
                      {badge.title}
                    </h4>
                    <p className="text-xs text-slate-400 dark:text-slate-450 leading-relaxed font-sans">
                      {badge.description}
                    </p>
                    {badge.unlocked ? (
                      <div className="flex gap-1.5 items-center pt-2 text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Unlocked Ref: {badge.unlockedAt}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 tracking-wider pt-2 block font-mono">
                        LOCKED
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Extracted Course Upload Modal */}
      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />

    </div>
  );
}
