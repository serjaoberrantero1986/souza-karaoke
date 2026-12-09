import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { restoreDriveBackup } = require('../electron/google-drive-restore.cjs') as { restoreDriveBackup: (options: Record<string, unknown>) => Promise<{ folder: string; files: number }> };
const entry = { id: 'arquivo', path: 'projetos/projeto/voz.wav', size: 3, sha256: createHash('sha256').update('som').digest('hex') };

describe('restauração isolada do Drive', () => {
  it('restaura em pasta nova e preserva uma biblioteca existente', async () => {
    const destination = await mkdtemp(join(tmpdir(), 'karaoke-restore-'));
    try {
      const existing = join(destination, 'DoReMiFode Studio'); await mkdir(existing); await writeFile(join(existing, 'pessoal.txt'), 'preservado');
      const result = await restoreDriveBackup({ destination, catalog: { version: 1, files: [entry], totalBytes: 3 }, token: 'teste', fetchImpl: vi.fn().mockResolvedValue(new Response('som')) });
      expect(result.files).toBe(1);
      expect(await readFile(join(result.folder, 'DoReMiFode Studio', 'projetos', 'projeto', 'voz.wav'), 'utf8')).toBe('som');
      expect(await readFile(join(existing, 'pessoal.txt'), 'utf8')).toBe('preservado');
    } finally { await rm(destination, { recursive: true, force: true }); }
  });
  it('recusa dados alterados e não modifica arquivos existentes', async () => {
    const destination = await mkdtemp(join(tmpdir(), 'karaoke-restore-'));
    try {
      await writeFile(join(destination, 'pessoal.txt'), 'preservado');
      await expect(restoreDriveBackup({ destination, catalog: { version: 1, files: [entry], totalBytes: 3 }, token: 'teste', fetchImpl: vi.fn().mockResolvedValue(new Response('xxx')) })).rejects.toThrow('não foi concluída');
      expect(await readFile(join(destination, 'pessoal.txt'), 'utf8')).toBe('preservado');
      expect((await readdir(destination)).some(name => name.startsWith('DoReMiFode-restauracao-'))).toBe(true);
    } finally { await rm(destination, { recursive: true, force: true }); }
  });
});
