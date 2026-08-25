import { useState } from "react";
import { FileText, Wand2, Lightbulb, Play, Clock, Sparkles } from "lucide-react";

interface RoughScriptInputProps {
  rawScript: string;
  onChange: (value: string) => void;
  projectTitle: string;
  onTitleChange: (title: string) => void;
  onProcessScript: () => void;
  isLoading: boolean;
}

const SAMPLE_SCRIPTS = [
  {
    title: "Misteri Lemari Rahasia (Detektif Lucu)",
    characterName: "Kiki si Kucing Detektif",
    script: `Ssst, jangan berisik! Lihat jejak kaki mentega di lantai itu.
Tunggu sebentar... bau ini... jangan-jangan tikus pencuri keju legendaris bersembunyi di dalam lemari!
Buka pintunya sekarang juga! Wahhh, ada monster berbulu! Lariiii!`,
  },
  {
    title: "Rencana Jahat Menguasai Kerajaan (Antagonis)",
    characterName: "Lord Vexius",
    script: `Kalian pikir bisa menghentikan saya? Sungguh naif.
Kristal kegelapan ini sudah menyerap seluruh kekuatan kota.
Dalam hitungan detik, kerajaan megah kalian akan runtuh menjadi abu abadi! Hahahaha!`,
  },
  {
    title: "Pertemuan Pertama dengan Raksasa Hutan (Pemalu)",
    characterName: "Lulu si Peri Hutan",
    script: `Um... permisi... apa tuan raksasa sedang lapar?
Aku... aku hanya membawakan buah beri manis dari seberang sungai.
Tolong jangan injak sayapku ya... aku sedikit takut... tapi aku ingin jadi temanmu.`,
  },
  {
    title: "Pertarungan Pamungkas di Puncak Gunung (Heroik)",
    characterName: "Ksatria Danu",
    script: `Berdiri, kawan-kawan! Kita tidak boleh menyerah di sini.
Selama api keberanian ini masih menyala di dada kita, monster bayangan tidak akan pernah menang!
Serang bersama-sama demi masa depan desa!`,
  },
];

export function RoughScriptInput({
  rawScript,
  onChange,
  projectTitle,
  onTitleChange,
  onProcessScript,
  isLoading,
}: RoughScriptInputProps) {
  const wordCount = rawScript.trim() ? rawScript.trim().split(/\s+/).length : 0;
  const estimatedSec = Math.ceil(wordCount / 2.5); // ~150 words/min = 2.5 words/sec

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col shadow-2xl relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-[0.2em] text-orange-400 font-bold">
              Rough Script Input
            </h2>
            <p className="text-xs text-white/50">
              Ketik atau tempel draf dialog sebelum diubah menjadi naskah sulih suara terstruktur
            </p>
          </div>
        </div>

        {/* Word Count & Duration Indicator */}
        <div className="flex items-center space-x-3 text-xs text-white/50 font-mono">
          <span className="inline-flex items-center space-x-1">
            <span className="font-semibold text-slate-100">{wordCount}</span>
            <span>words</span>
          </span>
          <span className="inline-flex items-center space-x-1 text-white/40">
            <Clock className="h-3.5 w-3.5" />
            <span>~{estimatedSec}s</span>
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {/* Project Title Input */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 ml-1">
            Judul Adegan / Proyek
          </label>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Misal: Adegan 03 - Pengejaran di Atap Kastil"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-white/30 focus:border-orange-500/50 focus:outline-none backdrop-blur-md"
          />
        </div>

        {/* Preset Sample Templates for quick testing */}
        <div>
          <div className="flex items-center space-x-1.5 text-[10px] uppercase tracking-wider text-white/50 mb-1.5 ml-1">
            <Lightbulb className="h-3.5 w-3.5 text-orange-400" />
            <span>Contoh Naskah Kasar Siap Uji:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_SCRIPTS.map((sample) => (
              <button
                key={sample.title}
                type="button"
                onClick={() => {
                  onChange(sample.script);
                  if (!projectTitle || projectTitle === "Naskah Sulih Suara Baru") {
                    onTitleChange(sample.title);
                  }
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-300 backdrop-blur-md"
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Raw Textarea */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 ml-1">
            Teks Dialog Kasar <span className="text-orange-400">*</span>
          </label>
          <textarea
            rows={5}
            value={rawScript}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Tulis naskah dialog kasar di sini... AI akan otomatis menganalisis intonasi, menyisipkan penanda jeda [jeda 1s], petunjuk akting emosional [bisik / teriak panik], serta setting suara karakter."
            className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-slate-100 placeholder-white/30 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 focus:outline-none leading-relaxed font-mono backdrop-blur-md"
          />
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={onProcessScript}
            disabled={isLoading || !rawScript.trim()}
            className="w-full sm:w-auto bg-orange-500 hover:bg-orange-400 text-black font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full transition-all shadow-lg shadow-orange-500/25 active:scale-98 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Sparkles className="h-4 w-4 animate-spin text-black" />
                <span>Memproses Naskah dengan AI Voice Director...</span>
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 text-black" />
                <span>Proses Naskah Sulih Suara Terstruktur</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
