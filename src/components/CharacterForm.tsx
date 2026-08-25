import { useState } from "react";
import { User, Sparkles, Volume2, Mic, Heart, Smile, Flame, ShieldAlert, Zap, Compass, RefreshCw } from "lucide-react";
import type { CharacterProfile } from "../types";

interface CharacterFormProps {
  character: CharacterProfile;
  onChange: (updated: CharacterProfile) => void;
  onAutoGenerate?: () => void;
  isLoadingAI?: boolean;
}

const PRESET_TRAITS = [
  { label: "Lucu & Jenaka", icon: "😂" },
  { label: "Antagonis Licik", icon: "😈" },
  { label: "Pemalu & Canggung", icon: "🥺" },
  { label: "Ceria & Enerjik", icon: "✨" },
  { label: "Sarkastik & Sinis", icon: "😏" },
  { label: "Pahlawan Gagah", icon: "🛡️" },
  { label: "Bijaksana & Tenang", icon: "🧙‍♂️" },
  { label: "Penakut / Panikan", icon: "😱" },
  { label: "Robotik / Kaku", icon: "🤖" },
  { label: "Monster / Makhluk", icon: "🐲" },
];

const VOICE_AGES = [
  { value: "Anak-anak (6-12 thn)", label: "Anak-anak", subtitle: "6 - 12 thn", pitch: "Tinggi & Lincah" },
  { value: "Remaja (13-18 thn)", label: "Remaja", subtitle: "13 - 18 thn", pitch: "Dinamis & Ekspresif" },
  { value: "Dewasa Muda (19-30 thn)", label: "Dewasa Muda", subtitle: "19 - 30 thn", pitch: "Jelas & Percaya Diri" },
  { value: "Dewasa Matang (31-50 thn)", label: "Dewasa Matang", subtitle: "31 - 50 thn", pitch: "Berbobot & Karakter" },
  { value: "Lansia (50+ thn)", label: "Lansia", subtitle: "50+ thn", pitch: "Serak & Berwibawa" },
];

const SCENE_EMOTIONS = [
  { value: "Gembira & Ceria", label: "Gembira & Ceria", icon: "😄" },
  { value: "Marah & Mengancam", label: "Marah & Mengancam", icon: "😡" },
  { value: "Takut & Panik", label: "Takut & Panik", icon: "😨" },
  { value: "Sedih & Menangis", label: "Sedih & Menangis", icon: "😢" },
  { value: "Misterius & Berbisik", label: "Misterius & Berbisik", icon: "🤫" },
  { value: "Gugup & Pemalu", label: "Gugup & Pemalu", icon: "😳" },
  { value: "Heroik & Bersemangat", label: "Heroik & Bersemangat", icon: "🔥" },
  { value: "Sarkastik & Sinis", label: "Sarkastik & Sinis", icon: "😏" },
];

export function CharacterForm({ character, onChange, onAutoGenerate, isLoadingAI }: CharacterFormProps) {
  const [customTraitInput, setCustomTraitInput] = useState("");

  const handleTraitToggle = (traitLabel: string) => {
    const currentTraits = character.traits || [];
    if (currentTraits.includes(traitLabel)) {
      onChange({ ...character, traits: currentTraits.filter((t) => t !== traitLabel) });
    } else {
      onChange({ ...character, traits: [...currentTraits, traitLabel] });
    }
  };

  const handleAddCustomTrait = () => {
    if (!customTraitInput.trim()) return;
    const current = character.traits || [];
    if (!current.includes(customTraitInput.trim())) {
      onChange({ ...character, traits: [...current, customTraitInput.trim()] });
    }
    setCustomTraitInput("");
  };

  const removeTrait = (tToRemove: string) => {
    onChange({ ...character, traits: (character.traits || []).filter((t) => t !== tToRemove) });
  };

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col shadow-2xl relative overflow-hidden">
      {/* Header & Auto-Generate Trigger */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-[0.2em] text-orange-400 font-bold">
              Character Forge
            </h2>
            <p className="text-xs text-white/50">
              Konfigurasi watak, usia vokal, dan emosi adegan
            </p>
          </div>
        </div>

        {onAutoGenerate && (
          <button
            type="button"
            onClick={onAutoGenerate}
            disabled={isLoadingAI}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300 backdrop-blur-md transition hover:bg-orange-500/20 hover:border-orange-500/50 disabled:opacity-50"
            title="Generate persona acak otomatis dengan Gemini AI"
          >
            <Sparkles className={`h-3.5 w-3.5 text-orange-400 ${isLoadingAI ? "animate-spin" : ""}`} />
            <span>{isLoadingAI ? "Membuat..." : "Inspirasi Persona AI"}</span>
          </button>
        )}
      </div>

      <div className="mt-4 space-y-4">
        {/* 1. Nama Karakter */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 ml-1">
            Full Name <span className="text-orange-400">*</span>
          </label>
          <input
            type="text"
            value={character.name}
            onChange={(e) => onChange({ ...character, name: e.target.value })}
            placeholder="Contoh: Barnaby the Brave / Kiki si Kucing Detektif"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-white/30 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition backdrop-blur-md"
          />
        </div>

        {/* 2. Sifat & Karakteristik (Multi-select) */}
        <div>
          <div className="flex items-center justify-between mb-1.5 ml-1">
            <label className="text-[10px] uppercase tracking-wider text-white/50">
              Sifat / Watak Karakter <span className="text-orange-400">*</span>
            </label>
            <span className="text-[10px] text-white/40">
              Pilih 1 atau beberapa
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_TRAITS.map((item) => {
              const isSelected = (character.traits || []).includes(item.label);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleTraitToggle(item.label)}
                  className={`inline-flex items-center space-x-1 rounded-xl border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition ${
                    isSelected
                      ? "border-orange-500 bg-orange-500 text-black font-bold shadow-lg shadow-orange-500/25"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Trait Input */}
          <div className="mt-2.5 flex items-center space-x-2">
            <input
              type="text"
              value={customTraitInput}
              onChange={(e) => setCustomTraitInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomTrait();
                }
              }}
              placeholder="Tambah sifat kustom (misal: Suka ngemil, Sombong tapi baik)..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-1.5 text-xs text-slate-100 placeholder-white/30 focus:border-orange-500/50 focus:outline-none backdrop-blur-md"
            />
            <button
              type="button"
              onClick={handleAddCustomTrait}
              className="rounded-xl border border-white/10 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15 hover:border-white/20 transition"
            >
              Tambah
            </button>
          </div>

          {/* Active Traits Display */}
          {(character.traits || []).length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase text-white/40 mr-1">Aktif:</span>
              {character.traits.map((trait) => (
                <span
                  key={trait}
                  className="inline-flex items-center space-x-1 rounded-lg bg-orange-500/15 border border-orange-500/30 px-2.5 py-0.5 text-[11px] font-medium text-orange-300"
                >
                  <span>{trait}</span>
                  <button
                    type="button"
                    onClick={() => removeTrait(trait)}
                    className="ml-1 text-orange-400 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3. Usia Suara (Voice Age) */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 ml-1">
            Voice Age Category <span className="text-orange-400">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {VOICE_AGES.map((age) => {
              const isSelected = character.voiceAge === age.value;
              return (
                <button
                  key={age.value}
                  type="button"
                  onClick={() => onChange({ ...character, voiceAge: age.value })}
                  className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition backdrop-blur-md ${
                    isSelected
                      ? "border-orange-500/80 bg-orange-500/20 ring-1 ring-orange-500/50 text-white"
                      : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-slate-300"
                  }`}
                >
                  <span className="text-xs font-bold text-white">
                    {age.label}
                  </span>
                  <span className="text-[10px] text-white/40">
                    {age.subtitle}
                  </span>
                  <span className="mt-1 text-[9px] font-mono text-orange-400 line-clamp-1">
                    {age.pitch}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Emosi Adegan Utama (Scene Emotion) */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 ml-1">
            Scene Emotion Atmosphere <span className="text-orange-400">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SCENE_EMOTIONS.map((emo) => {
              const isSelected = character.sceneEmotion === emo.value;
              return (
                <button
                  key={emo.value}
                  type="button"
                  onClick={() => onChange({ ...character, sceneEmotion: emo.value })}
                  className={`flex items-center space-x-2 rounded-xl border p-2 text-left transition backdrop-blur-md ${
                    isSelected
                      ? "border-orange-500/70 bg-orange-500/20 text-orange-200 ring-1 ring-orange-500/50 font-bold shadow-xs"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  <span className="text-sm">{emo.icon}</span>
                  <span className="text-xs truncate">{emo.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Parameter Tambahan (Pitch, Pace, Gaya Bicara) */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-black/30 p-3.5 backdrop-blur-md sm:grid-cols-3">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-white/40 mb-1 ml-1">
              Tinggi Nada (Pitch)
            </label>
            <select
              value={character.pitch}
              onChange={(e) => onChange({ ...character, pitch: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-orange-500/50 focus:outline-none"
            >
              <option value="Tinggi / Cempreng">Tinggi / Cempreng (Kartun Lincah)</option>
              <option value="Sedang / Natural">Sedang / Natural (Standar)</option>
              <option value="Rendah / Berat / Menggelegar">Rendah / Berat (Antagonis / Dewasa)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-white/40 mb-1 ml-1">
              Tempo Bicara (Pace)
            </label>
            <select
              value={character.pace}
              onChange={(e) => onChange({ ...character, pace: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-orange-500/50 focus:outline-none"
            >
              <option value="Cepat & Tergesa">Cepat & Tergesa (Panik / Lucu)</option>
              <option value="Normal & Mengalir">Normal & Mengalir (Standar)</option>
              <option value="Lambat & Penuh Tekanan">Lambat & Penuh Tekanan (Mencekam)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-white/40 mb-1 ml-1">
              Gaya Bicara / Vokal
            </label>
            <input
              type="text"
              value={character.accentOrStyle || ""}
              onChange={(e) => onChange({ ...character, accentOrStyle: e.target.value })}
              placeholder="Misal: Napas terengah, suara serak"
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white placeholder-white/30 focus:border-orange-500/50 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
