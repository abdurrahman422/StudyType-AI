import React, { useState, useRef } from "react";
import { 
  X, 
  Upload, 
  FileText, 
  Sparkles, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  FileDown
} from "lucide-react";

interface UploadModalProps {
  onClose: () => void;
  onUploadSuccess: (material: any) => void;
  isOpen: boolean;
}

export default function UploadModal({ onClose, onUploadSuccess, isOpen }: UploadModalProps) {
  const [activeTab, setActiveTab] = useState<"file" | "text">("file");
  const [title, setTitle] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const loadProgressMessages = [
    "Uploading your materials to private server...",
    "Gemini AI analyzing the content structure...",
    "Extracting academic core definitions...",
    "Generating formulas and key summaries...",
    "Conducting cognitive OCR text alignment...",
    "Drafting customized vocabulary flashcards...",
    "Creating interactive quick-quizzes...",
    "Identifying high-yield exam predictions...",
    "Assembling your custom StudyType kit..."
  ];

  const triggerProgressMessages = (callback: () => void) => {
    let msgIndex = 0;
    setLoadingMessage(loadProgressMessages[0]);
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % loadProgressMessages.length;
      setLoadingMessage(loadProgressMessages[msgIndex]);
    }, 3800);
    return () => clearInterval(interval);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type === "application/pdf" || file.type.startsWith("image/") || file.type === "text/plain") {
        setSelectedFile(file);
        setErrorMessage("");
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, ""));
        }
      } else {
        setErrorMessage("Please upload a PDF, image (PNG/JPEG) or a .txt file.");
      }
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const onDragLeave = () => {
    setDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === "application/pdf" || file.type.startsWith("image/") || file.type === "text/plain") {
        setSelectedFile(file);
        setErrorMessage("");
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, ""));
        }
      } else {
        setErrorMessage("Unsupported file. Support exists for PDF, PNG/JPG or text notes.");
      }
    }
  };

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleProcess = async () => {
    setErrorMessage("");
    let payload: any = { title: title.trim() };

    if (activeTab === "file") {
      if (!selectedFile) {
        setErrorMessage("Please drag and drop or select a study file.");
        return;
      }
      setLoading(true);
      const stopProgress = triggerProgressMessages(() => {});
      try {
        if (selectedFile.type === "text/plain") {
          const text = await selectedFile.text();
          payload.textContent = text;
        } else {
          const base64Data = await getBase64(selectedFile);
          payload.fileBase64 = base64Data;
          payload.mimeType = selectedFile.type;
        }

        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        stopProgress();

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Failed to process document.");
        }

        const result = await res.json();
        // Append IDs to nested results if missing
        const typedMaterial = {
          id: Date.now().toString(),
          title: result.title || title || "Course Material",
          uploadedAt: new Date().toLocaleDateString(),
          topics: (result.topics || []).map((t: any, idx: number) => ({
            ...t,
            id: `topic_${Date.now()}_${idx}`
          })),
          flashcards: (result.flashcards || []).map((f: any, idx: number) => ({
            ...f,
            id: `fc_${Date.now()}_${idx}`
          })),
          quizzes: (result.quizzes || []).map((q: any, idx: number) => ({
            ...q,
            id: `quiz_${Date.now()}_${idx}`
          })),
          examQuestions: (result.examQuestions || []).map((e: any, idx: number) => ({
            ...e,
            id: `eq_${Date.now()}_${idx}`
          }))
        };

        onUploadSuccess(typedMaterial);
        onClose();
      } catch (err: any) {
        setErrorMessage(err.message || "An error occurred during AI extraction.");
      } finally {
        setLoading(false);
      }
    } else {
      if (!pastedText.trim()) {
        setErrorMessage("Please enter or paste your class notes text.");
        return;
      }
      setLoading(true);
      const stopProgress = triggerProgressMessages(() => {});
      try {
        payload.textContent = pastedText.trim();

        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        stopProgress();

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Failed to analyze study text.");
        }

        const result = await res.json();
        const typedMaterial = {
          id: Date.now().toString(),
          title: result.title || title || "Study Notes",
          uploadedAt: new Date().toLocaleDateString(),
          topics: (result.topics || []).map((t: any, idx: number) => ({
            ...t,
            id: `topic_${Date.now()}_${idx}`
          })),
          flashcards: (result.flashcards || []).map((f: any, idx: number) => ({
            ...f,
            id: `fc_${Date.now()}_${idx}`
          })),
          quizzes: (result.quizzes || []).map((q: any, idx: number) => ({
            ...q,
            id: `quiz_${Date.now()}_${idx}`
          })),
          examQuestions: (result.examQuestions || []).map((e: any, idx: number) => ({
            ...e,
            id: `eq_${Date.now()}_${idx}`
          }))
        };

        onUploadSuccess(typedMaterial);
        onClose();
      } catch (err: any) {
        setErrorMessage(err.message || "An error occurred during text notes analysis.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-violet-500 animate-pulse" />
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">
              New Study Material
            </h3>
          </div>
          <button 
            id="close-upload-modal-btn"
            onClick={onClose}
            className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          /* Real-time Loader */
          <div className="p-10 flex flex-col items-center justify-center text-center gap-6 min-h-[350px]">
            <Loader2 className="w-12 h-12 text-indigo-600 dark:text-violet-500 animate-spin" />
            <div className="space-y-2">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 animate-pulse text-base">
                Extracting Academic Insight
              </h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs font-mono">
                {loadingMessage}
              </p>
            </div>
            <div className="w-full max-w-sm bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full w-full animate-pulse" />
            </div>
          </div>
        ) : (
          /* Form Content */
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {errorMessage && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-950 text-red-700 dark:text-red-300 rounded-xl text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Optional Title */}
            <div>
              <label htmlFor="material-title-input" className="block text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">
                Material Title (Optional)
              </label>
              <input
                id="material-title-input"
                type="text"
                placeholder="Physics Chapter 4, React Lecture Notes, etc."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 text-slate-800 dark:text-slate-100 outline-none transition"
              />
            </div>

            {/* Selection Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs">
              <button
                id="upload-tab-file"
                type="button"
                onClick={() => setActiveTab("file")}
                className={`flex-1 py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
                  activeTab === "file"
                    ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Upload PDF or Image</span>
              </button>
              <button
                id="upload-tab-text"
                type="button"
                onClick={() => setActiveTab("text")}
                className={`flex-1 py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
                  activeTab === "text"
                    ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                <FileDown className="w-4 h-4" />
                <span>Paste Text Notes</span>
              </button>
            </div>

            {activeTab === "file" ? (
              /* PDF Selection Box */
              <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                  dragOver
                    ? "border-indigo-500 dark:border-violet-500 bg-indigo-50/40 dark:bg-violet-950/20"
                    : "border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-750 bg-slate-50/50 dark:bg-slate-800/30"
                }`}
              >
                <input
                  id="pdf-file-picker"
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf, .txt, image/*"
                />

                {selectedFile ? (
                  <div className="space-y-2">
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 rounded-full inline-flex">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 max-w-xs truncate mx-auto">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-400 font-mono">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                      Replace file
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-full inline-flex">
                      <Upload className="w-8 h-8 pointer-events-none" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Drag and drop your study PDF, document, or handwritten notes image
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        AI Vision automatically transcribes sloppy handwriting, notes snapshots, PNG/JPG or PDFs up to 25MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Text Input Box */
              <div>
                <label htmlFor="notes-pasted-area" className="block text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">
                  Paste Study Text / Materials
                </label>
                <textarea
                  id="notes-pasted-area"
                  rows={8}
                  placeholder="Paste lecture logs, textbook paragraphs, or copy-pasted slides here. Gemini AI will automatically clean it, organize it, and generate your custom typing program..."
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 text-slate-800 dark:text-slate-100 outline-none transition resize-none font-sans"
                />
              </div>
            )}
            
            {/* Quick Tips */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl flex items-start gap-2 border border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <span>
                <strong>Cognitive Typing Bonus:</strong> Typing out key academic terms builds highly durable muscle memory and aids long-term retention compared to passive reading alone.
              </span>
            </div>
          </div>
        )}

        {/* Action Button */}
        {!loading && (
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <button
              id="cancel-upload-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              id="submit-upload-btn"
              type="button"
              onClick={handleProcess}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition flex items-center gap-1.5 shadow-md shadow-indigo-600/15"
            >
              <Sparkles className="w-4 h-4" />
              <span>Create Module</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
