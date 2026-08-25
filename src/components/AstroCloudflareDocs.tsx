import { useState } from "react";
import { X, Server, Copy, Check, Terminal, ExternalLink, Code2, ShieldCheck, Database } from "lucide-react";

interface AstroCloudflareDocsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AstroCloudflareDocs({ isOpen, onClose }: AstroCloudflareDocsProps) {
  const [activeCodeTab, setActiveCodeTab] = useState<"astroConfig" | "serverlessApi" | "wranglerToml">("astroConfig");
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const ASTRO_CONFIG_CODE = `// astro.config.mjs
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  output: 'server', // Server-side rendering (SSR) mode
  adapter: cloudflare({
    imageService: 'cloudflare',
    platformProxy: {
      enabled: true, // Enables local testing of Cloudflare KV & bindings
    },
  }),
  integrations: [tailwind(), react()],
});`;

  const SERVERLESS_API_CODE = `// src/pages/api/process-script.ts
import type { APIRoute } from 'astro';
import { GoogleGenAI, Type } from '@google/genai';

export const prerender = false; // Runs serverless on Cloudflare Workers

export const POST: APIRoute = async ({ request, locals, cookies }) => {
  try {
    const body = await request.json();
    const { character, rawScript, projectTitle } = body;

    if (!rawScript) {
      return new Response(JSON.stringify({ error: 'Naskah kasar tidak boleh kosong' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Access Cloudflare Workers Runtime & KV Bindings
    const runtime = (locals as any).runtime;
    const kv = runtime?.env?.VOICE_SCRIPTS_KV;
    const apiKey = runtime?.env?.GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY;

    const ai = new GoogleGenAI({ apiKey });

    // Generate Structured Animation Dubbing Script
    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: \`Analisis naskah siswa untuk dubbing animasi karakter \${character.name}...\`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsedResult = JSON.parse(response.text || '{}');

    // Persist to Cloudflare KV with Session Cookie Tracking
    let sessionId = cookies.get('voice_session_id')?.value;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      cookies.set('voice_session_id', sessionId, {
        path: '/',
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 hari
      });
    }

    if (kv) {
      const scriptId = \`script:\${sessionId}:\${Date.now()}\`;
      await kv.put(scriptId, JSON.stringify(parsedResult), {
        expirationTtl: 60 * 60 * 24 * 30,
      });
    }

    return new Response(JSON.stringify({ success: true, data: parsedResult }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};`;

  const WRANGLER_TOML_CODE = `# wrangler.toml - Cloudflare Workers & KV Configuration
name = "sulih-suara-animasi-astro"
main = "./dist/_worker.js"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

# Cloudflare KV Storage Namespace Binding
[[kv_namespaces]]
binding = "VOICE_SCRIPTS_KV"
id = "<YOUR_CLOUDFLARE_KV_NAMESPACE_ID>"
preview_id = "<YOUR_CLOUDFLARE_PREVIEW_KV_ID>"

# Environment Variables
[vars]
GEMINI_API_KEY = "MY_GEMINI_API_KEY"`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl backdrop-blur-2xl bg-slate-950/85 shadow-2xl border border-white/10 text-white overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Arsitektur Astro SSR + Cloudflare KV
              </h3>
              <p className="text-xs text-white/50">
                Spesifikasi konfigurasi <code className="font-mono text-orange-300">output: 'server'</code> & adapter <code className="font-mono text-orange-300">@astrojs/cloudflare</code>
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Key highlights banner */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md p-3.5 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Code2 className="h-4 w-4 text-orange-400" />
                <span>Astro SSR Mode</span>
              </div>
              <p className="mt-1 text-white/50 text-[11px]">
                Menggunakan <code className="font-mono text-orange-300">output: 'server'</code> untuk eksekusi serverless tanpa cold-start lambat.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md p-3.5 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Database className="h-4 w-4 text-emerald-400" />
                <span>Cloudflare KV Storage</span>
              </div>
              <p className="mt-1 text-white/50 text-[11px]">
                Binding <code className="font-mono text-emerald-300">VOICE_SCRIPTS_KV</code> untuk menyimpan riwayat naskah per session cookie.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md p-3.5 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-rose-400" />
                <span>Gemini AI Director</span>
              </div>
              <p className="mt-1 text-white/50 text-[11px]">
                Endpoint memproses naskah kasar menjadi penanda jeda, tag emosi, dan stability prompt.
              </p>
            </div>
          </div>

          {/* Code Tabs */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex space-x-1.5">
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("astroConfig")}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition backdrop-blur-md ${
                    activeCodeTab === "astroConfig"
                      ? "bg-white/15 text-white border border-white/20 shadow-xs"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  astro.config.mjs
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("serverlessApi")}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition backdrop-blur-md ${
                    activeCodeTab === "serverlessApi"
                      ? "bg-white/15 text-white border border-white/20 shadow-xs"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  src/pages/api/process-script.ts
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("wranglerToml")}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition backdrop-blur-md ${
                    activeCodeTab === "wranglerToml"
                      ? "bg-white/15 text-white border border-white/20 shadow-xs"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  wrangler.toml
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const code =
                    activeCodeTab === "astroConfig"
                      ? ASTRO_CONFIG_CODE
                      : activeCodeTab === "serverlessApi"
                      ? SERVERLESS_API_CODE
                      : WRANGLER_TOML_CODE;
                  copyToClipboard(code, activeCodeTab);
                }}
                className="inline-flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
              >
                {copied === activeCodeTab ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
                <span>{copied === activeCodeTab ? "Tersalin!" : "Salin Kode"}</span>
              </button>
            </div>

            {/* Code Display Area */}
            <div className="relative overflow-x-auto rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl p-4 font-mono text-xs text-orange-200">
              <pre className="leading-relaxed">
                {activeCodeTab === "astroConfig" && ASTRO_CONFIG_CODE}
                {activeCodeTab === "serverlessApi" && SERVERLESS_API_CODE}
                {activeCodeTab === "wranglerToml" && WRANGLER_TOML_CODE}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 p-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 border border-white/20 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/20 transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
