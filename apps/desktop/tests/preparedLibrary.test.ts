import { describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { listPreparedLibrary } = require('../electron/prepared-library.cjs') as { listPreparedLibrary: (folder: string) => Promise<{ youtubeId: string; title: string }[]> };

describe('biblioteca preparada', () => {
  it('reconhece o original portátil quando o arquivo de origem não existe mais', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-portable-test-'));
    try {
      const base = join(root, 'DoReMiFode Studio'); const project = join(base, 'projetos', 'a'.repeat(32)); const lyrics = join(base, 'letras', 'b'.repeat(64));
      await mkdir(project, { recursive: true }); await mkdir(lyrics, { recursive: true });
      const sourceSha256 = 'c'.repeat(64);
      await writeFile(join(lyrics, 'metadata.json'), JSON.stringify({ sourceSha256, title: 'Canção', artist: 'Artista' }));
      await writeFile(join(lyrics, 'palavras.json'), JSON.stringify({ format: 'word', lines: [{}] }));
      const stems = { Original: 'original.wav', Instrumental: 'instrumental.wav', 'Voz principal (candidata)': 'voz.wav', 'Coral (candidato)': 'coral.wav' };
      for (const name of Object.values(stems)) await writeFile(join(project, name), 'audio');
      await writeFile(join(project, 'manifest.json'), JSON.stringify({ schemaVersion: 1, status: 'completed', sourceSha256, source: join(root, 'arquivo-ausente.mp3'), selection: { startSeconds: 0, durationSeconds: null }, models: { vocals: 'UVR-MDX-NET-Inst_HQ_3.onnx', choir: 'UVR_MDXNET_KARA_2.onnx' }, stems, portableSha256: { 'original.wav': 'a'.repeat(64) } }));
      expect(await listPreparedLibrary(root)).toMatchObject([{ source: join(project, 'original.wav'), youtubeId: '' }]);
      await rm(join(project, 'original.wav'));
      expect(await listPreparedLibrary(root)).toEqual([]);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('encontra o projeto completo e ignora projeto com faixa ausente', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-library-test-'));
    try {
      const base = join(root, 'DoReMiFode Studio');
      const project = join(base, 'projetos', 'a'.repeat(32));
      const lyrics = join(base, 'letras', 'b'.repeat(64));
      await mkdir(project, { recursive: true }); await mkdir(lyrics, { recursive: true });
      const sourceSha256 = 'c'.repeat(64);
      await writeFile(join(lyrics, 'metadata.json'), JSON.stringify({ sourceSha256, title: 'Canção', artist: 'Artista' }));
      await writeFile(join(lyrics, 'palavras.json'), JSON.stringify({ format: 'word', lines: [{}] }));
      const stems = { Instrumental: 'instrumental.wav', 'Voz principal (candidata)': 'voz.wav', 'Coral (candidato)': 'coral.wav' };
      await writeFile(join(project, 'manifest.json'), JSON.stringify({ schemaVersion: 1, status: 'completed', sourceSha256, selection: { startSeconds: 0, durationSeconds: null }, models: { vocals: 'UVR-MDX-NET-Inst_HQ_3.onnx', choir: 'UVR_MDXNET_KARA_2.onnx' }, stems, portableYoutubeId: 'abcdefghijk' }));
      await writeFile(join(project, 'instrumental.wav'), 'x'); await writeFile(join(project, 'voz.wav'), 'x');
      expect(await listPreparedLibrary(root)).toEqual([]);
      await writeFile(join(project, 'coral.wav'), 'x');
      expect(await listPreparedLibrary(root)).toMatchObject([{ youtubeId: 'abcdefghijk', title: 'Canção' }]);
      await rm(join(lyrics, 'palavras.json'));
      expect(await listPreparedLibrary(root)).toEqual([]);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
