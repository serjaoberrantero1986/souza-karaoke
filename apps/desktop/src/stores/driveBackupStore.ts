import { platform } from '../platform/electronBridge';
import { create } from 'zustand';
import { useUiStore } from './uiStore';

type Progress = { current: number; total: number };
export type BackupState = Progress & { status: 'idle' | 'running' | 'completed' | 'failed' | 'cancelled'; id: string; message: string };
type BackupStore = {
  status: 'idle' | 'running' | 'completed' | 'failed' | 'cancelled'; message: string; progress?: Progress;
  operationId: string;
  open: boolean; libraryRevision: number;
  show: () => void; hide: () => void; libraryChanged: () => void;
  updateProgress: (progress: Progress & { status?: 'running' | 'completed' | 'failed' | 'cancelled'; id?: string; message?: string }) => void; sync: () => Promise<void>; start: () => Promise<void>;
};

export const useDriveBackupStore = create<BackupStore>((set, get) => ({
  status: 'idle', message: '', operationId: '', open: false, libraryRevision: 0,
  show: () => set({ open: true }), hide: () => set({ open: false }),
  libraryChanged: () => set(state => ({ libraryRevision: state.libraryRevision + 1 })),
  updateProgress: update => {
    if (!update.status) { if (get().status === 'running') set({ progress: update }); return; }
    if (update.status === 'running' && update.id && get().operationId === update.id && (get().status === 'completed' || get().status === 'failed' || get().status === 'cancelled')) return;
    const terminal = update.status === 'completed' || update.status === 'failed' || update.status === 'cancelled';
    const alreadyNotified = terminal && get().operationId === update.id && get().status === update.status;
    const message = update.message || '';
    set({ status: update.status, operationId: update.id || '', message, progress: { current: update.current, total: update.total } });
    if (terminal && !alreadyNotified) useUiStore.getState().notifyEvent(update.status === 'completed' ? 'Backup concluído no Google Drive.' : update.status === 'cancelled' ? 'Backup cancelado.' : 'Não foi possível concluir o backup.', message);
  },
  sync: async () => {
    if (!platform.desktop) return;
    const before = get();
    try {
      const snapshot = await platform.desktop.driveStatus();
      if (get() === before && snapshot.backup && snapshot.backup.status !== 'idle') get().updateProgress({ ...snapshot.backup, status: snapshot.backup.status });
    } catch { /* A tela de backup apresenta erros de conexão. */ }
  },
  start: async () => {
    if (get().status === 'running' || !platform.desktop) return;
    set({ status: 'running', message: '', progress: undefined });
    try {
      const result = await platform.desktop.driveBackup();
      if (result.cancelled) {
        if (get().status === 'running') get().updateProgress({ status: 'cancelled', id: get().operationId, message: 'Backup cancelado. Se houver progresso salvo, você poderá retomá-lo.', current: get().progress?.current || 0, total: get().progress?.total || 0 });
        return;
      }
      const message = result.pendingCleanup ? 'Backup concluído, mas o progresso salvo não pôde ser removido. Descarte a retomada antes de criar outro.' : 'Backup concluído no Google Drive.';
      if (get().status === 'running') get().updateProgress({ status: 'completed', id: get().operationId, message, current: get().progress?.current || 0, total: get().progress?.total || 0 });
    } catch (error) {
      const message = error instanceof Error ? error.message.replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '').replace(/https?:\/\/\S+/g, '[endereço oculto]') : 'Não foi possível concluir o backup.';
      if (get().status === 'running') get().updateProgress({ status: 'failed', id: get().operationId, message, current: get().progress?.current || 0, total: get().progress?.total || 0 });
    }
  },
}));
