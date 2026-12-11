import { describe, expect, it } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const { preferredLyrics } = createRequire(import.meta.url)('../electron/prepared-lyrics.cjs') as { preferredLyrics: (folder: string, fallback: object) => Promise<unknown> };

describe('seleção segura da letra preparada', () => {
  it('usa a versão silábica somente se ela corresponde à voz e preserva o texto', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-syllables-'));
    try {
      const source = JSON.stringify({ lines: [{ text: 'Olá mundo' }] });
      await writeFile(join(folder, 'linhas.json'), source);
      const fallback = { format: 'word', vocalSha256: 'voice', lines: [] };
      const candidate = { format: 'word', precision: 'syllable-candidate', vocalSha256: 'voice', sourceLinesSha256: createHash('sha256').update(source).digest('hex'), lines: [{ text: 'Olá mundo', start_ms: 0, end_ms: 1000, words: [], syllables: [{ text: 'Olá', start_ms: 0, end_ms: 500 }, { text: 'mundo', start_ms: 500, end_ms: 1000 }] }] };
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      expect(await preferredLyrics(folder, fallback)).toEqual(candidate);
      candidate.lines[0].text = 'Olá';
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      expect(await preferredLyrics(folder, fallback)).toEqual(fallback);
      candidate.lines[0].text = 'Olá mundo'; candidate.vocalSha256 = 'other';
      await writeFile(join(folder, 'silabas.json'), JSON.stringify(candidate));
      expect(await preferredLyrics(folder, fallback)).toEqual(fallback);
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
});
