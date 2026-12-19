import { describe, expect, it } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import type { LyricsLine } from '../src/pages/studio/studioProject';
import { lyricActiveLines } from '../src/lib/lyricsTiming';

const { hybridLines } = createRequire(import.meta.url)('../electron/prepared-lyrics.cjs') as {
  hybridLines: (lines: LyricsLine[], references: LyricsLine[]) => LyricsLine[];
};

describe('sincronização híbrida em memória', () => {
  function row(start: number, end: number, text: string, word = false): LyricsLine {
    const token = { text, start_ms: start, end_ms: end };
    return word ? { ...token, words: [token] } : { ...token, words: [], syllables: [token] };
  }
  it('não retorna ao coral de Evidências e permite voltar manualmente', () => {
    const input = [[201692,210601],[201912,203992],[204192,206952],[206952,212992],[213432,216232],[211132,218064]]
      .map(([a,b],i) => row(a,b,String(i)));
    const words = [[201700,206140],[206140,208560],[208720,210960],[211080,213200],[213480,218080],[218080,220200]]
      .map(([a,b],i) => row(a,b,String(i),true));
    const output = hybridLines(input, words);
    expect(output).toEqual(words);
    for (const time of [218.08, 219, 220.3, 219]) expect(lyricActiveLines(output, time)).toEqual([words[5]]);
    expect(lyricActiveLines(output, 214)).toEqual([words[4]]);
    words[1].words = [];
    expect(hybridLines(input, words)).toEqual(input);
  });
  it.each([[78592,78440],[144273,144020]])('corrige a cauda em %i sem alterar a origem', (end,start) => {
    const input = [row(start-2000,end,'A'),row(start,start+1000,'B')];
    const refs = [row(start-2000,start-100,'A',true),row(start,start+1000,'B',true)];
    expect(hybridLines(input,refs)[0].syllables?.[0].end_ms).toBe(start);
    expect(input[0].end_ms).toBe(end);
    refs[0].end_ms = end;
    expect(hybridLines(input,refs)).toEqual(input);
  });
});

const { preferredLyrics } = createRequire(import.meta.url)('../electron/prepared-lyrics.cjs') as { preferredLyrics: (folder: string, fallback: object) => Promise<unknown> };

describe('seleção segura da letra preparada', () => {
  it('aceita uma introdução confirmada e rejeita texto desconhecido', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-intro-'));
    try {
      const row = (text: string, start: number) => ({ text, start_ms: start, end_ms: start + 500,
        words: [], syllables: [{ text, start_ms: start, end_ms: start + 500 }] });
      const source = JSON.stringify({ lines: [{ text: 'fim' }], references: [['início', 'fim']] });
      const candidate = { format: 'word', precision: 'syllable-candidate', vocalSha256: 'voice',
        sourceLinesSha256: createHash('sha256').update(source).digest('hex'), lines: [row('fim', 600)] };
      await writeFile(join(folder, 'linhas.json'), source);
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      for (const text of ['início', 'outro']) {
        const lines = [row(text, 0), ...candidate.lines];
        await writeFile(join(folder, 'revisao.json'), JSON.stringify({ ...candidate, lines,
          originalSha256: createHash('sha256').update(JSON.stringify(candidate)).digest('hex') }));
        expect(await preferredLyrics(folder, { vocalSha256: 'voice' })).toEqual(
          text === 'início' ? { ...candidate, lines } : candidate);
      }
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('usa a versão silábica somente se ela corresponde à voz e preserva o texto', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-syllables-'));
    try {
      const source = JSON.stringify({ lines: [{ text: 'Olá mundo' }] });
      await writeFile(join(folder, 'linhas.json'), source);
      const fallback = { format: 'word', vocalSha256: 'voice', lines: [] };
      const candidate = { format: 'word', precision: 'syllable-candidate', vocalSha256: 'voice', sourceLinesSha256: createHash('sha256').update(source).digest('hex'), lines: [{ text: 'Olá mundo', start_ms: 0, end_ms: 1000, words: [], syllables: [{ text: 'Olá', start_ms: 0, end_ms: 500 }, { text: 'mundo', start_ms: 500, end_ms: 1000 }] }] };
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      expect(await preferredLyrics(folder, fallback)).toEqual(candidate);
      expect(await preferredLyrics(folder, { ...fallback, requiresSyllables: true })).toEqual(candidate);
      candidate.lines[0].text = 'Olá';
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      expect(await preferredLyrics(folder, fallback)).toEqual(fallback);
      candidate.lines[0].text = 'Olá mundo'; candidate.vocalSha256 = 'other';
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      expect(await preferredLyrics(folder, fallback)).toEqual(fallback);
      expect(await preferredLyrics(folder, { ...fallback, requiresSyllables: true })).toBeUndefined();
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
});
