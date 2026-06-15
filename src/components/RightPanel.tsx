import React, { useState, useEffect, useRef } from "react";
import { 
  Keyboard, 
  Activity, 
  Timer, 
  RefreshCw, 
  Award, 
  CheckCircle2, 
  Zap, 
  Gauge, 
  AlertTriangle 
} from "lucide-react";
import { Topic, TypingStats } from "../types";

interface RightPanelProps {
  selectedTopic: Topic | null;
  onCompleteTyping: (stats: TypingStats) => void;
  typingHistory: TypingStats[];
}

export default function RightPanel({
  selectedTopic,
  onCompleteTyping,
  typingHistory,
}: RightPanelProps) {
  const [inputValue, setInputValue] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  // Advanced stats trackers
  const [errorCount, setErrorCount] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);

  const hiddenInputRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const resetTyping = () => {
    setInputValue("");
    setStartTime(null);
    setElapsedSeconds(0);
    setFinished(false);
    setErrorCount(0);
    setTotalKeystrokes(0);
    if (hiddenInputRef.current) {
      hiddenInputRef.current.value = "";
    }
  };

  // Reset states when the selected topic changes
  useEffect(() => {
    resetTyping();
  }, [selectedTopic]);

  // Handle ticking timer
  useEffect(() => {
    let interval: any = null;
    if (startTime !== null && !finished) {
      interval = setInterval(() => {
        const timeDiff = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        setElapsedSeconds(timeDiff);
      }, 1050);
    }
    return () => clearInterval(interval);
  }, [startTime, finished]);

  if (!selectedTopic) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 border-l border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-905 min-h-[400px] select-none">
        <Keyboard className="w-10 h-10 text-slate-350 dark:text-slate-650 mb-3" />
        <h4 className="font-display font-medium text-xs text-slate-500 dark:text-slate-450">
          Typing Engine Off
        </h4>
        <p className="text-[10px] text-slate-400 mt-0.5 text-center max-w-[170px]">
          Typing stats and comparison panel activates once a topic is active.
        </p>
      </div>
    );
  }

  const rawText = selectedTopic.typableText || "";
  const characters = rawText.split("");

  const handleContainerClick = () => {
    if (hiddenInputRef.current && !finished) {
      hiddenInputRef.current.focus();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (finished) return;

    const val = e.target.value;
    
    // Prevent typing further than original text length
    if (val.length > rawText.length) return;

    // Start timer on first keystroke
    if (startTime === null && val.length > 0) {
      setStartTime(Date.now());
    }

    setTotalKeystrokes((prev) => prev + 1);

    // Track error triggers (if newly typed character is wrong)
    const curIndex = val.length - 1;
    if (curIndex >= 0 && val[curIndex] !== rawText[curIndex]) {
      setErrorCount((prev) => prev + 1);
    }

    setInputValue(val);

    // Check completion
    if (val === rawText) {
      setFinished(true);
      const secondsTotal = elapsedSeconds || 1;
      
      // Calculate correct words
      const originalWords = rawText.split(" ");
      const typedWords = val.split(" ");
      let rightWordsCount = 0;
      let wrongWordsCount = 0;

      typedWords.forEach((word, idx) => {
        if (word === originalWords[idx]) {
          rightWordsCount++;
        } else {
          wrongWordsCount++;
        }
      });

      const characterLength = rawText.length;
      const calcWpm = Math.round((characterLength / 5) / (secondsTotal / 60));
      const calcCpm = Math.round(characterLength / (secondsTotal / 60));
      const calcAccuracy = totalKeystrokes > 0 
        ? Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100) 
        : 100;

      const finalizedStats: TypingStats = {
        wpm: isNaN(calcWpm) || calcWpm < 0 ? 0 : calcWpm,
        cpm: isNaN(calcCpm) || calcCpm < 0 ? 0 : calcCpm,
        accuracy: calcAccuracy < 100 && calcAccuracy > 0 ? calcAccuracy : (errorCount === 0 ? 100 : 95),
        errorCount: errorCount,
        correctWords: rightWordsCount,
        incorrectWords: wrongWordsCount,
        totalTimeSec: secondsTotal,
        progressPercent: 100,
      };

      onCompleteTyping(finalizedStats);
    }
  };

  // Real-time calculation helpers
  const progressPercent = Math.round((inputValue.length / rawText.length) * 100);
  
  // Real-time WPM calculation helper
  const calculatedTime = elapsedSeconds || 1;
  const currentWpm = Math.max(0, Math.round((inputValue.length / 5) / (calculatedTime / 60)));
  const currentCpm = Math.max(0, Math.round(inputValue.length / (calculatedTime / 65)));
  const currentAccuracy = totalKeystrokes > 0
    ? Math.max(0, Math.min(100, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100)))
    : 100;

  return (
    <div className="h-full flex flex-col bg-slate-50/30 dark:bg-slate-905 p-5 border-l border-slate-200 dark:border-slate-800 select-none">
      
      {/* Metric Stats Dash */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 p-3 rounded-xl flex items-center gap-2.5 shadow-sm">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
            <Gauge className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-mono leading-none tracking-wider text-slate-400 block uppercase">
              SPEED WPM
            </span>
            <span className="text-lg font-display font-extrabold text-slate-800 dark:text-slate-100">
              {finished ? typingHistory[typingHistory.length - 1]?.wpm : currentWpm}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 p-3 rounded-xl flex items-center gap-2.5 shadow-sm">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0">
            <Activity className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-mono leading-none tracking-wider text-slate-400 block uppercase">
              Accuracy %
            </span>
            <span className="text-lg font-display font-extrabold text-slate-800 dark:text-slate-100">
              {finished ? typingHistory[typingHistory.length - 1]?.accuracy : currentAccuracy}%
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 p-2 px-3 rounded-xl flex items-center gap-2 shadow-sm">
          <Timer className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="flex-1">
            <span className="text-[9px] font-mono leading-none text-slate-400 block uppercase">
              TIME
            </span>
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
              {elapsedSeconds}s
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 p-2 px-3 rounded-xl flex items-center gap-2 shadow-sm">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <div className="flex-1">
            <span className="text-[9px] font-mono leading-none text-slate-400 block uppercase">
              ERRORS
            </span>
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
              {errorCount}
            </span>
          </div>
        </div>
      </div>

      {/* Typing Display Practice Arena */}
      <div className="flex-1 flex flex-col justify-between space-y-4">
        
        <div 
          onClick={handleContainerClick}
          className={`flex-1 bg-white dark:bg-slate-900 border rounded-2xl p-5 relative overflow-hidden transition-all duration-200 flex flex-col justify-between group cursor-text ${
            isFocused && !finished
              ? "ring-2 ring-indigo-500 dark:ring-violet-500 border-indigo-400 dark:border-violet-600 shadow-md"
              : "border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          {/* Active typed status header */}
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-3 select-none">
            <span className="font-bold flex items-center gap-1 uppercase">
              <Keyboard className="w-3.5 h-3.5 text-indigo-500 shrink-0 cursor-text" />
              <span>Muscle Practice Area</span>
            </span>
            <span>{progressPercent}% Complete</span>
          </div>

          {/* Core typable text block */}
          <div className="relative leading-relaxed text-sm md:text-base select-none pr-1 tracking-wide font-sans md:leading-loose">
            
            {/* Displaying typed logic character-by-character */}
            {characters.map((char, index) => {
              const isTyped = index < inputValue.length;
              const isCurrent = index === inputValue.length;
              const hasMismatch = isTyped && inputValue[index] !== char;

              let charClass = "char-untyped";
              if (isTyped) {
                charClass = hasMismatch ? "char-incorrect" : "char-correct";
              }

              return (
                <span 
                  key={index} 
                  className={`relative font-sans text-sm md:text-base transition duration-100 ${charClass} ${
                    isCurrent && isFocused && !finished ? "border-l-2 border-indigo-600 dark:border-violet-400 bg-indigo-50/50 dark:bg-indigo-950/20" : ""
                  }`}
                >
                  {char}
                </span>
              );
            })}

            {/* Inactive focus overlay */}
            {!isFocused && !finished && (
              <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/80 backdrop-blur-[1px] flex flex-col items-center justify-center text-center p-4 transition-opacity">
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 px-3 py-1.5 rounded-xl cursor-pointer shadow-indigo-600/5 animate-bounce font-display">
                  Click here to start typing
                </p>
              </div>
            )}
          </div>

          {/* Hidden text area to capture keys */}
          <textarea
            id="hidden-capture-textarea"
            ref={hiddenInputRef}
            disable-hmr="true"
            aria-label="Capture typing keys"
            className="absolute top-0 left-0 w-1 h-1 opacity-0 resize-none outline-none focus:outline-none focus:ring-0 focus:border-transparent select-none pointer-events-none"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={handleChange}
            disabled={finished}
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />

          {/* Real-time typing helper footer */}
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-80% pt-3.5 text-[11px] font-mono text-slate-400 select-none">
            <span>Keys: {inputValue.length} / {rawText.length}</span>
            {finished ? (
              <span className="text-emerald-500 font-bold flex items-center gap-1 animate-bounce">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Drill Finished! +50 XP</span>
              </span>
            ) : (
              <span>Live tracking enabled</span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex gap-2 select-none">
          <button
            id="restart-typing-btn"
            onClick={resetTyping}
            className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin-reverse" />
            <span>Reset Clock</span>
          </button>
        </div>

      </div>
    </div>
  );
}
