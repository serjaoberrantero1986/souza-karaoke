import { create } from 'zustand';
import type { LyricsLine } from '../pages/studio/studioProject';
type PreparedPlaybackState = { key: string; lines: LyricsLine[]; set: (key: string, lines: LyricsLine[]) => void; clear: (key: string) => void };
export const usePreparedPlaybackStore = create<PreparedPlaybackState>(set => ({ key: '', lines: [], set: (key, lines) => set({ key, lines }), clear: key => set(state => state.key === key ? { key: '', lines: [] } : state) }));
