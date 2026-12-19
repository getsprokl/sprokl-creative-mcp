import type { Platform } from '../schemas.js';

export function cleanSentence(input: string): string {
  return input.replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
}

export function sentenceCase(input: string): string {
  const cleaned = cleanSentence(input);
  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function lowerFirst(input: string): string {
  const cleaned = cleanSentence(input);
  if (!cleaned) return '';
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
}

export function platformDisplayName(platform: Platform): string {
  switch (platform) {
    case 'tiktok':
      return 'TikTok';
    case 'meta_reels':
      return 'Meta Reels & Feed';
    case 'youtube_shorts':
      return 'YouTube Shorts';
    case 'ugc':
      return 'UGC Paid Social';
  }
}

export function platformPacingGuidance(platform: Platform): {
  openingWindowSeconds: number;
  idealCutCadenceSeconds: string;
  captionRule: string;
  soundBehavior: string;
} {
  switch (platform) {
    case 'tiktok':
      return {
        openingWindowSeconds: 2,
        idealCutCadenceSeconds: '1.5-2.5s per visual change',
        captionRule: 'Keep kinetic captions inside the center safe zone away from right-side icons and bottom caption bar.',
        soundBehavior: 'Sound-on native; open with a crisp spoken line plus immediate physical product motion.',
      };
    case 'meta_reels':
      return {
        openingWindowSeconds: 3,
        idealCutCadenceSeconds: '2-3s per visual change',
        captionRule: 'Bold readable subtitles required because a large share of feed views begin muted.',
        soundBehavior: 'Design visuals and on-screen text to carry the hook even with audio muted.',
      };
    case 'youtube_shorts':
      return {
        openingWindowSeconds: 2.5,
        idealCutCadenceSeconds: '2-3s per visual change',
        captionRule: 'Center-upper text overlay avoiding the lower title/subscribe chrome.',
        soundBehavior: 'Clear narration with fast proof payoff before second 6.',
      };
    case 'ugc':
      return {
        openingWindowSeconds: 2,
        idealCutCadenceSeconds: '2-3.5s handheld creator cuts',
        captionRule: 'Native platform subtitle style; avoid polished banner graphics that look like a TV spot.',
        soundBehavior: 'Conversational single-speaker voiceover recorded close to mic.',
      };
  }
}

export function estimateWordBudget(durationSeconds: number): {
  minWords: number;
  targetWords: number;
  maxWords: number;
  wordsPerSecond: number;
} {
  const wordsPerSecond = 2.5;
  const targetWords = Math.round(durationSeconds * wordsPerSecond);
  return {
    minWords: Math.max(20, Math.round(durationSeconds * 2.1)),
    targetWords,
    maxWords: Math.round(durationSeconds * 2.8),
    wordsPerSecond,
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
