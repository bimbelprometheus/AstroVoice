import { useState } from "react";
import { History, X, Trash2, Download, Search, Check, FileText, ArrowRight, Server, ShieldCheck } from "lucide-react";
import type { ProcessedScript, SessionHistorySummary } from "../types";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  historyItems: ProcessedScript[];
  onSelectScript: (script: ProcessedScript) => void;
  onDeleteScript: (id: string) => void;
  sessionId?: string;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  historyItems,
  onSelectScript,
  onDeleteScript,
  sessionId,
}: HistoryDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  if (!isOpen) return null;

  const filtered = historyItems.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.character.name.toLowerCase().includes(q) ||
      item.rawScript.toLowerCase().includes(q)
    );
  });

  const handleExportAllJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(historyItems, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `riwayat_sulih_suara_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md transition-opacity">
      <div className="flex h-full w-full max-w-md flex-col backdrop-blur-2xl bg-slate-950/80 shadow-2xl border-l border-white/10 text-white">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 p-4 sm:p-5">
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Riwayat Naskah Tersimpan
              </h3>
              <p className="text-[11px] text-white/50">
                Cloudflare KV & Session Cookie Storage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-white/60 hover:bg-white/10 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* KV Sync status banner */}
        <div className="bg-black/40 px-4 py-2.5 text-xs text-white/60 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Server className="h-3.5 w-3.5 text-orange-400" />
            <span className="font-mono text-[11px] truncate max-w-[200px] text-white/70">
              KV ID: {sessionId || "local-session"}
            </span>
          </div>
          <span className="inline-flex items-center space-x-1 text-[11px] text-emerald-400 font-semibold font-mono">
            <ShieldCheck className="h-3 w-3" />
            <span>Aktif & Sinkron</span>
          </span>
        </div>

        {/* Search & Export bar */}
        <div className="p-4 space-y-2.5 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, karakter, atau kalimat..."
              className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs text-white placeholder-white/30 backdrop-blur-md focus:border-orange-500/50 focus:bg-white/10 focus:outline-none transition"
            />
          </div>

          {historyItems.length > 0 && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-white/40 font-mono">
                {filtered.length} dari {historyItems.length} naskah
              </span>
              <button
                type="button"
                onClick={handleExportAllJson}
                className="inline-flex items-center space-x-1 text-[11px] font-semibold text-orange-400 hover:text-orange-300 transition"
              >
                <Download className="h-3 w-3" />
                <span>Export Semua (JSON)</span>
              </button>
            </div>
          )}
        </div>

        {/* List items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-white/40">
              <FileText className="h-10 w-10 text-white/20 mb-3" />
              <p className="text-xs font-semibold text-white">
                Belum ada naskah tersimpan
              </p>
              <p className="text-[11px] text-white/40 mt-1 max-w-[220px]">
                Proses naskah kasar di editor dan klik "Simpan Naskah"
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4 transition hover:bg-white/10 hover:border-white/20"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-2">
                    <h4 className="text-xs font-bold text-white line-clamp-1">
                      {item.title}
                    </h4>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-white/50">
                      <span className="font-bold text-orange-400 uppercase">
                        {item.character.name}
                      </span>
                      <span>•</span>
                      <span className="font-mono">{item.lines.length} Baris</span>
                      <span>•</span>
                      <span className="font-mono">~{item.estimatedTotalDurationSec}s</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteScript(item.id);
                    }}
                    className="rounded-lg p-1.5 text-white/40 hover:bg-rose-500/20 hover:text-rose-400 transition"
                    title="Hapus naskah"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 text-[11px] text-white/70 line-clamp-2 italic bg-black/30 border border-white/5 p-2.5 rounded-xl">
                  "{item.rawScript}"
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-[10px] font-mono text-white/40">
                    {new Date(item.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectScript(item);
                      onClose();
                    }}
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-orange-400 hover:text-orange-300 transition"
                  >
                    <span>Buka Naskah</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
