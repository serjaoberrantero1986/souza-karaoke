import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LyricsView } from '../src/components/LyricsView';
import type { LyricsLine } from '../src/pages/studio/studioProject';

describe('exibição da letra preparada', () => {
  it('preserva palavras sem tempo e exibe linhas que acontecem juntas', () => {
    const lines: LyricsLine[] = [
      { text: 'Olá querido mundo', start_ms: 1000, end_ms: 4000, words: [{ text: 'Olá', start_ms: 1000, end_ms: 1500 }, { text: 'mundo', start_ms: 2000, end_ms: 3000 }] },
      { text: 'coral presente', start_ms: 2000, end_ms: 3500, words: [], syllables: [{ text: 'coral', start_ms: 2000, end_ms: 2500 }, { text: 'presente', start_ms: 2500, end_ms: 3500 }] },
    ];
    const html = renderToStaticMarkup(createElement(LyricsView, { lines, time: 2.25 }));
    expect(html).toContain(' querido ');
    expect(html).toContain('mundo');
    expect(html).toContain('coral');
    expect(html).toContain('presente');
  });
});
