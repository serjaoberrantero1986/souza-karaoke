export type TimedWord = { start_ms: number; end_ms: number };
export type TimedLine = { start_ms: number; end_ms: number };

export function lyricLineIndex<T extends TimedLine>(lines: T[], seconds: number): number {
  const ms = Math.max(0, seconds) * 1000;
  let index = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].start_ms <= ms) index = i; else break; }
  return index;
}
export function lyricWordProgress(word: TimedWord, seconds: number): number {
  return Math.max(0, Math.min(1, (seconds * 1000 - word.start_ms) / Math.max(1, word.end_ms - word.start_ms)));
}
export function lyricActiveLines<T extends TimedLine>(lines: T[], seconds: number): T[] {
  const ms = Math.max(0, seconds) * 1000;
  const active = lines.filter(line => line.start_ms <= ms && line.end_ms > ms);
  if (active.length) return active;
  // A última a terminar pode ter começado antes do coral.
  let last: T | undefined;
  for (const line of lines) {
    if (line.end_ms <= ms && (!last || line.end_ms >= last.end_ms)) last = line;
  }
  return last && ms - last.end_ms < 1500 ? [last] : [];
}
