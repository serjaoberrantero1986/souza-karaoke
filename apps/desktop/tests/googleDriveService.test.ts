import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { registerGoogleDrive } = require('../electron/google-drive-service.cjs') as { registerGoogleDrive: (options: Record<string, unknown>) => void };

describe('integração isolada do Google Drive', () => {
  it('cancela no ponto seguro e mantém o progresso para retomar', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-cancel-'));
    try {
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      let advance!: () => void;
      const backup = vi.fn(async ({ onCheckpoint, throwIfCancelled }) => { await onCheckpoint({ folderId: 'pasta' }); await new Promise<void>(resolve => { advance = resolve; }); throwIfCancelled(); return { id: 'pasta' }; });
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: {}, shell: { openExternal: vi.fn() }, clientConfig: async () => ({ clientId: 'teste', clientSecret: '' }), authorize: vi.fn().mockResolvedValue({ accessToken: 'acesso', refreshToken: 'token', expiresIn: 3600 }), backup });
      const send = vi.fn(); const call = (name: string) => handlers.get(name)!({ sender: { isDestroyed: () => false, send } });
      await call('drive:connect');
      const running = call('drive:backup');
      await vi.waitFor(() => expect(advance).toBeDefined());
      expect(await call('drive:cancel-backup')).toEqual({ accepted: true });
      expect(await call('drive:status')).toMatchObject({ backup: { status: 'running' }, pending: true });
      advance();
      expect(await running).toEqual({ cancelled: true });
      expect(await call('drive:status')).toMatchObject({ backup: { status: 'cancelled' }, pending: true });
      expect(send).toHaveBeenLastCalledWith('drive:progress', expect.objectContaining({ status: 'cancelled' }));
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('disponibiliza o progresso e a conclusão de um envio ativo para uma interface recarregada', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-progress-'));
    try {
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      let finish!: () => void; let progress!: (current: number, total: number) => void;
      const backup = vi.fn(({ onProgress }) => { progress = onProgress; return new Promise(resolve => { finish = () => resolve({ id: 'pasta' }); }); });
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: {}, shell: { openExternal: vi.fn() }, clientConfig: async () => ({ clientId: 'teste', clientSecret: '' }), authorize: vi.fn().mockResolvedValue({ accessToken: 'acesso', refreshToken: 'token', expiresIn: 3600 }), backup });
      const send = vi.fn(); const call = (name: string) => handlers.get(name)!({ sender: { isDestroyed: () => false, send } });
      await call('drive:connect');
      const running = call('drive:backup');
      await vi.waitFor(() => expect(progress).toBeDefined());
      progress(25, 100);
      expect(await call('drive:status')).toMatchObject({ backup: { status: 'running', current: 25, total: 100 } });
      await expect(call('drive:list')).rejects.toThrow('andamento');
      finish(); await running;
      expect(await call('drive:status')).toMatchObject({ backup: { status: 'completed' } });
      expect(send).toHaveBeenLastCalledWith('drive:progress', expect.objectContaining({ status: 'completed' }));
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('reutiliza o cliente já protegido sem pedir arquivo nem alterar a sessão antes da autorização', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-existing-'));
    try {
      const old = { clientId: 'existente.apps.googleusercontent.com', clientSecret: 'segredo-antigo', refreshToken: 'token-antigo' };
      await writeFile(join(root, 'google-drive-session.enc'), Buffer.from(JSON.stringify(old)).toString('base64'));
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      const clientConfig = vi.fn(); const showOpenDialog = vi.fn();
      const authorize = vi.fn().mockRejectedValue(new Error('autorização cancelada'));
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: { showOpenDialog }, shell: { openExternal: vi.fn() }, clientConfig, authorize });
      await expect(handlers.get('drive:connect')!()).rejects.toThrow('cancelada');
      expect(authorize.mock.calls[0][0].clientId).toBe(old.clientId);
      expect(clientConfig).not.toHaveBeenCalled(); expect(showOpenDialog).not.toHaveBeenCalled();
      expect(JSON.parse(Buffer.from(await readFile(join(root, 'google-drive-session.enc'), 'utf8'), 'base64').toString())).toEqual(old);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('guarda conexão protegida e retoma o estado depois de falha sem expor credenciais', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-service-'));
    try {
      const credential = join(root, 'oauth.json'); await writeFile(credential, JSON.stringify({ installed: { client_id: 'teste.apps.googleusercontent.com', client_secret: 'segredo-teste' } }));
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      const backup = vi.fn().mockImplementationOnce(async ({ onCheckpoint }) => { await onCheckpoint({ fingerprint: 'teste', folderId: 'pasta', uploaded: [], active: null }); throw new Error('interrompido'); }).mockImplementationOnce(async ({ checkpoint }) => { expect(checkpoint.folderId).toBe('pasta'); return { id: 'pasta' }; });
      const showOpenDialog = vi.fn();
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: { showOpenDialog }, shell: { openExternal: vi.fn() }, clientConfig: async () => ({ clientId: 'teste.apps.googleusercontent.com', clientSecret: 'segredo-teste' }), authorize: vi.fn().mockResolvedValue({ accessToken: 'acesso-teste', refreshToken: 'renovacao-teste', expiresIn: 3600 }), backup });
      const call = (name: string, ...args: unknown[]) => handlers.get(name)!({ sender: { isDestroyed: () => false, send: vi.fn() } }, ...args);
      expect(await call('drive:connect')).toEqual({ connected: true, cancelled: false });
      expect(showOpenDialog).not.toHaveBeenCalled();
      expect((await readFile(join(root, 'google-drive-session.enc'), 'utf8'))).not.toContain('renovacao-teste');
      await expect(call('drive:backup')).rejects.toThrow('interrompido');
      expect(await call('drive:status')).toMatchObject({ connected: true, pending: true, backup: { status: 'failed' } });
      expect(await call('drive:backup')).toEqual({ id: 'pasta', pendingCleanup: false });
      expect(await call('drive:status')).toMatchObject({ connected: true, pending: false, backup: { status: 'completed' } });
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('não inicia restauração para uma pasta que não seja backup concluído', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-drive-service-'));
    try {
      const credential = join(root, 'oauth.json'); await writeFile(credential, JSON.stringify({ installed: { client_id: 'teste.apps.googleusercontent.com', client_secret: 'segredo-teste' } }));
      const handlers = new Map<string, (...args: unknown[]) => Promise<unknown>>();
      const ipcMain = { handle: (name: string, fn: (...args: unknown[]) => Promise<unknown>) => handlers.set(name, fn) };
      const safeStorage = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => 'test', encryptString: (value: string) => Buffer.from(value).toString('base64'), decryptString: (value: Buffer) => Buffer.from(value.toString(), 'base64').toString() };
      const showOpenDialog = vi.fn().mockResolvedValueOnce({ canceled: false, filePaths: [root] });
      const restore = vi.fn();
      registerGoogleDrive({ ipcMain, safeStorage, userData: root, readLibrary: async () => ({ available: true, folder: root }), dialog: { showOpenDialog }, shell: { openExternal: vi.fn() }, clientConfig: async () => ({ clientId: 'teste.apps.googleusercontent.com', clientSecret: 'segredo-teste' }), authorize: vi.fn().mockResolvedValue({ accessToken: 'acesso-teste', refreshToken: 'renovacao-teste', expiresIn: 3600 }), restore, fetchImpl: vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'pasta', mimeType: 'application/vnd.google-apps.folder', appProperties: { doremifode: 'backup-v1', status: 'incomplete' } }))) });
      const call = (name: string, ...args: unknown[]) => handlers.get(name)!({ sender: { isDestroyed: () => false, send: vi.fn() } }, ...args);
      await call('drive:connect');
      await expect(call('drive:restore', 'pasta')).rejects.toThrow('incompleto');
      expect(restore).not.toHaveBeenCalled();
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
