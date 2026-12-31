import { platform } from '../platform/electronBridge';
import { useEffect, useState } from 'react';
import { Button, Modal } from './ui';
import { useDriveBackupStore } from '../stores/driveBackupStore';

type Backup = { id: string; name: string; createdTime: string };
export function GoogleDriveBackup({ onClose, onLibraryChanged }: { onClose: () => void; onLibraryChanged: () => void }) {
  const [connected, setConnected] = useState(false); const [pending, setPending] = useState(false);
  const [backups, setBackups] = useState<Backup[]>([]); const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  const [cancelMessage, setCancelMessage] = useState('');
  const [progress, setProgress] = useState<{ current: number; total: number }>();
  const [restored, setRestored] = useState(''); const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [library, setLibrary] = useState<{ folder: string; available: boolean }>({ folder: '', available: false });
  const desktop = platform.desktop;
  const transfer = useDriveBackupStore();
  const backupRunning = transfer.status === 'running';
  const isBusy = busy || backupRunning;
  useEffect(() => { if (!backupRunning) setCancelMessage(''); }, [backupRunning]);
  useEffect(() => {
    if (!desktop) return;
    let active = true;
    void desktop.driveStatus().then(async status => { if (!active) return; setConnected(status.connected); setPending(status.pending); if (status.backup?.status === 'running') useDriveBackupStore.getState().updateProgress({ ...status.backup, status: 'running' }); if (status.connected && useDriveBackupStore.getState().status !== 'running') { const items = await desktop.driveList(); if (active) { setBackups(items); setSelected(items[0]?.id || ''); } } }).catch(() => { if (active) setMessage('Não foi possível consultar a conexão com o Google Drive.'); });
    void desktop.studioLibraryStatus().then(value => { if (active) setLibrary(value); }).catch(() => { if (active) setMessage('Não foi possível consultar a biblioteca.'); });
    const stop = desktop.driveListen(update => { if (active) setProgress(update); });
    return () => { active = false; stop(); };
  }, [desktop]);
  useEffect(() => {
    if (!desktop || (transfer.status !== 'completed' && transfer.status !== 'failed' && transfer.status !== 'cancelled')) return;
    let active = true;
    setMessage(transfer.message);
    void desktop.driveStatus().then(async status => {
      if (!active) return;
      setConnected(status.connected); setPending(status.pending);
      if (status.connected) { const items = await desktop.driveList(); if (active) { setBackups(items); setSelected(items[0]?.id || ''); } }
    }).catch(() => { /* Preserve the transfer result. */ });
    return () => { active = false; };
  }, [desktop, transfer.status, transfer.message]);
  if (!desktop) return null;
  async function run(action: () => Promise<void>) { if (busy || useDriveBackupStore.getState().status === 'running') return; setBusy(true); setMessage(''); setProgress(undefined); try { await action(); } catch (error) { setMessage(error instanceof Error ? error.message.replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '') : 'Não foi possível concluir a operação.'); } finally { try { const status = await desktop!.driveStatus(); setConnected(status.connected); setPending(status.pending); } catch { /* Keep the original operation message. */ } setBusy(false); } }
  async function refresh() { const status = await desktop!.driveStatus(); setConnected(status.connected); setPending(status.pending); if (status.connected) { const items = await desktop!.driveList(); setBackups(items); setSelected(previous => items.some(item => item.id === previous) ? previous : items[0]?.id || ''); } }
  return <Modal title="Backup no Google Drive" onClose={() => { if (!busy) onClose(); }}>
    <div className="drive-backup">
      <p>{connected ? 'Conta conectada ao Google Drive.' : 'Conecte sua conta pelo navegador para usar o Google Drive.'}</p>
      <Button disabled={isBusy} onClick={() => void run(async () => { const result = await desktop.driveConnect(); if (!result.cancelled) { await refresh(); setMessage('Conta conectada.'); } })}>{connected ? 'Conectar outra conta' : 'Conectar Google Drive'}</Button>
      <h3>Criar backup</h3>
      <p>A biblioteca de músicas preparadas será copiada. A operação não remove seus arquivos locais.</p>
      <p>Cada backup é uma cópia completa e ocupa espaço no Google Drive.</p>
      <p>Playlists, fotos e configurações do aplicativo não estão incluídas.</p>
      <p>{library.available ? `Biblioteca: ${library.folder}` : 'Escolha uma pasta para a biblioteca antes de criar o backup.'}</p>
      <Button disabled={isBusy} onClick={() => void run(async () => { const result = await desktop.studioSelectLibrary(); if (result) { setLibrary(result); onLibraryChanged(); } })}>Escolher biblioteca</Button>
      {pending && <p>Há um envio interrompido que pode ser retomado com a mesma conta e biblioteca.</p>}
      <div className="inline-actions"><Button primary disabled={isBusy || !connected || !library.available} onClick={() => void transfer.start()}>{pending ? 'Continuar backup' : 'Criar backup'}</Button>{pending && !confirmDiscard && <Button disabled={isBusy} onClick={() => setConfirmDiscard(true)}>Descartar retomada</Button>}</div>
      {backupRunning && <div role="status"><p>{transfer.message || (transfer.progress?.total ? `Enviando backup: ${Math.min(100, Math.floor(transfer.progress.current / transfer.progress.total * 100))}%` : 'Preparando backup...')}</p><progress aria-label="Progresso do backup" max={transfer.progress?.total || 1} {...(transfer.progress?.total ? { value: transfer.progress.current } : {})}/><p>Você pode fechar esta janela e continuar usando o aplicativo.</p><Button disabled={!!transfer.message || cancelMessage === 'Solicitando cancelamento...'} onClick={() => { setCancelMessage('Solicitando cancelamento...'); void desktop.driveCancelBackup().then(result => { setCancelMessage(result.accepted ? 'Cancelamento solicitado. Aguarde a confirmação.' : 'O backup está na etapa final e não pode mais ser cancelado.'); }).catch(() => setCancelMessage('Não foi possível solicitar o cancelamento. Reinicie o aplicativo para carregar a versão atual.')); }}>Cancelar backup</Button>{cancelMessage && <p role="status">{cancelMessage}</p>}</div>}
      {confirmDiscard && <div><p>O progresso salvo neste computador será removido. A pasta incompleta no Drive não será apagada.</p><Button disabled={isBusy} onClick={() => void run(async () => { await desktop.driveDiscardPending(); setConfirmDiscard(false); await refresh(); setMessage('Progresso de retomada descartado.'); })}>Confirmar descarte</Button><Button disabled={isBusy} onClick={() => setConfirmDiscard(false)}>Cancelar</Button></div>}
      <h3>Restaurar backup</h3>
      <p>A restauração cria uma pasta nova e preserva as bibliotecas existentes.</p>
      {backups.length > 0 ? <select aria-label="Backup para restaurar" value={selected} disabled={isBusy} onChange={event => setSelected(event.target.value)}>{backups.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select> : <p>{backupRunning ? 'A lista estará disponível após o backup.' : 'Nenhum backup concluído encontrado.'}</p>}
      <div className="inline-actions"><Button disabled={isBusy || !connected} onClick={() => void run(refresh)}>Atualizar lista</Button><Button disabled={isBusy || !selected} onClick={() => void run(async () => { const result = await desktop.driveRestore(selected); if (result) { setRestored(result.folder); setMessage(`Biblioteca restaurada em: ${result.folder}${result.unavailableSources ? `. ${result.unavailableSources} projeto(s) não possuem cópia portátil do áudio original e podem exigir o arquivo original.` : ''}`); } })}>Restaurar em pasta nova</Button></div>
      {restored && <Button disabled={isBusy} onClick={() => void run(async () => { const result = await desktop.driveUseRestored(); setLibrary(result); onLibraryChanged(); setMessage('Biblioteca restaurada selecionada para as próximas músicas.'); })}>Usar biblioteca restaurada</Button>}
      {busy && <div><p role="status">Aguarde a conclusão da operação...</p><progress aria-label="Progresso do backup ou restauração" max={progress?.total || 1} {...(progress?.total ? { value: progress.current } : {})}/></div>}
      {message && <p role="status">{message}</p>}
    </div>
  </Modal>;
}
