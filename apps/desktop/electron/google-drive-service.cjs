const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { authorizeDrive } = require('./google-drive-auth.cjs');
const { backupLibraryToDrive } = require('./google-drive-backup.cjs');
const { restoreDriveBackup } = require('./google-drive-restore.cjs');
const { readDriveClientConfig } = require('./google-drive-client-config.cjs');

function registerGoogleDrive({ ipcMain, dialog, shell, safeStorage, userData, root, readLibrary, setLibrary, fetchImpl = fetch, authorize = authorizeDrive, backup = backupLibraryToDrive, restore = restoreDriveBackup, clientConfig = () => readDriveClientConfig({ root }) }) {
  const credentialsFile = path.join(userData, 'google-drive-session.enc');
  const checkpointFile = path.join(userData, 'google-drive-backup.enc');
  let access; let busy = false; let restoredFolder = '';
  let cancelBackup = null;
  let backupState = { status: 'idle', id: '', current: 0, total: 0, message: '' };
  function secure() { if (!safeStorage.isEncryptionAvailable() || (process.platform === 'linux' && safeStorage.getSelectedStorageBackend() === 'basic_text')) throw new Error('A proteção de credenciais do sistema não está disponível.'); }
  async function readEncrypted(file) { try { secure(); return JSON.parse(safeStorage.decryptString(await fs.readFile(file))); } catch (error) { if (error.code === 'ENOENT') return null; throw new Error('Não foi possível acessar a conexão salva do Google Drive.'); } }
  async function writeEncrypted(file, value) { secure(); const temp = `${file}.${crypto.randomUUID()}.tmp`; try { await fs.writeFile(temp, safeStorage.encryptString(JSON.stringify(value)), { flag: 'wx', mode: 0o600 }); await fs.rename(temp, file); } finally { await fs.rm(temp, { force: true }); } }
  async function credentials() { const value = await readEncrypted(credentialsFile); if (!value?.clientId || !value.refreshToken) throw new Error('Conecte sua conta do Google Drive.'); return value; }
  async function token() {
    if (access && access.expiresAt > Date.now() + 60000) return access.token;
    const config = await credentials();
    const body = new URLSearchParams({ client_id: config.clientId, refresh_token: config.refreshToken, grant_type: 'refresh_token' });
    if (config.clientSecret) body.set('client_secret', config.clientSecret);
    const response = await fetchImpl('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('A conexão com o Google Drive expirou. Conecte a conta novamente.');
    const data = await response.json();
    if (typeof data.access_token !== 'string') throw new Error('O Google Drive não retornou uma conexão válida.');
    access = { token: data.access_token, expiresAt: Date.now() + Math.max(0, Number(data.expires_in) || 0) * 1000 };
    return access.token;
  }
  async function exclusive(action) { if (busy) throw new Error('Já existe uma operação de backup em andamento.'); busy = true; try { return await action(); } finally { busy = false; } }
  async function api(url, accessToken) { const response = await fetchImpl(url, { headers: { Authorization: `Bearer ${accessToken}` }, signal: AbortSignal.timeout(30000) }); if (!response.ok) throw new Error('Não foi possível consultar o Google Drive.'); return response; }
  function progress(sender, current, total) { if (!sender.isDestroyed()) sender.send('drive:progress', { current, total }); }
  ipcMain.handle('drive:status', async () => ({ connected: !!(await readEncrypted(credentialsFile)), pending: !!(await readEncrypted(checkpointFile)), backup: { ...backupState } }));
  ipcMain.handle('drive:cancel-backup', () => cancelBackup ? cancelBackup() : { accepted: false });
  ipcMain.handle('drive:discard-pending', () => exclusive(async () => { await fs.rm(checkpointFile, { force: true }); return { discarded: true }; }));
  ipcMain.handle('drive:connect', () => exclusive(async () => {
    secure();
    const saved = await readEncrypted(credentialsFile);
    const client = saved?.clientId ? { clientId: saved.clientId, clientSecret: saved.clientSecret || '' } : await clientConfig();
    const result = await authorize({ ...client, openExternal: url => shell.openExternal(url), fetchImpl });
    if (!result.refreshToken) throw new Error('O Google não autorizou acesso persistente. Tente conectar novamente.');
    await writeEncrypted(credentialsFile, { ...client, refreshToken: result.refreshToken });
    access = { token: result.accessToken, expiresAt: Date.now() + result.expiresIn * 1000 };
    return { connected: true, cancelled: false };
  }));
  ipcMain.handle('drive:list', () => exclusive(async () => {
    const auth = await token(); const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.searchParams.set('q', "trashed = false and mimeType = 'application/vnd.google-apps.folder' and appProperties has { key='doremifode' and value='backup-v1' } and appProperties has { key='status' and value='complete' }");
    url.searchParams.set('fields', 'files(id,name,createdTime)'); url.searchParams.set('pageSize', '100'); url.searchParams.set('orderBy', 'createdTime desc');
    const data = await (await api(url, auth)).json();
    return (Array.isArray(data.files) ? data.files : []).filter(item => typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,256}$/.test(item.id)).map(item => ({ id: item.id, name: String(item.name || 'Backup'), createdTime: String(item.createdTime || '') }));
  }));
  ipcMain.handle('drive:backup', event => exclusive(async () => {
    backupState = { status: 'running', id: crypto.randomUUID(), current: 0, total: 0, message: '' };
    const publish = () => { if (!event.sender.isDestroyed()) event.sender.send('drive:progress', { ...backupState }); };
    let cancelled = false; let finalizing = false; const cancelController = new AbortController();
    const throwIfCancelled = () => { if (cancelled) { const error = new Error('Backup cancelado.'); error.code = 'BACKUP_CANCELLED'; throw error; } };
    cancelBackup = () => {
      if (finalizing) return { accepted: false };
      cancelled = true;
      cancelController.abort();
      backupState = { ...backupState, message: 'Cancelando backup. Aguarde a conclusão da etapa atual...' };
      publish();
      return { accepted: true };
    };
    publish();
    try {
    const library = await readLibrary(); if (!library.available) throw new Error('Escolha uma biblioteca disponível antes de criar o backup.');
    const auth = await token(); const config = await credentials();
    const owner = crypto.createHash('sha256').update(config.clientId).update('\0').update(config.refreshToken).digest('hex');
    const saved = await readEncrypted(checkpointFile);
    if (saved && (saved.owner !== owner || saved.folder !== library.folder)) throw new Error('Há um backup pendente de outra conta ou biblioteca. Conecte a conta e a biblioteca usadas anteriormente.');
    throwIfCancelled();
    const result = await backup({ folder: library.folder, token: auth, fetchImpl, checkpoint: saved?.checkpoint || null, throwIfCancelled, cancelSignal: cancelController.signal, onFinalizing: () => { finalizing = true; }, onProgress: (current, total) => { backupState = { ...backupState, current, total }; publish(); }, onCheckpoint: checkpoint => writeEncrypted(checkpointFile, { owner, folder: library.folder, checkpoint }) });
    let pendingCleanup = false;
    try { await fs.rm(checkpointFile, { force: true }); } catch { pendingCleanup = true; }
    backupState = { ...backupState, status: 'completed', message: pendingCleanup ? 'Backup concluído, mas o progresso salvo não pôde ser removido. Descarte a retomada antes de criar outro.' : 'Backup concluído no Google Drive.' };
    publish();
    return { ...result, pendingCleanup };
    } catch (error) {
      if (error?.code === 'BACKUP_CANCELLED') {
        backupState = { ...backupState, status: 'cancelled', message: 'Backup cancelado. Se houver progresso salvo, você poderá retomá-lo.' };
        publish();
        return { cancelled: true };
      }
      backupState = { ...backupState, status: 'failed', message: error instanceof Error ? error.message.replace(/https?:\/\/\S+/g, '[endereço oculto]') : 'Não foi possível concluir o backup.' };
      publish();
      throw error;
    } finally {
      cancelBackup = null;
    }
  }));
  ipcMain.handle('drive:restore', (event, folderId) => exclusive(async () => {
    if (typeof folderId !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(folderId)) throw new Error('Escolha um backup válido.');
    const selected = await dialog.showOpenDialog({ title: 'Escolher onde criar a biblioteca restaurada', properties: ['openDirectory', 'createDirectory'] });
    if (selected.canceled || !selected.filePaths[0]) return null;
    const auth = await token();
    const details = await (await api(`https://www.googleapis.com/drive/v3/files/${folderId}?fields=id,mimeType,appProperties,trashed`, auth)).json();
    if (details.id !== folderId || details.trashed || details.mimeType !== 'application/vnd.google-apps.folder' || details.appProperties?.doremifode !== 'backup-v1' || details.appProperties?.status !== 'complete') throw new Error('O backup selecionado está incompleto ou indisponível.');
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.searchParams.set('q', `'${folderId}' in parents and name = 'catalogo.json' and trashed = false`); url.searchParams.set('fields', 'files(id,createdTime)'); url.searchParams.set('orderBy', 'createdTime desc'); url.searchParams.set('pageSize', '10');
    const found = await (await api(url, auth)).json(); const id = found.files?.[0]?.id;
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(id)) throw new Error('O catálogo do backup não foi encontrado.');
    const response = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, auth);
    if (!response.body) throw new Error('O catálogo do backup está indisponível.');
    const reader = response.body.getReader(); const chunks = []; let size = 0;
    for (;;) { const item = await reader.read(); if (item.done) break; size += item.value.length; if (size > 10_000_000) { await reader.cancel(); throw new Error('O catálogo do backup é grande demais.'); } chunks.push(Buffer.from(item.value)); }
    let catalog; try { catalog = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new Error('O catálogo do backup é inválido.'); }
    const result = await restore({ destination: selected.filePaths[0], catalog, token: auth, fetchImpl, onProgress: (current, total) => progress(event.sender, current, total) });
    restoredFolder = result.folder; return result;
  }));
  ipcMain.handle('drive:use-restored', () => exclusive(async () => { if (!restoredFolder || typeof setLibrary !== 'function') throw new Error('Restaure uma biblioteca antes de selecioná-la.'); return setLibrary(restoredFolder); }));
}

module.exports = { registerGoogleDrive };
