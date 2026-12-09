import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { registerGoogleDrive } = require('../electron/google-drive-service.cjs') as { registerGoogleDrive: (options: Record<string, unknown>) => void };

describe('integração isolada do Google Drive', () => {
  it('guarda conexão protegida e retoma o estado depois de falha sem expor credenciais', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-service-'));
    try {
      const credential = join(root, 'oauth.json'); await writeFile(credential, JSON.stringify({ installed: { client_id: 'teste.apps.googleusercontent.com', client_secret: 'segredo-teste' } }));
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      const backup = vi.fn().mockImplementationOnce(async ({ onCheckpoint }) => { await onCheckpoint({ fingerprint: 'teste', folderId: 'pasta', uploaded: [], active: null }); throw new Error('interrompido'); }).mockImplementationOnce(async ({ checkpoint }) => { expect(checkpoint.folderId).toBe('pasta'); return { id: 'pasta' }; });
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: { showOpenDialog: async () => ({ canceled: false, filePaths: [credential] }) }, shell: { openExternal: vi.fn() }, authorize: vi.fn().mockResolvedValue({ accessToken: 'acesso-teste', refreshToken: 'renovacao-teste', expiresIn: 3600 }), backup });
      const call = (name: string, ...args: unknown[]) => handlers.get(name)!({ sender: { isDestroyed: () => false, send: vi.fn() } }, ...args);
      expect(await call('drive:connect')).toEqual({ connected: true, cancelled: false });
      expect((await readFile(join(root, 'google-drive-session.enc'), 'utf8'))).not.toContain('renovacao-teste');
      await expect(call('drive:backup')).rejects.toThrow('interrompido');
      expect(await call('drive:status')).toEqual({ connected: true, pending: true });
      expect(await call('drive:backup')).toEqual({ id: 'pasta', pendingCleanup: false });
      expect(await call('drive:status')).toEqual({ connected: true, pending: false });
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('não inicia restauração para uma pasta que não seja backup concluído', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-service-'));
    try {
      const credential = join(root, 'oauth.json'); await writeFile(credential, JSON.stringify({ installed: { client_id: 'teste.apps.googleusercontent.com', client_secret: 'segredo-teste' } }));
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      const showOpenDialog = vi.fn().mockResolvedValueOnce({ canceled: false, filePaths: [credential] }).mockResolvedValueOnce({ canceled: false, filePaths: [root] });
      const restore = vi.fn();
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: { showOpenDialog }, shell: { openExternal: vi.fn() }, authorize: vi.fn().mockResolvedValue({ accessToken: 'acesso-teste', refreshToken: 'renovacao-teste', expiresIn: 3600 }), restore, fetchImpl: vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'pasta', mimeType: 'application/vnd.google-apps.folder', appProperties: { doremifode: 'backup-v1', status: 'incomplete' } }))) });
      const call = (name: string, ...args: unknown[]) => handlers.get(name)!({ sender: { isDestroyed: () => false, send: vi.fn() } }, ...args);
      await call('drive:connect');
      await expect(call('drive:restore', 'pasta')).rejects.toThrow('incompleto');
      expect(restore).not.toHaveBeenCalled();
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
