import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { backupLibraryToDrive } = require('../electron/google-drive-backup.cjs') as { backupLibraryToDrive: (options: Record<string, unknown>) => Promise<{ files: number }> };

describe('backup isolado ao Drive', () => {
  it('preserva a sessão do arquivo ao cancelar e a reutiliza na retomada', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-cancel-resume-'));
    try {
      const project = join(folder, 'DoReMiFode Studio', 'projetos', 'projeto'); await mkdir(project, { recursive: true }); await writeFile(join(project, 'voz.wav'), 'som');
      let checkpoint: unknown; let cancelled = false;
      const save = async (value: unknown) => { checkpoint = structuredClone(value); };
      const check = () => { if (cancelled) throw new Error('cancelado'); };
      const upload = vi.fn(async ({ onSession, throwIfCancelled }) => { await onSession('https://www.googleapis.com/upload/drive/v3/files?upload_id=teste'); cancelled = true; throwIfCancelled(); });
      const start = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'pasta' })));
      await expect(backupLibraryToDrive({ folder, token: 'teste', fetchImpl: start, upload, onCheckpoint: save, throwIfCancelled: check })).rejects.toThrow('cancelado');
      const resumed = vi.fn().mockResolvedValue({ id: 'arquivo', sha256Checksum: createHash('sha256').update('som').digest('hex') });
      const finish = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ id: 'catalogo' }))).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'pasta' })));
      await backupLibraryToDrive({ folder, token: 'teste', fetchImpl: finish, upload: resumed, checkpoint, onCheckpoint: save });
      expect(resumed.mock.calls[0][0].sessionUri).toContain('upload_id=teste');
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('só conclui depois de verificar os arquivos e salvar o catálogo', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-backup-'));
    try {
      const project = join(folder, 'DoReMiFode Studio', 'projetos', 'projeto'); await mkdir(project, { recursive: true }); await writeFile(join(project, 'voz.wav'), 'som');
      const sha256Checksum = createHash('sha256').update('som').digest('hex');
      const upload = vi.fn().mockResolvedValue({ id: 'arquivo', sha256Checksum });
      const fetchImpl = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ id: 'pasta' }), { status: 200 })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'catalogo' }), { status: 200 })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'pasta' }), { status: 200 }));
      const result = await backupLibraryToDrive({ folder, token: 'teste', fetchImpl, upload });
      expect(result.files).toBe(1); expect(upload).toHaveBeenCalledTimes(1);
      expect(fetchImpl.mock.calls[1][1].body).toContain('projetos/projeto/voz.wav');
      expect(fetchImpl.mock.calls[2][1].method).toBe('PATCH');
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('não conclui o catálogo se a integridade não conferir', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-backup-'));
    try {
      const project = join(folder, 'DoReMiFode Studio', 'projetos', 'projeto'); await mkdir(project, { recursive: true }); await writeFile(join(project, 'voz.wav'), 'som');
      const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'pasta' }), { status: 200 }));
      await expect(backupLibraryToDrive({ folder, token: 'teste', fetchImpl, upload: vi.fn().mockResolvedValue({ id: 'arquivo', sha256Checksum: 'errado' }) })).rejects.toThrow('integridade');
      expect(fetchImpl).toHaveBeenCalledTimes(1);
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('retoma a sessão do arquivo interrompido quando a biblioteca não mudou', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-backup-'));
    try {
      const project = join(folder, 'DoReMiFode Studio', 'projetos', 'projeto'); await mkdir(project, { recursive: true }); await writeFile(join(project, 'voz.wav'), 'som');
      let checkpoint: unknown;
      const save = vi.fn(async (value: unknown) => { checkpoint = structuredClone(value); });
      const fetchStart = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'pasta' }), { status: 200 }));
      const interrupted = vi.fn(async ({ onSession }) => { await onSession('https://www.googleapis.com/upload/drive/v3/files?upload_id=teste'); throw new Error('rede'); });
      await expect(backupLibraryToDrive({ folder, token: 'teste', fetchImpl: fetchStart, upload: interrupted, onCheckpoint: save })).rejects.toThrow('rede');
      const sha256Checksum = createHash('sha256').update('som').digest('hex');
      const resumed = vi.fn().mockResolvedValue({ id: 'arquivo', sha256Checksum });
      const fetchFinish = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ id: 'catalogo' }), { status: 200 })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'pasta' }), { status: 200 }));
      await backupLibraryToDrive({ folder, token: 'teste', fetchImpl: fetchFinish, upload: resumed, checkpoint, onCheckpoint: save });
      expect(resumed.mock.calls[0][0].sessionUri).toContain('upload_id=teste');
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('recusa retomar se um arquivo salvo foi alterado no Drive', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-backup-'));
    try {
      const project = join(folder, 'DoReMiFode Studio', 'projetos', 'projeto'); await mkdir(project, { recursive: true }); await writeFile(join(project, 'voz.wav'), 'som');
      const sha256Checksum = createHash('sha256').update('som').digest('hex'); let checkpoint: unknown;
      const save = vi.fn(async (value: unknown) => { checkpoint = structuredClone(value); });
      const start = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ id: 'pasta' }))).mockResolvedValueOnce(new Response(null, { status: 503 }));
      await expect(backupLibraryToDrive({ folder, token: 'teste', fetchImpl: start, upload: vi.fn().mockResolvedValue({ id: 'arquivo', sha256Checksum }), onCheckpoint: save })).rejects.toThrow('catálogo');
      const check = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'arquivo', size: '3', sha256Checksum: 'alterado', parents: ['pasta'] })));
      const upload = vi.fn();
      await expect(backupLibraryToDrive({ folder, token: 'teste', fetchImpl: check, upload, checkpoint, onCheckpoint: save })).rejects.toThrow('alterado');
      expect(upload).not.toHaveBeenCalled();
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
});
