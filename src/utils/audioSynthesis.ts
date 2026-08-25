import type { ScriptLine } from "../types";

// Audio synthesis helper combining Web Speech API with pause timings
export class VoiceDubbingSynthesizer {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isPlaying = false;
  private isPaused = false;
  private onLineChangeCallback?: (lineIndex: number) => void;
  private onFinishedCallback?: () => void;
  private timeoutId: any = null;

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  public stop() {
    this.isPlaying = false;
    this.isPaused = false;
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.synth) {
      this.synth.cancel();
    }
  }

  public async playScript(
    lines: ScriptLine[],
    options: {
      pitchMultiplier?: number;
      speedMultiplier?: number;
      preferredVoice?: string;
      onLineChange?: (lineIndex: number) => void;
      onFinished?: () => void;
    } = {}
  ) {
    this.stop();
    if (!this.synth || lines.length === 0) {
      options.onFinished?.();
      return;
    }

    this.isPlaying = true;
    this.onLineChangeCallback = options.onLineChange;
    this.onFinishedCallback = options.onFinished;

    const voices = this.synth.getVoices();
    // Prioritize Indonesian voice, else Malaysian, or default
    const indonesianVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("id")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("ms")) ||
      voices.find((v) => v.name.includes("Google") && v.lang.includes("id")) ||
      voices[0];

    let currentIndex = 0;

    const playNextLine = async () => {
      if (!this.isPlaying || currentIndex >= lines.length) {
        this.isPlaying = false;
        this.onFinishedCallback?.();
        return;
      }

      const line = lines[currentIndex];
      this.onLineChangeCallback?.(currentIndex);

      // Clean spoken text: remove bracket tags for speech engine
      const cleanText = line.spokenText.replace(/\[.*?\]/g, "").trim();

      // Parse pause duration from pacingTag (e.g. "[jeda 1.5s]" -> 1500ms)
      let pauseMs = 400; // default pause between lines
      const pauseMatch = line.pacingTag?.match(/jeda\s*([\d.]+)\s*s/i);
      if (pauseMatch && pauseMatch[1]) {
        pauseMs = Math.max(300, parseFloat(pauseMatch[1]) * 1000);
      } else if (line.pacingTag?.includes("napas")) {
        pauseMs = 700;
      }

      // Calculate pitch & rate based on emotion
      let pitch = options.pitchMultiplier ?? 1.0;
      let rate = options.speedMultiplier ?? 1.0;

      const emotion = (line.emotionTag || "").toLowerCase();
      if (emotion.includes("bisik")) {
        rate *= 0.85;
        pitch *= 0.9;
      } else if (emotion.includes("teriak") || emotion.includes("panik")) {
        rate *= 1.2;
        pitch *= 1.3;
      } else if (emotion.includes("marah")) {
        rate *= 1.1;
        pitch *= 1.15;
      } else if (emotion.includes("sedih")) {
        rate *= 0.8;
        pitch *= 0.85;
      } else if (emotion.includes("gugup") || emotion.includes("pemalu")) {
        rate *= 0.9;
        pitch *= 1.1;
      } else if (emotion.includes("tertawa") || emotion.includes("gembira")) {
        rate *= 1.15;
        pitch *= 1.2;
      }

      // Bound pitch and rate
      pitch = Math.max(0.5, Math.min(2.0, pitch));
      rate = Math.max(0.6, Math.min(1.8, rate));

      if (!cleanText) {
        // Just a pause
        this.timeoutId = setTimeout(() => {
          currentIndex++;
          playNextLine();
        }, pauseMs);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      if (indonesianVoice) utterance.voice = indonesianVoice;
      utterance.lang = indonesianVoice?.lang || "id-ID";
      utterance.pitch = pitch;
      utterance.rate = rate;

      utterance.onend = () => {
        if (!this.isPlaying) return;
        this.timeoutId = setTimeout(() => {
          currentIndex++;
          playNextLine();
        }, pauseMs);
      };

      utterance.onerror = (err) => {
        console.warn("Speech synthesis error on line:", err);
        if (!this.isPlaying) return;
        currentIndex++;
        playNextLine();
      };

      this.currentUtterance = utterance;
      this.synth?.speak(utterance);
    };

    playNextLine();
  }

  // Play single line
  public speakLine(
    line: ScriptLine,
    options: { pitch?: number; rate?: number } = {}
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!this.synth) {
        resolve();
        return;
      }
      this.synth.cancel();

      const cleanText = line.spokenText.replace(/\[.*?\]/g, "").trim();
      if (!cleanText) {
        resolve();
        return;
      }

      const voices = this.synth.getVoices();
      const voice =
        voices.find((v) => v.lang.toLowerCase().startsWith("id")) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("ms")) ||
        voices[0];

      const utterance = new SpeechSynthesisUtterance(cleanText);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || "id-ID";

      let pitch = options.pitch ?? 1.0;
      let rate = options.rate ?? (line.suggestedSpeed || 1.0);

      const emotion = (line.emotionTag || "").toLowerCase();
      if (emotion.includes("bisik")) {
        rate *= 0.85;
        pitch *= 0.9;
      } else if (emotion.includes("teriak") || emotion.includes("panik")) {
        rate *= 1.25;
        pitch *= 1.35;
      } else if (emotion.includes("marah")) {
        rate *= 1.1;
        pitch *= 1.15;
      } else if (emotion.includes("sedih")) {
        rate *= 0.8;
        pitch *= 0.85;
      } else if (emotion.includes("gembira")) {
        rate *= 1.15;
        pitch *= 1.2;
      }

      utterance.pitch = Math.max(0.5, Math.min(2.0, pitch));
      utterance.rate = Math.max(0.6, Math.min(1.8, rate));

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();

      this.synth.speak(utterance);
    });
  }
}

export const dubbingSynth = new VoiceDubbingSynthesizer();

// Helper to get styling class and color for emotion badges with Frosted Glass aesthetic
export function getEmotionColor(emotionTag: string): {
  bg: string;
  text: string;
  border: string;
  badge: string;
  accent: string;
} {
  const tag = (emotionTag || "").toLowerCase();

  if (tag.includes("bisik") || tag.includes("rahasia")) {
    return {
      bg: "bg-amber-500/10 backdrop-blur-md",
      text: "text-amber-300",
      border: "border-amber-500/30",
      badge: "bg-amber-500/20 text-amber-300 border border-amber-500/40",
      accent: "#f59e0b",
    };
  }
  if (tag.includes("teriak") || tag.includes("panik") || tag.includes("kaget")) {
    return {
      bg: "bg-rose-500/10 backdrop-blur-md",
      text: "text-rose-300",
      border: "border-rose-500/30",
      badge: "bg-rose-500/20 text-rose-300 border border-rose-500/40",
      accent: "#f43f5e",
    };
  }
  if (tag.includes("marah") || tag.includes("ancam") || tag.includes("geram")) {
    return {
      bg: "bg-orange-500/10 backdrop-blur-md",
      text: "text-orange-300",
      border: "border-orange-500/30",
      badge: "bg-orange-500/20 text-orange-300 border border-orange-500/40",
      accent: "#ea580c",
    };
  }
  if (tag.includes("gembira") || tag.includes("tertawa") || tag.includes("senang") || tag.includes("lucu")) {
    return {
      bg: "bg-emerald-500/10 backdrop-blur-md",
      text: "text-emerald-300",
      border: "border-emerald-500/30",
      badge: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40",
      accent: "#10b981",
    };
  }
  if (tag.includes("sedih") || tag.includes("tangis") || tag.includes("sendu")) {
    return {
      bg: "bg-sky-500/10 backdrop-blur-md",
      text: "text-sky-300",
      border: "border-sky-500/30",
      badge: "bg-sky-500/20 text-sky-300 border border-sky-500/40",
      accent: "#0ea5e9",
    };
  }
  if (tag.includes("gugup") || tag.includes("pemalu") || tag.includes("canggung")) {
    return {
      bg: "bg-fuchsia-500/10 backdrop-blur-md",
      text: "text-fuchsia-300",
      border: "border-fuchsia-500/30",
      badge: "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40",
      accent: "#d946ef",
    };
  }
  if (tag.includes("sarkastik") || tag.includes("sinis") || tag.includes("dingin")) {
    return {
      bg: "bg-violet-500/10 backdrop-blur-md",
      text: "text-violet-300",
      border: "border-violet-500/30",
      badge: "bg-violet-500/20 text-violet-300 border border-violet-500/40",
      accent: "#8b5cf6",
    };
  }
  if (tag.includes("heroik") || tag.includes("semangat") || tag.includes("berani")) {
    return {
      bg: "bg-blue-500/10 backdrop-blur-md",
      text: "text-blue-300",
      border: "border-blue-500/30",
      badge: "bg-blue-500/20 text-blue-300 border border-blue-500/40",
      accent: "#3b82f6",
    };
  }

  // Default Frosted
  return {
    bg: "bg-white/5 backdrop-blur-md",
    text: "text-slate-200",
    border: "border-white/10",
    badge: "bg-white/10 text-slate-200 border border-white/15",
    accent: "#94a3b8",
  };
}
