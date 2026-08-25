export interface CharacterProfile {
  name: string;
  traits: string[]; // e.g. ['Lucu', 'Pemalu', 'Antagonis', 'Ceria', 'Sarkastik']
  voiceAge: 'Anak-anak (6-12 thn)' | 'Remaja (13-18 thn)' | 'Dewasa Muda (19-30 thn)' | 'Dewasa Matang (31-50 thn)' | 'Lansia (50+ thn)' | string;
  sceneEmotion: 'Gembira & Ceria' | 'Marah & Mengancam' | 'Takut & Panik' | 'Sedih & Menangis' | 'Misterius & Berbisik' | 'Gugup & Pemalu' | 'Heroik & Bersemangat' | 'Sarkastik & Sinis' | string;
  pitch: 'Tinggi / Cempreng' | 'Sedang / Natural' | 'Rendah / Berat / Menggelegar' | string;
  pace: 'Cepat & Tergesa' | 'Normal & Mengalir' | 'Lambat & Penuh Tekanan' | string;
  accentOrStyle?: string;
  archetype?: string;
  avatarSeed?: string;
}

export interface ScriptLine {
  id: string;
  characterName: string;
  emotionTag: string; // e.g. '[bisik]', '[teriak panik]', '[tertawa sinis]', '[napas tersengal]'
  pacingTag: string; // e.g. '[jeda 1s]', '[napas]', '[jeda 2s]', '[tempo lambat]'
  spokenText: string;
  actingNote: string;
  suggestedPitch?: string;
  suggestedSpeed?: number; // 0.5 to 1.5
  estimatedDurationSec?: number;
}

export interface VoiceSettingsRecommendation {
  voiceDescription: string;
  stability: number; // 0 - 100
  claritySimilarityBoost: number; // 0 - 100
  styleExaggeration: number; // 0 - 100
  speedMultiplier: number; // 0.8 - 1.3
  recommendedVoiceModel: string;
  actorDeliveryTips: string[];
  suggestedElevenLabsPrompt: string;
  suggestedGoogleTtsVoice: string;
  vocalTexture: string; // e.g. 'Serak basah, resonansi dada, intonasi kartun ekspresif'
}

export interface ProcessedScript {
  id: string;
  title: string;
  createdAt: string;
  character: CharacterProfile;
  rawScript: string;
  formattedScript: string;
  lines: ScriptLine[];
  voiceSettings: VoiceSettingsRecommendation;
  sceneSummary: string;
  estimatedTotalDurationSec: number;
  totalWordCount: number;
  emotionDistribution: { [emotion: string]: number };
  tags: string[];
}

export interface SessionHistorySummary {
  id: string;
  title: string;
  characterName: string;
  sceneEmotion: string;
  traits: string[];
  createdAt: string;
  lineCount: number;
  totalDurationSec: number;
}
