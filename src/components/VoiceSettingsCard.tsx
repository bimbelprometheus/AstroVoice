import { useState } from "react";
import { Sliders, Copy, Check, Sparkles, Volume2, ShieldCheck, Zap, Activity, Info, Mic, CheckCircle2 } from "lucide-react";
import type { VoiceSettingsRecommendation } from "../types";

interface VoiceSettingsCardProps {
  settings: VoiceSettingsRecommendation;
  characterName: string;
}

export function VoiceSettingsCard({ settings, characterName }: VoiceSettingsCardProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedDesc, setCopiedDesc] = useState(false);

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(settings.suggestedElevenLabsPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyDesc = () => {
    navigator.clipboard.writeText(settings.voiceDescription);
    setCopiedDesc(true);
    setTimeout(() => setCopiedDesc(false), 2000);
  };

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Prompt Panduan Setting Suara & Rekomendasi Stability
            </h2>
            <p className="text-xs text-white/50">
              Konfigurasi parameter AI Voice Cloning & Arahan Voice Director
            </p>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full bg-black/40 border border-white/10 px-3 py-1 text-xs font-mono font-medium text-orange-300">
          {settings.recommendedVoiceModel || "ElevenLabs / Gemini TTS"}
        </span>
      </div>

      <div className="mt-5 space-y-5">
        {/* 1. Voice Description Box */}
        <div className="rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5 font-mono">
              <Sparkles className="h-3.5 w-3.5" />
              Deskripsi Karakter Suara (Voice Persona)
            </span>
            <button
              type="button"
              onClick={handleCopyDesc}
              className="inline-flex items-center space-x-1 text-xs font-medium text-slate-300 hover:text-white transition"
            >
              {copiedDesc ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
              <span>{copiedDesc ? "Tersalin" : "Salin Deskripsi"}</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {settings.voiceDescription}
          </p>
          {settings.vocalTexture && (
            <div className="mt-3 flex items-center space-x-2 text-xs text-white/50">
              <span>Tekstur Vokal:</span>
              <span className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-0.5 font-mono text-white text-xs">
                {settings.vocalTexture}
              </span>
            </div>
          )}
        </div>

        {/* 2. Visual Sliders for Stability, Clarity & Style Exaggeration */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Stability */}
          <div className="rounded-2xl border border-white/10 bg-black/20 backdrop-blur-md p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Stability
              </span>
              <span className="font-mono font-bold text-white">
                {settings.stability}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500 shadow-sm shadow-emerald-400/50"
                style={{ width: `${settings.stability}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-white/40 leading-normal">
              {settings.stability < 50
                ? "Dinamis & sangat ekspresif (kartun/anime heboh)."
                : "Stabil & konsisten (narator / dialog tenang)."}
            </p>
          </div>

          {/* Clarity & Similarity */}
          <div className="rounded-2xl border border-white/10 bg-black/20 backdrop-blur-md p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-sky-400" />
                Clarity Boost
              </span>
              <span className="font-mono font-bold text-white">
                {settings.claritySimilarityBoost}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-500 shadow-sm shadow-sky-400/50"
                style={{ width: `${settings.claritySimilarityBoost}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-white/40 leading-normal">
              Kejelasan artikulasi vokal karakter agar tidak terdengar teredam.
            </p>
          </div>

          {/* Style Exaggeration */}
          <div className="rounded-2xl border border-white/10 bg-black/20 backdrop-blur-md p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-orange-400" />
                Style Exaggeration
              </span>
              <span className="font-mono font-bold text-white">
                {settings.styleExaggeration}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-orange-400 transition-all duration-500 shadow-sm shadow-orange-400/50"
                style={{ width: `${settings.styleExaggeration}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-white/40 leading-normal">
              Tingkat hiperbola intonasi komedi/drama animasi.
            </p>
          </div>
        </div>

        {/* 3. ElevenLabs / TTS Prompt Box with 1-click Copy */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
              <Volume2 className="h-3.5 w-3.5 text-orange-400" />
              Prompt AI Voice Generator (ElevenLabs / TTS Prompt)
            </label>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:bg-white/10"
            >
              {copiedPrompt ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
              <span>{copiedPrompt ? "Tersalin!" : "Salin Prompt"}</span>
            </button>
          </div>
          <div className="relative rounded-2xl border border-white/10 bg-black/50 backdrop-blur-xl p-3.5 font-mono text-xs text-orange-300 leading-relaxed">
            <code>{settings.suggestedElevenLabsPrompt}</code>
          </div>
        </div>

        {/* 4. Tips Sutradara untuk Voice Actor di Studio */}
        {settings.actorDeliveryTips && settings.actorDeliveryTips.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md p-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-3 font-mono">
              <Mic className="h-3.5 w-3.5 text-rose-400" />
              Panduan Voice Actor (Studio Delivery Checklist)
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {settings.actorDeliveryTips.map((tip, idx) => (
                <div key={idx} className="flex items-start space-x-2 text-xs text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
