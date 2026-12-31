import { platform } from '../platform/electronBridge';
import { create } from 'zustand';
import type { Track } from '../types/track';

export type Preparation = { status: 'waiting' | 'processing' | 'audio-ready' | 'failed'; message: string; progress?: number; canRetry?: boolean; playable?: boolean };
export function preparationKey(track: Track): string | null {
  if (track.youtubeVideoId) return `youtube:${track.youtubeVideoId}`;
  if (track.filePath && /\.(mp3|wav|flac)$/i.test(track.filePath)) return `local:${track.filePath}`;
  return null;
}
type PreparationStore = { entries: Record<string, Preparation>; set: (key: string, value: Preparation) => void };
export const usePreparationStore = create<PreparationStore>(set => ({ entries: {}, set: (key, value) => set(state => ({ entries: { ...state.entries, [key]: value } })) }));

export function canPlayTrack(track: Track, entries = usePreparationStore.getState().entries): boolean {
  const key = preparationKey(track);
  return !key || typeof window === 'undefined' || !platform.desktop || entries[key]?.playable === true;
}
