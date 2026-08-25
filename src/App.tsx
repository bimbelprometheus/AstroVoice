import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Sparkles,
  Film,
  FileAudio,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowDown,
  RefreshCw,
  Layers,
  Wand2
} from "lucide-react";
import type { CharacterProfile, ProcessedScript } from "./types";
import { Navbar } from "./components/Navbar";
import { CharacterForm } from "./components/CharacterForm";
import { RoughScriptInput } from "./components/RoughScriptInput";
import { InteractiveScriptViewer } from "./components/InteractiveScriptViewer";
import { VoiceSettingsCard } from "./components/VoiceSettingsCard";
import { HistoryDrawer } from "./components/HistoryDrawer";
import { AstroCloudflareDocs } from "./components/AstroCloudflareDocs";

const INITIAL_CHARACTER: CharacterProfile = {
  name: "Kiki si Kucing Detektif",
  traits: ["Lucu & Jenaka", "Pemalu & Canggung", "Ceria & Enerjik"],
  voiceAge: "Anak-anak (6-12 thn)",
  sceneEmotion: "Gembira & Ceria",
  pitch: "Tinggi / Cempreng",
  pace: "Cepat & Tergesa",
  accentOrStyle: "Intonasi kartun lincah dengan jeda kaget",
};

const INITIAL_RAW_SCRIPT = `Ssst! Jangan berisik! Lihat jejak kaki mentega di lantai itu.
Tunggu sebentar... bau ini... jangan-jangan tikus pencuri keju legendaris bersembunyi di dalam lemari!
Buka pintunya sekarang juga! Wahhh, ada monster berbulu! Lariiii!`;

export default function App() {
  const [character, setCharacter] = useState<CharacterProfile>(INITIAL_CHARACTER);
  const [projectTitle, setProjectTitle] = useState("Misteri Pencuri Keju Lemari");
  const [rawScript, setRawScript] = useState(INITIAL_RAW_SCRIPT);
  const [processedScript, setProcessedScript] = useState<ProcessedScript | null>(null);

  // Loading & error states
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingCharacter, setIsLoadingCharacter] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // History & Docs Modals
  const [historyItems, setHistoryItems] = useState<ProcessedScript[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAstroDocsOpen, setIsAstroDocsOpen] = useState(false);

  // Load history from session KV on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (data.success) {
        setSessionId(data.sessionId || "");
        if (data.items) {
          setHistoryItems(data.items);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch session history:", err);
    }
  };

  // 1. Process Rough Script -> Structured Script with Gemini AI
  const handleProcessScript = async () => {
    if (!rawScript.trim()) {
      setErrorMessage("Naskah kasar siswa tidak boleh kosong.");
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/process-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character,
          rawScript,
          projectTitle,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Gagal memproses naskah.");
      }

      setProcessedScript(json.data);

      // Trigger celebratory confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });

      // Refresh history list
      fetchHistory();
    } catch (err: any) {
      console.error("Error processing script:", err);
      setErrorMessage(err.message || "Terjadi kesalahan saat memproses naskah sulih suara.");
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Random Character AI Persona Generator
  const handleAutoGenerateCharacter = async () => {
    setIsLoadingCharacter(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/generate-character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const json = await res.json();
      if (json.success && json.character) {
        const c = json.character;
        setCharacter({
          name: c.name || "Karakter Animasi",
          traits: c.traits || ["Lucu", "Ceria"],
          voiceAge: c.voiceAge || "Remaja (13-18 thn)",
          sceneEmotion: c.sceneEmotion || "Gembira & Ceria",
          pitch: c.pitch || "Sedang / Natural",
          pace: c.pace || "Normal & Mengalir",
          accentOrStyle: c.accentOrStyle || "",
          archetype: c.archetype || "",
        });

        if (c.sampleRoughScript) {
          setRawScript(c.sampleRoughScript);
        }
        if (c.name) {
          setProjectTitle(`Adegan - ${c.name}`);
        }
      }
    } catch (err: any) {
      console.error("Failed to generate character:", err);
      setErrorMessage("Gagal membuat persona karakter AI otomatis.");
    } finally {
      setIsLoadingCharacter(false);
    }
  };

  // 3. Save to KV / Session
  const handleSaveToKV = async (scriptToSave: ProcessedScript) => {
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scriptToSave),
      });
      const data = await res.json();
      if (data.success) {
        fetchHistory();
      }
    } catch (err) {
      console.error("Failed to save to KV:", err);
    }
  };

  // 4. Delete from KV / Session
  const handleDeleteHistory = async (id: string) => {
    try {
      await fetch(`/api/history/${id}`, { method: "DELETE" });
      setHistoryItems((prev) => prev.filter((item) => item.id !== id));
      if (processedScript?.id === id) {
        // Keep current viewed or reset
      }
    } catch (err) {
      console.error("Failed to delete history item:", err);
    }
  };

  // 5. Select from History
  const handleSelectFromHistory = (item: ProcessedScript) => {
    setProcessedScript(item);
    setCharacter(item.character);
    setRawScript(item.rawScript);
    setProjectTitle(item.title);
  };

  // 6. Reset Form
  const handleNewProject = () => {
    setProjectTitle("Naskah Sulih Suara Baru");
    setRawScript("");
    setProcessedScript(null);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans antialiased selection:bg-orange-500 selection:text-black relative overflow-x-hidden">
      {/* Ambient background light gradients for frosted glass refraction */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[130px]" />
        <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[500px] h-[500px] bg-emerald-500/8 rounded-full blur-[140px]" />
      </div>

      {/* Top Navbar */}
      <Navbar
        historyCount={historyItems.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenAstroDocs={() => setIsAstroDocsOpen(true)}
        onNewProject={handleNewProject}
        onRandomCharacter={handleAutoGenerateCharacter}
        isLoadingCharacter={isLoadingCharacter}
      />

      {/* Main Container */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Error Alert */}
        {errorMessage && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-500/30 bg-rose-500/10 backdrop-blur-xl p-4 text-xs font-medium text-rose-300 shadow-lg">
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-rose-400 hover:text-white transition px-2 py-1"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Top Grid: Character Creator & Rough Script Input */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Character Animation Profile (Left 6 cols on lg) */}
          <div className="lg:col-span-6">
            <CharacterForm
              character={character}
              onChange={setCharacter}
              onAutoGenerate={handleAutoGenerateCharacter}
              isLoadingAI={isLoadingCharacter}
            />
          </div>

          {/* Rough Script Input (Right 6 cols on lg) */}
          <div className="lg:col-span-6">
            <RoughScriptInput
              rawScript={rawScript}
              onChange={setRawScript}
              projectTitle={projectTitle}
              onTitleChange={setProjectTitle}
              onProcessScript={handleProcessScript}
              isLoading={isProcessing}
            />
          </div>
        </div>

        {/* Processed Script Results & Voice Settings */}
        {processedScript ? (
          <div className="space-y-6">
            {/* Interactive Dubbing Script Viewer */}
            <InteractiveScriptViewer
              script={processedScript}
              onUpdateScript={setProcessedScript}
              onSaveToKV={handleSaveToKV}
            />

            {/* Voice Settings & Stability Recommendations */}
            <VoiceSettingsCard
              settings={processedScript.voiceSettings}
              characterName={processedScript.character.name}
            />
          </div>
        ) : (
          /* Empty / Getting Started Guidance */
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 sm:p-10 text-center shadow-2xl relative overflow-hidden">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 mb-4">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Siap Mengubah Naskah Kasar Menjadi Naskah Sulih Suara Terstruktur
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-white/60 leading-relaxed">
              Konfigurasikan watak karakter di atas atau klik salah satu contoh naskah siap uji, lalu tekan{" "}
              <strong className="text-orange-400">
                "Proses Naskah Sulih Suara Terstruktur"
              </strong>
              . AI akan menyisipkan tanda jeda waktu <code className="font-mono text-orange-300">[jeda 1s]</code>, petunjuk akting emosi <code className="font-mono text-orange-300">[bisik/teriak panik]</code>, serta rekomendasi stability suara.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleProcessScript}
                disabled={isProcessing || !rawScript.trim()}
                className="inline-flex items-center space-x-2 rounded-full bg-orange-500 hover:bg-orange-400 text-black px-6 py-3 text-xs font-bold uppercase tracking-wider shadow-lg shadow-orange-500/25 transition active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <Wand2 className="h-4 w-4" />
                <span>Mulai Proses Naskah Pertama Sekarang</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* History Drawer Modal */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        historyItems={historyItems}
        onSelectScript={handleSelectFromHistory}
        onDeleteScript={handleDeleteHistory}
        sessionId={sessionId}
      />

      {/* Astro & Cloudflare SSR Architecture Modal */}
      <AstroCloudflareDocs
        isOpen={isAstroDocsOpen}
        onClose={() => setIsAstroDocsOpen(false)}
      />
    </div>
  );
}
