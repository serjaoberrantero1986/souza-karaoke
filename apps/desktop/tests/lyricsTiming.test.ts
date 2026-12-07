import { describe, expect, it } from 'vitest';
import { lyricLineIndex, lyricWordProgress } from '../src/lib/lyricsTiming';
import type { LyricsLine } from '../src/pages/studio/studioProject';

describe('tempo da letra', () => {
  const lines: LyricsLine[] = [{ text: 'primeira', start_ms: 1000, end_ms: 3000, words: [] }, { text: 'segunda', start_ms: 4000, end_ms: 6000, words: [] }];
  it('localiza a frase antes, durante e após mudança de posição', () => {
    expect(lyricLineIndex(lines, 0)).toBe(-1); expect(lyricLineIndex(lines, 1.5)).toBe(0);
    expect(lyricLineIndex(lines, 5)).toBe(1); expect(lyricLineIndex(lines, 2)).toBe(0);
  });
  it('preenche cada palavra apenas ao longo de seu tempo', () => {
    const word = { text: 'teste', start_ms: 1000, end_ms: 2000 };
    expect(lyricWordProgress(word, 0)).toBe(0); expect(lyricWordProgress(word, 1.5)).toBe(.5); expect(lyricWordProgress(word, 3)).toBe(1);
  });
});
