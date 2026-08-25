import { useState, useRef, useEffect } from "react";
import {
  Play,
  Square,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  Mic,
  Copy,
  Check,
  Download,
  Share2,
  Layers,
  Table as TableIcon,
  Eye,
  Sliders,
  RotateCcw,
  Edit3,
  Bookmark,
  ChevronRight,
  Maximize2
} from "lucide-react";
import type { ProcessedScript, ScriptLine } from "../types";
import { dubbingSynth, getEmotionColor } from "../utils/audioSynthesis";

interface InteractiveScriptViewerProps {
  script: ProcessedScript;
  onUpdateScript: (updated: ProcessedScript) => void;
  onSaveToKV: (script: ProcessedScript) => void;
}

export function InteractiveScriptViewer({
  script,
  onUpdateScript,
  onSaveToKV,
}: InteractiveScriptViewerProps) {
  const [activeTab, setActiveTab] = useState<"interactive" | "teleprompter" | "cueSheet" | "plainText">("interactive");
  const [currentLineIndex, setCurrentLineIndex] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedBadge, setSavedBadge] = useState(false);

  // Audio rehearsal state
  const [speakingLineId, setSpeakingLineId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Teleprompter speed & pitch control
  const [teleprompterSpeed, setTeleprompterSpeed] = useState<number>(1.0);
  const [teleprompterPitch, setTeleprompterPitch] = useState<number>(1.0);

  // Active line scrolling in teleprompter
  const lineRefs = useRef<{ [id: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    return () => {
      dubbingSynth.stop();
    };
  }, []);

  const handlePlayFullScript = () => {
    if (isPlayingAll) {
      dubbingSynth.stop();
      setIsPlayingAll(false);
      setCurrentLineIndex(null);
      return;
    }

    setIsPlayingAll(true);
    dubbingSynth.playScript(script.lines, {
      pitchMultiplier: teleprompterPitch,
      speedMultiplier: teleprompterSpeed * (script.voiceSettings?.speedMultiplier || 1.0),
      onLineChange: (index) => {
        setCurrentLineIndex(index);
        const line = script.lines[index];
        if (line && lineRefs.current[line.id]) {
          lineRefs.current[line.id]?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      },
      onFinished: () => {
        setIsPlayingAll(false);
        setCurrentLineIndex(null);
      },
    });
  };

  const handleSpeakSingleLine = async (line: ScriptLine) => {
    if (speakingLineId === line.id) {
      dubbingSynth.stop();
      setSpeakingLineId(null);
      return;
    }

    dubbingSynth.stop();
    setSpeakingLineId(line.id);
    await dubbingSynth.speakLine(line, {
      pitch: teleprompterPitch,
      rate: teleprompterSpeed * (line.suggestedSpeed || 1.0),
    });
    setSpeakingLineId(null);
  };

  const handleCopyFormattedText = () => {
    const textToCopy = script.lines
      .map(
        (l, i) =>
          `[${String(i + 1).padStart(2, "0")}] ${l.characterName.toUpperCase()} ${l.emotionTag} ${l.pacingTag}\n    "${l.spokenText}"\n    (Petunjuk Sutradara: ${l.actingNote})`
      )
      .join("\n\n");

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToCloudflare = () => {
    onSaveToKV(script);
    setSavedBadge(true);
    setTimeout(() => setSavedBadge(false), 2500);
  };

  // Rehearsal Microphone recorder for students
  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied or error:", err);
      alert("Akses mikrofon dibutuhkan untuk merekam latihan sulih suara.");
    }
  };

  const handleUpdateLine = (lineId: string, updatedFields: Partial<ScriptLine>) => {
    const newLines = script.lines.map((l) =>
      l.id === lineId ? { ...l, ...updatedFields } : l
    );
    onUpdateScript({ ...script, lines: newLines });
  };

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
      {/* Top Header & Metadata */}
      <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              {script.title || "Naskah Sulih Suara Terstruktur"}
            </h2>
            <span className="inline-flex items-center rounded-full bg-black/40 border border-white/10 px-2.5 py-0.5 text-xs font-mono font-medium text-emerald-400">
              {script.lines.length} Baris Dialog
            </span>
          </div>
          <p className="mt-1 text-xs text-white/50">
            Karakter: <strong className="text-white">{script.character.name}</strong> • Watak: {(script.character.traits || []).join(", ")} • Total Durasi: ~{script.estimatedTotalDurationSec}s
          </p>
        </div>

        {/* Global Controls & Save KV */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlayFullScript}
            className={`inline-flex items-center space-x-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer ${
              isPlayingAll
                ? "bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/25"
                : "bg-orange-500 hover:bg-orange-400 text-black shadow-orange-500/25"
            }`}
          >
            {isPlayingAll ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Hentikan Audio</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Audisi Suara Lengkap</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSaveToCloudflare}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:bg-white/10 hover:border-white/20"
            title="Simpan naskah ke Cloudflare KV & Session"
          >
            {savedBadge ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">Tersimpan di KV!</span>
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5 text-slate-400" />
                <span>Simpan Naskah</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyFormattedText}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:bg-white/10 hover:border-white/20"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
            <span>{copied ? "Tersalin!" : "Salin Naskah"}</span>
          </button>
        </div>
      </div>

      {/* Scene Context Banner */}
      {script.sceneSummary && (
        <div className="mt-3.5 rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md p-3.5 text-xs text-slate-300">
          <span className="font-bold text-orange-400 uppercase tracking-wider text-[10px] block sm:inline mr-2">Sinopsis Adegan:</span>
          {script.sceneSummary}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex space-x-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("interactive")}
            className={`inline-flex items-center space-x-1.5 rounded-xl px-3.5 py-1.5 text-xs transition backdrop-blur-md ${
              activeTab === "interactive"
                ? "bg-white/15 text-white border border-white/20 font-bold shadow-xs"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Teks Interaktif & Highlighting</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("teleprompter")}
            className={`inline-flex items-center space-x-1.5 rounded-xl px-3.5 py-1.5 text-xs transition backdrop-blur-md ${
              activeTab === "teleprompter"
                ? "bg-white/15 text-white border border-white/20 font-bold shadow-xs"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Mode Rehearsal & Teleprompter</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("cueSheet")}
            className={`inline-flex items-center space-x-1.5 rounded-xl px-3.5 py-1.5 text-xs transition backdrop-blur-md ${
              activeTab === "cueSheet"
                ? "bg-white/15 text-white border border-white/20 font-bold shadow-xs"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <TableIcon className="h-3.5 w-3.5" />
            <span>Tabel Cue Sutradara</span>
          </button>
        </div>

        {/* Emotion Highlight Legend */}
        <div className="hidden lg:flex items-center space-x-2 text-[11px] font-mono">
          <span className="text-white/40 font-medium">Legenda:</span>
          <span className="rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5">
            [bisik]
          </span>
          <span className="rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5">
            [teriak]
          </span>
          <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5">
            [tawa]
          </span>
          <span className="rounded-lg bg-white/10 text-white/70 border border-white/15 px-2 py-0.5">
            [jeda]
          </span>
        </div>
      </div>

      {/* Tab Content 1: Interactive Highlighting View */}
      {activeTab === "interactive" && (
        <div className="mt-4 space-y-3">
          {script.lines.map((line, idx) => {
            const emoStyle = getEmotionColor(line.emotionTag);
            const isCurrentlyActive = currentLineIndex === idx;
            const isSpeakingThis = speakingLineId === line.id;

            return (
              <div
                key={line.id}
                ref={(el) => (lineRefs.current[line.id] = el)}
                className={`group relative rounded-2xl border p-4.5 transition backdrop-blur-md ${
                  isCurrentlyActive
                    ? "border-orange-500 bg-orange-500/15 ring-2 ring-orange-500/30 shadow-lg shadow-orange-500/10"
                    : `${emoStyle.border} ${emoStyle.bg}`
                }`}
              >
                {/* Line Top Bar: Number, Character, Emotion Badge, Pacing Tag, Audio trigger */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Line Index */}
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/10 border border-white/20 text-[10px] font-bold text-white font-mono">
                      {idx + 1}
                    </span>

                    {/* Character Name */}
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      {line.characterName}
                    </span>

                    {/* Emotion Tag Pill */}
                    <span className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold tracking-tight ${emoStyle.badge}`}>
                      {line.emotionTag}
                    </span>

                    {/* Pacing / Pause Tag Pill */}
                    <span className="inline-flex items-center space-x-1 rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-xs font-mono text-white/70">
                      <Clock className="h-3 w-3 text-white/40" />
                      <span>{line.pacingTag}</span>
                    </span>

                    {/* Estimated Duration */}
                    {line.estimatedDurationSec && (
                      <span className="text-[11px] text-white/40 font-mono">
                        (~{line.estimatedDurationSec}s)
                      </span>
                    )}
                  </div>

                  {/* Single Line Audition Button */}
                  <button
                    type="button"
                    onClick={() => handleSpeakSingleLine(line)}
                    className={`inline-flex items-center space-x-1 rounded-xl border px-3 py-1 text-xs font-medium transition backdrop-blur-md ${
                      isSpeakingThis
                        ? "border-rose-500 bg-rose-500 text-white shadow-md shadow-rose-500/20"
                        : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:border-white/20 hover:text-white"
                    }`}
                    title="Dengarkan pembacaan baris ini"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{isSpeakingThis ? "Berhenti" : "Audisi"}</span>
                  </button>
                </div>

                {/* Spoken Text (Large, High Contrast) */}
                <div className="mt-3">
                  <p className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed font-sans">
                    "{line.spokenText}"
                  </p>
                </div>

                {/* Director Acting Cue / Petunjuk Akting */}
                {line.actingNote && (
                  <div className="mt-2.5 flex items-start space-x-2 rounded-xl bg-black/30 border border-white/5 p-2.5 text-xs">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400" />
                    <div className="text-slate-300">
                      <strong className="font-semibold text-white">Petunjuk Sutradara:</strong>{" "}
                      {line.actingNote}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab Content 2: Teleprompter & Live Rehearsal Studio */}
      {activeTab === "teleprompter" && (
        <div className="mt-4 space-y-4">
          {/* Rehearsal Control Deck */}
          <div className="rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl p-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handlePlayFullScript}
                  className={`inline-flex items-center space-x-2 rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer ${
                    isPlayingAll
                      ? "bg-rose-500 text-white shadow-rose-500/25"
                      : "bg-orange-500 text-black hover:bg-orange-400 shadow-orange-500/25"
                  }`}
                >
                  {isPlayingAll ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  <span>{isPlayingAll ? "Hentikan Prompter" : "Mulai Teleprompter & Audio"}</span>
                </button>

                {/* Voice Actor Microphone Rehearsal */}
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`inline-flex items-center space-x-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition ${
                    isRecording
                      ? "border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse"
                      : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  <Mic className={`h-3.5 w-3.5 ${isRecording ? "text-rose-400" : "text-slate-400"}`} />
                  <span>{isRecording ? "Sedang Merekam Suaramu..." : "Rekam Dubbing Latihan"}</span>
                </button>
              </div>

              {/* Pitch & Speed Adjustment */}
              <div className="flex items-center space-x-4 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-white/40 uppercase tracking-wider text-[10px]">Tempo:</span>
                  <select
                    value={teleprompterSpeed}
                    onChange={(e) => setTeleprompterSpeed(parseFloat(e.target.value))}
                    className="rounded-xl border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    <option value="0.75">0.75x (Lambat)</option>
                    <option value="1.0">1.0x (Normal)</option>
                    <option value="1.15">1.15x (Cepat)</option>
                    <option value="1.3">1.3x (Sangat Cepat)</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-white/40 uppercase tracking-wider text-[10px]">Pitch:</span>
                  <select
                    value={teleprompterPitch}
                    onChange={(e) => setTeleprompterPitch(parseFloat(e.target.value))}
                    className="rounded-xl border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    <option value="0.8">0.8 (Berat/Antagonis)</option>
                    <option value="1.0">1.0 (Normal)</option>
                    <option value="1.3">1.3 (Tinggi/Kartun)</option>
                    <option value="1.5">1.5 (Cempreng)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Recorded Audio Playback Bar */}
            {recordedAudioUrl && (
              <div className="mt-3 flex items-center justify-between rounded-xl bg-black/40 border border-white/10 p-3 text-xs">
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-emerald-400">Hasil Rekaman Kamu:</span>
                  <audio controls src={recordedAudioUrl} className="h-7 w-64" />
                </div>
                <a
                  href={recordedAudioUrl}
                  download={`dubbing_${script.character.name}_rehearsal.webm`}
                  className="inline-flex items-center space-x-1.5 text-slate-300 hover:text-white bg-white/5 border border-white/10 px-3 py-1 rounded-lg"
                >
                  <Download className="h-3.5 w-3.5 text-orange-400" />
                  <span>Download Audio</span>
                </a>
              </div>
            )}
          </div>

          {/* Teleprompter Scroll Box */}
          <div className="max-h-[520px] overflow-y-auto rounded-3xl border border-white/10 bg-black/50 backdrop-blur-2xl p-6 text-white space-y-4">
            {script.lines.map((line, idx) => {
              const isCurrentlyActive = currentLineIndex === idx;
              const emoStyle = getEmotionColor(line.emotionTag);

              return (
                <div
                  key={line.id}
                  ref={(el) => (lineRefs.current[line.id] = el)}
                  className={`rounded-2xl p-5 transition-all duration-300 backdrop-blur-md ${
                    isCurrentlyActive
                      ? "bg-white/10 border-2 border-orange-500 shadow-xl shadow-orange-500/20 scale-[1.01]"
                      : "bg-black/30 border border-white/5 opacity-60 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-white/50 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-orange-400">BARIS {idx + 1}</span>
                      <span>•</span>
                      <span className="font-bold text-white uppercase">{line.characterName}</span>
                      <span className={`rounded-lg px-2 py-0.5 text-xs font-bold ${emoStyle.badge}`}>
                        {line.emotionTag}
                      </span>
                      <span className="text-white/60 bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg font-mono">
                        {line.pacingTag}
                      </span>
                    </div>
                  </div>

                  <p className={`text-xl sm:text-2xl font-bold leading-relaxed font-sans transition-colors ${
                    isCurrentlyActive ? "text-orange-300" : "text-slate-100"
                  }`}>
                    "{line.spokenText}"
                  </p>

                  <p className="mt-2 text-xs text-white/50 italic">
                    💡 Petunjuk: {line.actingNote}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Content 3: Director Cue Sheet Table */}
      {activeTab === "cueSheet" && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md">
          <table className="w-full text-left text-xs text-slate-200">
            <thead className="border-b border-white/10 bg-white/5 text-[10px] font-bold uppercase tracking-wider text-white/40 font-mono">
              <tr>
                <th className="px-3 py-3">No</th>
                <th className="px-3 py-3">Karakter</th>
                <th className="px-3 py-3">Emosi & Pacing</th>
                <th className="px-4 py-3">Dialog Teks</th>
                <th className="px-3 py-3">Catatan Sutradara</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-sans">
              {script.lines.map((line, idx) => {
                const emoStyle = getEmotionColor(line.emotionTag);
                return (
                  <tr
                    key={line.id}
                    className="hover:bg-white/5 transition"
                  >
                    <td className="px-3 py-3.5 font-bold font-mono text-white">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-3.5 font-bold uppercase text-white">
                      {line.characterName}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex rounded-lg px-2 py-0.5 text-[10px] font-bold ${emoStyle.badge}`}>
                          {line.emotionTag}
                        </span>
                        <span className="font-mono text-[10px] text-white/50">
                          {line.pacingTag}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-100 text-sm">
                      "{line.spokenText}"
                    </td>
                    <td className="px-3 py-3.5 text-xs text-white/60">
                      {line.actingNote}
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleSpeakSingleLine(line)}
                        className="rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
                        title="Audisi Suara"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
