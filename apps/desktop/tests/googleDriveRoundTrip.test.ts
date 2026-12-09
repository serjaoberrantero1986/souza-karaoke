import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { backupLibraryToDrive } = require('../electron/google-drive-backup.cjs') as { backupLibraryToDrive: (options: Record<string, unknown>) => Promise<unknown> };
const { restoreDriveBackup } = require('../electron/google-drive-restore.cjs') as { restoreDriveBackup: (options: Record<string, unknown>) => Promise<{ folder: string }> };
const { listPreparedLibrary } = require('../electron/prepared-library.cjs') as { listPreparedLibrary: (folder: string) => Promise<{ source: string; title: string }[]> };

describe('backup e restauração de biblioteca local', () => {
  it('mantém música preparada reconhecível quando o MP3 original não existe', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-roundtrip-'));
    try {
      const sourceFolder = join(root, 'origem'); const target = join(root, 'destino');
      const base = join(sourceFolder, 'DoReMiFode Studio'); const project = join(base, 'projetos', 'a'.repeat(32)); const lyrics = join(base, 'letras', 'b'.repeat(64));
      await mkdir(project, { recursive: true }); await mkdir(lyrics, { recursive: true }); await mkdir(target);
      const originalMp3 = join(sourceFolder, 'musica.mp3'); await writeFile(originalMp3, 'mp3');
      const sha = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
      const stems = { Original: 'original.wav', Instrumental: 'instrumental.wav', 'Voz principal (candidata)': 'voz.wav', 'Coral (candidato)': 'coral.wav' };
      const hashes: Record<string, string> = {};
      for (const name of Object.values(stems)) { await writeFile(join(project, name), `audio-${name}`); hashes[name] = sha(`audio-${name}`); }
      const sourceSha256 = sha('mp3');
      await writeFile(join(project, 'manifest.json'), JSON.stringify({ schemaVersion: 1, status: 'completed', source: originalMp3, sourceSha256, selection: { startSeconds: 0, durationSeconds: null }, models: { vocals: 'UVR-MDX-NET-Inst_HQ_3.onnx', choir: 'UVR_MDXNET_KARA_2.onnx' }, stems, portableSha256: hashes }));
      await writeFile(join(lyrics, 'metadata.json'), JSON.stringify({ sourceSha256, title: 'Música', artist: 'Artista' }));
      await writeFile(join(lyrics, 'palavras.json'), JSON.stringify({ format: 'word', lines: [{}] }));
      const stored = new Map<string, Buffer>(); let next = 0; let catalog: unknown;
      const upload = vi.fn(async ({ file }: { file: string }) => { const bytes = await readFile(file); const id = `arquivo${next++}`; stored.set(id, bytes); return { id, sha256Checksum: sha(bytes) }; });
      const fetchBackup = vi.fn().mockImplementationOnce(async () => new Response(JSON.stringify({ id: 'pasta' }))).mockImplementationOnce(async (_url, options) => { const body = String(options.body); const match = body.match(/\r\n\r\n(\{"version":1,.*\})\r\n--/); if (!match) throw new Error('catálogo ausente'); catalog = JSON.parse(match[1]); return new Response(JSON.stringify({ id: 'catalogo' })); }).mockImplementationOnce(async () => new Response(JSON.stringify({ id: 'pasta' })));
      await backupLibraryToDrive({ folder: sourceFolder, token: 'teste', fetchImpl: fetchBackup, upload });
      await writeFile(originalMp3, 'arquivo diferente');
      const fetchRestore = vi.fn(async (url: string) => { const id = new URL(url).pathname.split('/').at(-1)!; const bytes = stored.get(id); if (!bytes) return new Response(null, { status: 404 }); return new Response(new Uint8Array(bytes)); });
      const restored = await restoreDriveBackup({ destination: target, catalog, token: 'teste', fetchImpl: fetchRestore });
      const tracks = await listPreparedLibrary(restored.folder);
      expect(tracks).toMatchObject([{ title: 'Música', source: join(restored.folder, 'DoReMiFode Studio', 'projetos', 'a'.repeat(32), 'original.wav') }]);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
