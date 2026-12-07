import type { LyricsLine, LyricsWord } from '../pages/studio/studioProject';

export function lyricLineIndex(lines: LyricsLine[], seconds: number): number {
  const ms = Math.max(0, seconds) * 1000;
  let index = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].start_ms <= ms) index = i; else break; }
  return index;
}
export function lyricWordProgress(word: LyricsWord, seconds: number): number {
  return Math.max(0, Math.min(1, (seconds * 1000 - word.start_ms) / Math.max(1, word.end_ms - word.start_ms)));
}
