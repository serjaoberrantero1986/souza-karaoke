import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDriveBackupStore } from '../src/stores/driveBackupStore';
import { useUiStore } from '../src/stores/uiStore';

beforeEach(() => {
  useDriveBackupStore.setState({ status: 'idle', message: '', progress: undefined, open: false });
  useUiStore.setState({ toast: '', notifications: [] });
});

describe('backup em segundo plano', () => {
  it('continua após fechar a janela, acompanha progresso e evita outro envio', async () => {
    let finish!: (value: { pendingCleanup: boolean }) => void;
    const driveBackup = vi.fn(() => new Promise<{ pendingCleanup: boolean }>(resolve => { finish = resolve; }));
    Object.defineProperty(window, 'desktop', { configurable: true, value: { driveBackup } });
    useDriveBackupStore.getState().show();
    const operation = useDriveBackupStore.getState().start();
    useDriveBackupStore.getState().hide();
    useDriveBackupStore.getState().updateProgress({ current: 50, total: 100 });
    await useDriveBackupStore.getState().start();
    expect(driveBackup).toHaveBeenCalledTimes(1);
    expect(useDriveBackupStore.getState()).toMatchObject({ open: false, status: 'running', progress: { current: 50, total: 100 } });
    finish({ pendingCleanup: false });
    await operation;
    expect(useDriveBackupStore.getState().status).toBe('completed');
    expect(useUiStore.getState().notifications[0].message).toContain('concluído');
  });

  it('registra falha sem expor endereços de transferência', async () => {
    Object.defineProperty(window, 'desktop', { configurable: true, value: { driveBackup: () => Promise.reject(new Error('Falha em https://example.com/token')) } });
    await useDriveBackupStore.getState().start();
    expect(useDriveBackupStore.getState().status).toBe('failed');
    expect(useUiStore.getState().notifications[0].detail).not.toContain('https://');
  });
  it('recupera o progresso de um envio já em andamento e recebe a conclusão uma única vez', async () => {
    Object.defineProperty(window, 'desktop', { configurable: true, value: { driveStatus: async () => ({ connected: true, pending: true, backup: { status: 'running', id: 'envio-1', current: 35, total: 100, message: '' } }) } });
    await useDriveBackupStore.getState().sync();
    expect(useDriveBackupStore.getState()).toMatchObject({ status: 'running', operationId: 'envio-1', progress: { current: 35, total: 100 } });
    const update = { status: 'completed' as const, id: 'envio-1', current: 100, total: 100, message: 'Concluído.' };
    useDriveBackupStore.getState().updateProgress(update);
    useDriveBackupStore.getState().updateProgress(update);
    expect(useUiStore.getState().notifications).toHaveLength(1);
  });
});
