import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import type { ProcessedScript, CharacterProfile, SessionHistorySummary } from "./src/types";

// In-memory KV store mapped by session ID (simulating Cloudflare KV / session persistence)
const kvStore = new Map<string, ProcessedScript[]>();

// Helper to get or generate session ID
function getSessionId(req: express.Request, res: express.Response): string {
  let sessionId = req.cookies?.voice_session_id;
  if (!sessionId) {
    sessionId = "sess_" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    res.cookie("voice_session_id", sessionId, {
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      httpOnly: true,
      sameSite: "lax",
    });
  }
  return sessionId;
}

// Lazy Gemini client helper
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));
  app.use(cookieParser());

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      framework: "Astro SSR / Cloudflare Workers Compatible",
      time: new Date().toISOString(),
    });
  });

  // 1. Process Rough Script -> Structured Animation Dubbing Script
  app.post("/api/process-script", async (req, res) => {
    try {
      const { character, rawScript, projectTitle } = req.body as {
        character: CharacterProfile;
        rawScript: string;
        projectTitle?: string;
      };

      if (!rawScript || !rawScript.trim()) {
        res.status(400).json({ error: "Naskah kasar (raw script) tidak boleh kosong." });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Anda adalah seorang Voice Director Profesional & AI Voice Prompt Engineer untuk industri animasi dan sulih suara (dubbing) profesional Indonesia.

Tugas Anda adalah menganalisis naskah kasar siswa dan mengubahnya menjadi NASKAH SULIH SUARA TERSTRUKTUR (Voiceover / Dubbing Script) dengan standar studio animasi profesional.

PROFIL KARAKTER:
- Nama Karakter: ${character.name || "Karakter Utama"}
- Sifat & Watak: ${(character.traits || []).join(", ") || "Ekspresif"}
- Usia Suara: ${character.voiceAge || "Remaja"}
- Emosi Adegan Utama: ${character.sceneEmotion || "Gembira"}
- Nada Suara (Pitch): ${character.pitch || "Sedang / Natural"}
- Tempo Bicara (Pace): ${character.pace || "Normal"}
- Gaya / Aksen: ${character.accentOrStyle || "Standar Animasi Indonesia Ekspresif"}

NASKAH KASAR SISWA:
"""
${rawScript}
"""

INSTRUKSI DETAIL:
1. Analisis setiap kalimat dan buat baris dialog terstruktur.
2. Berikan TAG EMOSI/ACTING per kalimat secara presisi dalam bahasa Indonesia (misal: [bisik], [teriak panik], [tertawa terbahak], [gugup terbata-bata], [menangis tersedu], [sarkastik tajam], [napas terengah], [nada mengancam], [tersenyum lega]).
3. Berikan TAG JEDA & PACING (misal: [jeda 0.5s], [jeda 1s], [jeda 1.5s], [napas dalam], [tarik napas kaget], [tempo cepat], [tempo lambat]).
4. Tambahkan catatan akting sutradara (actingNote) per baris untuk memandu Voice Actor (VA) mengenai intonasi, dinamika nafas, artikulasi, dan eye-contact animasi.
5. Buat PROMPT PANDUAN SETTING SUARA AI (ElevenLabs Prompt, Stability %, Clarity & Similarity Boost %, Style Exaggeration %, Pitch, Vocal Texture, Model rekomendasi).
6. Susun naskah teks lengkap yang diformat rapi dengan tag inline.
7. Hitung perkiraan durasi detik dan distribusi emosi adegan.

Keluarkan hasil HANYA dalam format JSON yang valid sesuai schema berikut.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Judul adegan atau naskah" },
              sceneSummary: { type: Type.STRING, description: "Ringkasan konteks adegan animasi dan atmosfer" },
              formattedScript: { type: Type.STRING, description: "Naskah lengkap dengan tag emosi dan jeda inline" },
              estimatedTotalDurationSec: { type: Type.NUMBER, description: "Perkiraan total durasi pembacaan dalam detik" },
              totalWordCount: { type: Type.INTEGER, description: "Total kata yang diucapkan" },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Tag kategori genre animasi (misal: Petualangan, Komedi, Shonen)",
              },
              lines: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    characterName: { type: Type.STRING },
                    emotionTag: { type: Type.STRING, description: "Tag emosi/acting misal: [bisik], [teriak panik]" },
                    pacingTag: { type: Type.STRING, description: "Tag jeda misal: [jeda 1s], [napas panjang]" },
                    spokenText: { type: Type.STRING, description: "Kalimat dialog yang diucapkan" },
                    actingNote: { type: Type.STRING, description: "Petunjuk sutradara untuk Voice Actor" },
                    suggestedPitch: { type: Type.STRING, description: "Tinggi/rendah nada untuk kalimat ini" },
                    suggestedSpeed: { type: Type.NUMBER, description: "Kecepatan relatif 0.8 - 1.3" },
                    estimatedDurationSec: { type: Type.NUMBER, description: "Durasi kalimat ini dalam detik" },
                  },
                  required: ["id", "characterName", "emotionTag", "pacingTag", "spokenText", "actingNote"],
                },
              },
              voiceSettings: {
                type: Type.OBJECT,
                properties: {
                  voiceDescription: { type: Type.STRING, description: "Deskripsi karakter vokal lengkap untuk AI Voice/Cloning" },
                  stability: { type: Type.INTEGER, description: "Rekomendasi Stability (0 - 100)" },
                  claritySimilarityBoost: { type: Type.INTEGER, description: "Rekomendasi Clarity & Similarity Boost (0 - 100)" },
                  styleExaggeration: { type: Type.INTEGER, description: "Rekomendasi Style Exaggeration untuk animasi (0 - 100)" },
                  speedMultiplier: { type: Type.NUMBER, description: "Rekomendasi kecepatan bicara dasar (0.8 - 1.3)" },
                  recommendedVoiceModel: { type: Type.STRING, description: "Model suara yang cocok (misal: ElevenLabs Multilingual v2 / Flash TTS)" },
                  vocalTexture: { type: Type.STRING, description: "Karakteristik fisik suara (serak, renyah, berat, cempreng, dll)" },
                  actorDeliveryTips: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3-5 tips praktis untuk pengisi suara di studio rekaman",
                  },
                  suggestedElevenLabsPrompt: { type: Type.STRING, description: "Prompt parameter siap copy untuk ElevenLabs Voice Design" },
                  suggestedGoogleTtsVoice: { type: Type.STRING, description: "Rekomendasi konfigurasi TTS Google/Gemini" },
                },
                required: [
                  "voiceDescription",
                  "stability",
                  "claritySimilarityBoost",
                  "styleExaggeration",
                  "speedMultiplier",
                  "recommendedVoiceModel",
                  "vocalTexture",
                  "actorDeliveryTips",
                  "suggestedElevenLabsPrompt",
                ],
              },
              emotionDistribution: {
                type: Type.OBJECT,
                description: "Persentase atau jumlah kemunculan emosi dalam adegan",
                properties: {
                  bisik: { type: Type.NUMBER },
                  panik: { type: Type.NUMBER },
                  gembira: { type: Type.NUMBER },
                  marah: { type: Type.NUMBER },
                  sedih: { type: Type.NUMBER },
                  normal: { type: Type.NUMBER },
                },
              },
            },
            required: [
              "title",
              "sceneSummary",
              "formattedScript",
              "lines",
              "voiceSettings",
              "estimatedTotalDurationSec",
              "totalWordCount",
            ],
          },
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);

      const processedScript: ProcessedScript = {
        id: "script_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
        title: projectTitle || parsed.title || "Naskah Sulih Suara Animasi",
        createdAt: new Date().toISOString(),
        character,
        rawScript,
        formattedScript: parsed.formattedScript || rawScript,
        lines: (parsed.lines || []).map((line: any, index: number) => ({
          id: line.id || `line-${index + 1}`,
          characterName: line.characterName || character.name || "Karakter",
          emotionTag: line.emotionTag || "[normal]",
          pacingTag: line.pacingTag || "[jeda 0.5s]",
          spokenText: line.spokenText || "",
          actingNote: line.actingNote || "",
          suggestedPitch: line.suggestedPitch || "Normal",
          suggestedSpeed: line.suggestedSpeed || 1.0,
          estimatedDurationSec: line.estimatedDurationSec || 2.5,
        })),
        voiceSettings: parsed.voiceSettings || {
          voiceDescription: "Suara animasi ekspresif sesuai karakter.",
          stability: 45,
          claritySimilarityBoost: 75,
          styleExaggeration: 60,
          speedMultiplier: 1.0,
          recommendedVoiceModel: "ElevenLabs Multilingual v2 / Gemini TTS",
          vocalTexture: "Ekspresif dengan intonasi dinamis",
          actorDeliveryTips: ["Perhatikan dinamika nafas sebelum mulai dialog", "Jaga artikulasi konsonan"],
          suggestedElevenLabsPrompt: "An expressive animated character voice with dynamic emotional range",
          suggestedGoogleTtsVoice: "id-ID-Standard-A",
        },
        sceneSummary: parsed.sceneSummary || "Adegan animasi dialog karakter.",
        estimatedTotalDurationSec: parsed.estimatedTotalDurationSec || 20,
        totalWordCount: parsed.totalWordCount || rawScript.split(/\s+/).length,
        emotionDistribution: parsed.emotionDistribution || { normal: 100 },
        tags: parsed.tags || ["Animasi", "Sulih Suara"],
      };

      // Automatically persist to session KV
      const sessionId = getSessionId(req, res);
      const userScripts = kvStore.get(sessionId) || [];
      userScripts.unshift(processedScript);
      // Keep up to 25 items per session
      if (userScripts.length > 25) userScripts.pop();
      kvStore.set(sessionId, userScripts);

      res.json({
        success: true,
        data: processedScript,
      });
    } catch (error: any) {
      console.error("Error in /api/process-script:", error);
      res.status(500).json({
        error: error.message || "Gagal memproses naskah sulih suara.",
      });
    }
  });

  // 2. AI Character Randomizer / Persona Generator
  app.post("/api/generate-character", async (req, res) => {
    try {
      const { theme, archetype } = req.body || {};
      const ai = getGeminiClient();

      const prompt = `Buat 1 profil karakter animasi unik dalam bahasa Indonesia untuk latihan sulih suara (voice acting).
Tema/Genre opsional: ${theme || "Bebas/Acak (Animasi Fantasi / Komedi Sekolah / Aksi Anime / Kartun Binatang)"}
Arketipe opsional: ${archetype || "Acak (Lucu / Pemalu / Antagonis Licik / Pahlawan Canggung / Maskot Lucu)"}

Buat juga contoh naskah kasar siswa (3-5 kalimat) yang penuh dinamika emosi untuk latihan.

Format output HANYA JSON sesuai schema berikut.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              traits: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              voiceAge: { type: Type.STRING },
              sceneEmotion: { type: Type.STRING },
              pitch: { type: Type.STRING },
              pace: { type: Type.STRING },
              accentOrStyle: { type: Type.STRING },
              archetype: { type: Type.STRING },
              sampleRoughScript: { type: Type.STRING },
              characterBackstory: { type: Type.STRING },
            },
            required: [
              "name",
              "traits",
              "voiceAge",
              "sceneEmotion",
              "pitch",
              "pace",
              "sampleRoughScript",
              "characterBackstory",
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ success: true, character: parsed });
    } catch (error: any) {
      console.error("Error generating character:", error);
      res.status(500).json({ error: error.message || "Gagal mengenerate karakter AI." });
    }
  });

  // 3. History Management (Session / Cloudflare KV simulation)
  app.get("/api/history", (req, res) => {
    const sessionId = getSessionId(req, res);
    const scripts = kvStore.get(sessionId) || [];

    const summaries: SessionHistorySummary[] = scripts.map((s) => ({
      id: s.id,
      title: s.title,
      characterName: s.character?.name || "Karakter",
      sceneEmotion: s.character?.sceneEmotion || "Normal",
      traits: s.character?.traits || [],
      createdAt: s.createdAt,
      lineCount: s.lines?.length || 0,
      totalDurationSec: s.estimatedTotalDurationSec || 0,
    }));

    res.json({
      success: true,
      sessionId,
      total: scripts.length,
      history: summaries,
      items: scripts,
    });
  });

  app.post("/api/history", (req, res) => {
    const sessionId = getSessionId(req, res);
    const script = req.body as ProcessedScript;

    if (!script || !script.id) {
      res.status(400).json({ error: "Data naskah tidak valid." });
      return;
    }

    const scripts = kvStore.get(sessionId) || [];
    const existingIndex = scripts.findIndex((s) => s.id === script.id);
    if (existingIndex >= 0) {
      scripts[existingIndex] = script;
    } else {
      scripts.unshift(script);
    }
    if (scripts.length > 25) scripts.pop();
    kvStore.set(sessionId, scripts);

    res.json({ success: true, count: scripts.length });
  });

  app.delete("/api/history/:id", (req, res) => {
    const sessionId = getSessionId(req, res);
    const { id } = req.params;
    let scripts = kvStore.get(sessionId) || [];
    scripts = scripts.filter((s) => s.id !== id);
    kvStore.set(sessionId, scripts);
    res.json({ success: true, remaining: scripts.length });
  });

  // 4. Voice Audition Synthesis (Gemini TTS API)
  app.post("/api/synthesize-tts", async (req, res) => {
    try {
      const { text, emotion, voiceName } = req.body as {
        text: string;
        emotion?: string;
        voiceName?: string;
      };

      if (!text) {
        res.status(400).json({ error: "Teks sulih suara tidak boleh kosong." });
        return;
      }

      const ai = getGeminiClient();

      // We use Gemini TTS model
      const ttsPrompt = emotion ? `Say with emotion [${emotion}]: ${text}` : text;
      const ttsResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: ttsPrompt }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceName || "Puck", // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
              },
            },
          },
        },
      });

      const base64Audio =
        ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (base64Audio) {
        res.json({
          success: true,
          audioBase64: base64Audio,
          sampleRate: 24000,
          mimeType: "audio/pcm;rate=24000",
        });
      } else {
        res.json({
          success: false,
          useWebSpeechFallback: true,
          message: "TTS model output did not return inline PCM. Frontend will use Web Speech API.",
        });
      }
    } catch (error: any) {
      console.warn("Gemini TTS endpoint notice:", error?.message);
      // Fallback response for browser synthesis
      res.json({
        success: false,
        useWebSpeechFallback: true,
        error: error.message,
      });
    }
  });

  // Astro Cloudflare Serverless Architecture Snippet Exporter endpoint
  app.get("/api/astro-cf-snippet", (_req, res) => {
    res.json({
      astroConfig: `// astro.config.mjs
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

export default defineConfig({
  output: 'server',
  adapter: cloudflare({
    imageService: 'cloudflare',
    platformProxy: {
      enabled: true,
    },
  }),
  integrations: [tailwind(), react()],
});`,
      serverlessEndpoint: `// src/pages/api/process-script.ts (Astro Serverless Route on Cloudflare Workers)
import type { APIRoute } from 'astro';
import { GoogleGenAI, Type } from '@google/genai';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals, cookies }) => {
  try {
    const body = await request.json();
    const { character, rawScript } = body;

    // Access Cloudflare KV from runtime context
    const runtime = (locals as any).runtime;
    const kv = runtime?.env?.VOICE_SCRIPTS_KV;

    const apiKey = runtime?.env?.GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY;
    const ai = new GoogleGenAI({ apiKey });

    const prompt = \`Analisis naskah siswa untuk dubbing animasi karakter \${character.name} (\${character.traits.join(', ')})... \`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const result = JSON.parse(response.text || '{}');

    // Save to Cloudflare KV or Session Cookie
    if (kv && result.title) {
      const sessionId = cookies.get('voice_session')?.value || crypto.randomUUID();
      cookies.set('voice_session', sessionId, { path: '/', httpOnly: true });
      await kv.put(\`script:\${sessionId}:\${Date.now()}\`, JSON.stringify(result), {
        expirationTtl: 60 * 60 * 24 * 30, // 30 hari
      });
    }

    return new Response(JSON.stringify({ success: true, data: result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};`,
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Voice Acting Studio Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
