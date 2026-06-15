export interface Topic {
  id: string;
  name: string;
  definition: string;
  importantPoints: string[];
  formula?: string;
  shortSummary: string;
  typableText: string;
  bengaliExplanation?: string;
  examples?: string[];
}

export interface Flashcard {
  id: string;
  topicId: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  question: string;
  options: string[];
  correctAnswer: number; // 0-based index
  explanation: string;
}

export interface ExamQuestion {
  id: string;
  topicId: string;
  question: string;
  answerGuideline: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  uploadedAt: string;
  topics: Topic[];
  flashcards: Flashcard[];
  quizzes: QuizQuestion[];
  examQuestions: ExamQuestion[];
}

export interface UserStats {
  xp: number;
  streak: number;
  lastStudyDate: string | null;
  totalTimeMin: number;
  averageWpm: number;
  averageAccuracy: number;
  completedTopicsCount: number;
  completedTypingCount: number;
}

export interface TypingStats {
  wpm: number;
  cpm: number;
  accuracy: number;
  errorCount: number;
  correctWords: number;
  incorrectWords: number;
  totalTimeSec: number;
  progressPercent: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide-react icon name
  unlocked: boolean;
  unlockedAt?: string;
}

export interface WrittenRecallQuestion {
  id: string;
  topicId: string;
  topicName: string;
  type: "definition" | "concept_explanation" | "process_explanation" | "compare_and_contrast" | "long_answer";
  questionText: string;
  modelAnswerGuideline: string;
}

export interface WrittenRecallResult {
  questionId: string;
  questionText: string;
  topicName: string;
  studentAnswer: string;
  // Dynamic typing stats
  wpm: number;
  cpm: number;
  accuracy: number;
  backspaceCount: number;
  typingDurationSec: number;
  thinkingDurationSec: number;
  pauseCount: number;
  averagePauseSec: number;

  // Evaluation response from AI
  knowledgeScore: number;
  conceptMatchScore: number;
  coverageScore: number;
  topicUnderstandingScore: number;
  examReadinessScore: number;

  coveredConcepts: string[];
  missingConcepts: string[];
  incorrectStatements: string[];
  misunderstoodIdeas: string[];

  spellingErrors: string[];
  grammarErrors: string[];
  sentenceStructureIssues: string[];

  strengths: string;
  weaknesses: string;
  missingPoints: string[];
  suggestedImprovements: string;
  modelAnswerComparison: string;
}

export interface WrittenRecallSession {
  id: string;
  date: string;
  overallMasteryScore: number;
  avgKnowledgeScore: number;
  avgExamScore: number;
  avgTypingScore: number;
  avgLanguageScore: number;
  retentionScore: number;
  results: WrittenRecallResult[];
}

