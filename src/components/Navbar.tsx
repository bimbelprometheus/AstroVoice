import { Sparkles, History, Server, FileText, RefreshCw, Volume2, Film } from "lucide-react";

interface NavbarProps {
  historyCount: number;
  onOpenHistory: () => void;
  onOpenAstroDocs: () => void;
  onNewProject: () => void;
  onRandomCharacter: () => void;
  isLoadingCharacter: boolean;
}

export function Navbar({
  historyCount,
  onOpenHistory,
  onOpenAstroDocs,
  onNewProject,
  onRandomCharacter,
  isLoadingCharacter,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950/40 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 font-black text-black shadow-lg shadow-orange-500/25">
            <span className="text-base font-black italic">A</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                AstroVoice <span className="text-xs font-normal text-white/40 ml-1 hidden sm:inline">CF-Server-Mode</span>
              </h1>
              <span className="inline-flex items-center rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] font-mono font-medium text-orange-400 border border-orange-500/30">
                Astro SSR + KV
              </span>
            </div>
            <p className="text-[11px] text-white/50 hidden sm:block">
              Studio Naskah Animasi & Voice Director AI
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Status Badge */}
          <div className="hidden lg:flex items-center space-x-2 text-[11px] font-mono bg-black/40 px-3 py-1.5 rounded-full border border-white/10">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 font-semibold">ADAPTER: CLOUDFLARE</span>
          </div>

          {/* AI Random Persona Generator */}
          <button
            type="button"
            onClick={onRandomCharacter}
            disabled={isLoadingCharacter}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300 backdrop-blur-md transition hover:bg-orange-500/20 hover:border-orange-500/50 disabled:opacity-50"
            title="Generate karakter dan ide naskah acak dengan AI"
          >
            <Sparkles className={`h-3.5 w-3.5 text-orange-400 ${isLoadingCharacter ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Acak Karakter AI</span>
            <span className="sm:hidden">Acak AI</span>
          </button>

          {/* Astro + Cloudflare KV Docs Modal Trigger */}
          <button
            type="button"
            onClick={onOpenAstroDocs}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:bg-white/10 hover:border-white/20"
            title="Lihat Arsitektur Astro SSR & Cloudflare KV"
          >
            <Server className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden md:inline">Arsitektur Cloudflare KV</span>
            <span className="md:hidden">Astro KV</span>
          </button>

          {/* History Drawer Trigger */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="relative inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:bg-white/10 hover:border-white/20"
            title="Buka riwayat naskah tersimpan (Session Cookie / KV)"
          >
            <History className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">Riwayat Naskah</span>
            {historyCount > 0 && (
              <span className="inline-flex items-center justify-center rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-black leading-none">
                {historyCount}
              </span>
            )}
          </button>

          {/* New Project Reset */}
          <button
            type="button"
            onClick={onNewProject}
            className="inline-flex items-center rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 backdrop-blur-md transition hover:bg-white/10 hover:border-white/20 hover:text-white"
            title="Reset form / Naskah Baru"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
