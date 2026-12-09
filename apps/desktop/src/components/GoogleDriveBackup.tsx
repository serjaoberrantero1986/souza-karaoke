import { useEffect, useState } from 'react';
import { Button, Modal } from './ui';

type Backup = { id: string; name: string; createdTime: string };
export function GoogleDriveBackup({ onClose, onLibraryChanged }: { onClose: () => void; onLibraryChanged: () => void }) {
  const [connected, setConnected] = useState(false); const [pending, setPending] = useState(false);
  const [backups, setBackups] = useState<Backup[]>([]); const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  const [progress, setProgress] = useState<{ current: number; total: number }>();
  const [restored, setRestored] = useState(''); const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [library, setLibrary] = useState<{ folder: string; available: boolean }>({ folder: '', available: false });
  const desktop = window.desktop;
  useEffect(() => {
    if (!desktop) return;
    let active = true;
    void desktop.driveStatus().then(async status => { if (!active) return; setConnected(status.connected); setPending(status.pending); if (status.connected) { const items = await desktop.driveList(); if (active) { setBackups(items); setSelected(items[0]?.id || ''); } } }).catch(() => { if (active) setMessage('Não foi possível consultar a conexão com o Google Drive.'); });
    void desktop.studioLibraryStatus().then(value => { if (active) setLibrary(value); }).catch(() => { if (active) setMessage('Não foi possível consultar a biblioteca.'); });
    const stop = desktop.driveListen(update => { if (active) setProgress(update); });
    return () => { active = false; stop(); };
  }, [desktop]);
  if (!desktop) return null;
  async function run(action: () => Promise<void>) { if (busy) return; setBusy(true); setMessage(''); setProgress(undefined); try { await action(); } catch (error) { setMessage(error instanceof Error ? error.message.replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '') : 'Não foi possível concluir a operação.'); } finally { try { const status = await desktop!.driveStatus(); setConnected(status.connected); setPending(status.pending); } catch { /* Keep the original operation message. */ } setBusy(false); } }
  async function refresh() { const status = await desktop!.driveStatus(); setConnected(status.connected); setPending(status.pending); if (status.connected) { const items = await desktop!.driveList(); setBackups(items); setSelected(previous => items.some(item => item.id === previous) ? previous : items[0]?.id || ''); } }
  return <Modal title="Backup no Google Drive" onClose={() => { if (!busy) onClose(); }}>
    <div className="drive-backup">
      <p>{connected ? 'Conta conectada ao Google Drive.' : 'Conecte sua conta e escolha o arquivo de credencial Google para computador.'}</p>
      <Button disabled={busy} onClick={() => void run(async () => { const result = await desktop.driveConnect(); if (!result.cancelled) { await refresh(); setMessage('Conta conectada.'); } })}>{connected ? 'Conectar outra conta' : 'Conectar Google Drive'}</Button>
      <h3>Criar backup</h3>
      <p>A biblioteca de músicas preparadas será copiada. A operação não remove seus arquivos locais.</p>
      <p>Cada backup é uma cópia completa e ocupa espaço no Google Drive.</p>
      <p>Playlists, fotos e configurações do aplicativo não estão incluídas.</p>
      <p>{library.available ? `Biblioteca: ${library.folder}` : 'Escolha uma pasta para a biblioteca antes de criar o backup.'}</p>
      <Button disabled={busy} onClick={() => void run(async () => { const result = await desktop.studioSelectLibrary(); if (result) { setLibrary(result); onLibraryChanged(); } })}>Escolher biblioteca</Button>
      {pending && <p>Há um envio interrompido que pode ser retomado com a mesma conta e biblioteca.</p>}
      <div className="inline-actions"><Button primary disabled={busy || !connected || !library.available} onClick={() => void run(async () => { const result = await desktop.driveBackup(); try { await refresh(); setMessage(result.pendingCleanup ? 'Backup concluído, mas o progresso salvo não pôde ser removido. Descarte a retomada antes de criar outro.' : 'Backup concluído no Google Drive.'); } catch { setMessage('Backup concluído, mas a lista não pôde ser atualizada.'); } })}>{pending ? 'Continuar backup' : 'Criar backup'}</Button>{pending && !confirmDiscard && <Button disabled={busy} onClick={() => setConfirmDiscard(true)}>Descartar retomada</Button>}</div>
      {confirmDiscard && <div><p>O progresso salvo neste computador será removido. A pasta incompleta no Drive não será apagada.</p><Button disabled={busy} onClick={() => void run(async () => { await desktop.driveDiscardPending(); setConfirmDiscard(false); await refresh(); setMessage('Progresso de retomada descartado.'); })}>Confirmar descarte</Button><Button disabled={busy} onClick={() => setConfirmDiscard(false)}>Cancelar</Button></div>}
      <h3>Restaurar backup</h3>
      <p>A restauração cria uma pasta nova e preserva as bibliotecas existentes.</p>
      {backups.length > 0 ? <select aria-label="Backup para restaurar" value={selected} disabled={busy} onChange={event => setSelected(event.target.value)}>{backups.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select> : <p>Nenhum backup concluído encontrado.</p>}
      <div className="inline-actions"><Button disabled={busy || !connected} onClick={() => void run(refresh)}>Atualizar lista</Button><Button disabled={busy || !selected} onClick={() => void run(async () => { const result = await desktop.driveRestore(selected); if (result) { setRestored(result.folder); setMessage(`Biblioteca restaurada em: ${result.folder}${result.unavailableSources ? `. ${result.unavailableSources} projeto(s) não possuem cópia portátil do áudio original e podem exigir o arquivo original.` : ''}`); } })}>Restaurar em pasta nova</Button></div>
      {restored && <Button disabled={busy} onClick={() => void run(async () => { const result = await desktop.driveUseRestored(); setLibrary(result); onLibraryChanged(); setMessage('Biblioteca restaurada selecionada para as próximas músicas.'); })}>Usar biblioteca restaurada</Button>}
      {busy && <div><p role="status">Aguarde a conclusão da operação...</p><progress aria-label="Progresso do backup ou restauração" max={progress?.total || 1} {...(progress?.total ? { value: progress.current } : {})}/></div>}
      {message && <p role="status">{message}</p>}
    </div>
  </Modal>;
}
