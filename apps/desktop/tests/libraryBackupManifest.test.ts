import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const { inventoryLibrary, validateInventory } = require('../electron/library-backup-manifest.cjs') as { inventoryLibrary: (folder: string) => Promise<{ files: { path: string; size: number; sha256: string }[]; totalBytes: number }>; validateInventory: (value: unknown) => unknown };

describe('inventário da biblioteca para backup', () => {
  it('identifica faixas e letras sem alterar os arquivos', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-inventory-'));
    try {
      const root = join(folder, 'DoReMiFode Studio');
      await mkdir(join(root, 'projetos', 'um'), { recursive: true });
      await mkdir(join(root, 'letras', 'um'), { recursive: true });
      await writeFile(join(root, 'projetos', 'um', 'voz.wav'), 'som');
      await writeFile(join(root, 'letras', 'um', 'palavras.json'), '{}');
      await writeFile(join(root, 'letras', 'um', '.silabas-parcial.tmp'), 'temporário');
      const result = await inventoryLibrary(folder);
      expect(result.files).toHaveLength(2);
      expect(result.totalBytes).toBe(5);
      expect(result.files.find(file => file.path === 'projetos/um/voz.wav')?.sha256).toBe(createHash('sha256').update('som').digest('hex'));
      expect(await readFile(join(root, 'projetos', 'um', 'voz.wav'), 'utf8')).toBe('som');
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('não declara uma biblioteca inexistente como backup disponível', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-inventory-empty-'));
    try { await expect(inventoryLibrary(folder)).rejects.toThrow(); }
    finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('recusa caminhos inseguros e duplicados vindos da nuvem', () => {
    const entry = { path: 'projetos/id/faixa.wav', size: 1, sha256: 'a'.repeat(64) };
    expect(validateInventory({ version: 1, files: [entry], totalBytes: 1 })).toBeTruthy();
    for (const path of ['projetos/../../arquivo', 'projetos/id/C:arquivo', 'projetos/id/CON', 'outra/id/arquivo']) expect(() => validateInventory({ version: 1, files: [{ ...entry, path }], totalBytes: 1 })).toThrow();
    expect(() => validateInventory({ version: 1, files: [entry, { ...entry, path: 'PROJETOS/id/FAIXA.wav' }], totalBytes: 2 })).toThrow();
  });
});
