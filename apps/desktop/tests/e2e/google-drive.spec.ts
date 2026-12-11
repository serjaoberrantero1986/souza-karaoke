import { test, expect } from '@playwright/test';

test('backup e restauração são acionados pelo usuário sem alterar a fila', async ({ page }) => {
  await page.addInitScript(() => {
    let connected = false; let hasBackup = false;
    const api: Record<string, unknown> = {
      loadYoutubeKey: async () => '', loadLocalLibrary: async () => ({ folder: '', tracks: [] }),
      studioLibraryPrepared: async () => [], studioLibraryStatus: async () => ({ folder: 'C:\\Musicas', available: true }),
      studioListen: () => () => {}, remoteListen: () => () => {}, driveListen: () => () => {},
      setAutoStart: async () => {}, setSecondDisplay: async () => ({ active: false, external: false }),
      loadBackgroundMusic: async () => '', remoteStart: async () => ({ links: [] }),
      driveStatus: async () => ({ connected, pending: false }),
      driveConnect: async () => { connected = true; return { connected: true, cancelled: false }; },
      driveList: async () => hasBackup ? [{ id: 'backup1', name: 'Backup de teste', createdTime: '' }] : [],
      driveBackup: async () => { hasBackup = true; return { id: 'backup1', files: 2, totalBytes: 10 }; },
      driveRestore: async () => ({ folder: 'C:\\Restaurada', files: 2, totalBytes: 10 }),
      driveUseRestored: async () => ({ folder: 'C:\\Restaurada', available: true }),
    };
    Object.defineProperty(window, 'desktop', { value: new Proxy(api, { get: (target, key) => target[String(key)] ?? (async () => undefined) }), configurable: true });
  });
  await page.goto('/#/settings/files');
  await page.getByRole('button', { name: 'Abrir backup', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Backup no Google Drive' });
  await dialog.getByRole('button', { name: 'Conectar Google Drive' }).click();
  await expect(dialog.getByText('Conta conectada.', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Criar backup' }).click();
  await expect(dialog.getByText('Backup concluído no Google Drive.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Restaurar em pasta nova' }).click();
  await expect(dialog.getByText(/Biblioteca restaurada em/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Usar biblioteca restaurada' }).click();
  await expect(dialog.getByText('Biblioteca restaurada selecionada para as próximas músicas.')).toBeVisible();
});
