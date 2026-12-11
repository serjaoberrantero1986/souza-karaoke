import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { uploadDriveFile } = require('../electron/google-drive-upload.cjs') as { uploadDriveFile: (options: { token: string; file: string; name: string; parentId: string; fetchImpl: typeof fetch; onProgress?: (sent: number, total: number) => void; cancelSignal?: AbortSignal; throwIfCancelled?: () => void; onSession?: (uri: string) => void; sessionUri?: string }) => Promise<{ id: string }> };

describe('envio isolado ao Google Drive', () => {
  it('interrompe uma transferência em andamento e consulta o progresso ao retomar', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-upload-cancel-')); const file = join(folder, 'audio.wav');
    try {
      await writeFile(file, 'abc');
      const controller = new AbortController(); let session = ''; let started!: () => void;
      const startedPromise = new Promise<void>(resolve => { started = resolve; });
      const fetchImpl = vi.fn().mockResolvedValueOnce(new Response(null, { status: 200, headers: { location: 'https://www.googleapis.com/upload/drive/v3/files?upload_id=teste' } })).mockImplementationOnce((_url, options) => new Promise((_resolve, reject) => { started(); options.signal.addEventListener('abort', () => reject(new Error('abortado'))); }));
      const operation = uploadDriveFile({ token: 'teste', file, name: 'audio.wav', parentId: 'pasta', fetchImpl, cancelSignal: controller.signal, throwIfCancelled: () => { if (controller.signal.aborted) throw new Error('cancelado'); }, onSession: uri => { session = uri; } });
      await startedPromise; controller.abort();
      await expect(operation).rejects.toThrow('cancelado');
      const resume = vi.fn().mockResolvedValueOnce(new Response(null, { status: 308, headers: { range: 'bytes=0-0' } })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'arquivo', size: '3' }), { status: 200 }));
      await uploadDriveFile({ token: 'teste', file, name: 'audio.wav', parentId: 'pasta', fetchImpl: resume, sessionUri: session });
      expect(resume.mock.calls[0][1].headers['Content-Range']).toBe('bytes */3');
      expect(resume.mock.calls[1][1].headers['Content-Range']).toBe('bytes 1-2/3');
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('envia o arquivo e verifica o tamanho confirmado', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-upload-')); const file = join(folder, 'audio.wav');
    try {
      await writeFile(file, 'abc');
      const fetchImpl = vi.fn().mockResolvedValueOnce(new Response(null, { status: 200, headers: { location: 'https://www.googleapis.com/upload/drive/v3/files?upload_id=teste' } })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'arquivo', size: '3' }), { status: 200 }));
      const progress = vi.fn();
      expect(await uploadDriveFile({ token: 'teste', file, name: 'audio.wav', parentId: 'pasta', fetchImpl, onProgress: progress })).toMatchObject({ id: 'arquivo' });
      expect(fetchImpl.mock.calls[1][1].headers['Content-Range']).toBe('bytes 0-2/3');
      expect(progress).toHaveBeenCalledWith(3, 3);
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('recusa redirecionamento de sessão para outro site', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-upload-')); const file = join(folder, 'audio.wav');
    try {
      await writeFile(file, 'abc');
      const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 200, headers: { location: 'https://example.org/upload' } }));
      await expect(uploadDriveFile({ token: 'teste', file, name: 'audio.wav', parentId: 'pasta', fetchImpl })).rejects.toThrow('inválida');
      expect(fetchImpl).toHaveBeenCalledTimes(1);
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('envia arquivos vazios sem criar uma sessão de retomada', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-upload-')); const file = join(folder, 'vazio.txt');
    try {
      await writeFile(file, '');
      const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'arquivo', size: '0' }), { status: 200 }));
      expect(await uploadDriveFile({ token: 'teste', file, name: 'vazio.txt', parentId: 'pasta', fetchImpl })).toMatchObject({ id: 'arquivo' });
      expect(String(fetchImpl.mock.calls[0][0])).toContain('uploadType=multipart');
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
  it('consulta o progresso e retoma após uma interrupção da rede', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'karaoke-upload-')); const file = join(folder, 'audio.wav');
    try {
      await writeFile(file, 'abc');
      const fetchImpl = vi.fn().mockResolvedValueOnce(new Response(null, { status: 200, headers: { location: 'https://www.googleapis.com/upload/drive/v3/files?upload_id=teste' } })).mockRejectedValueOnce(new Error('rede')).mockResolvedValueOnce(new Response(null, { status: 308, headers: { range: 'bytes=0-0' } })).mockResolvedValueOnce(new Response(JSON.stringify({ id: 'arquivo', size: '3' }), { status: 200 }));
      const progress = vi.fn();
      await uploadDriveFile({ token: 'teste', file, name: 'audio.wav', parentId: 'pasta', fetchImpl, onProgress: progress });
      expect(fetchImpl.mock.calls[2][1].headers['Content-Range']).toBe('bytes */3');
      expect(fetchImpl.mock.calls[3][1].headers['Content-Range']).toBe('bytes 1-2/3');
      expect(progress).toHaveBeenCalledWith(1, 3);
    } finally { await rm(folder, { recursive: true, force: true }); }
  });
});
