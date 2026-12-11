const path = require('node:path');
const { inventoryLibrary, validateInventory } = require('./library-backup-manifest.cjs');
const { uploadDriveFile } = require('./google-drive-upload.cjs');

// Uploads a new snapshot. A catalog is written last, so an incomplete upload is
// never presented by the caller as a completed backup.
async function backupLibraryToDrive({ folder, token, fetchImpl = fetch, upload = uploadDriveFile, onProgress = () => {}, checkpoint = null, onCheckpoint = async () => {}, throwIfCancelled = () => {}, cancelSignal, onFinalizing = () => {} }) {
  if (typeof token !== 'string' || !token) throw new Error('Conecte sua conta do Google Drive.');
  const inventory = validateInventory(await inventoryLibrary(folder, throwIfCancelled));
  throwIfCancelled();
  if (!inventory.files.length) throw new Error('A biblioteca não contém projetos ou letras para backup.');
  const largestCatalog = JSON.stringify({ ...inventory, files: inventory.files.map(item => ({ ...item, id: 'x'.repeat(256) })) });
  if (Buffer.byteLength(largestCatalog, 'utf8') > 10_000_000) throw new Error('A biblioteca tem arquivos demais para este formato de backup.');
  const fingerprint = require('node:crypto').createHash('sha256').update(JSON.stringify(inventory)).digest('hex');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' };
  let directory; let uploaded = []; let active = null;
  if (checkpoint) {
    if (checkpoint.fingerprint !== fingerprint || typeof checkpoint.folderId !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(checkpoint.folderId) || !Array.isArray(checkpoint.uploaded) || checkpoint.uploaded.length > inventory.files.length) throw new Error('A biblioteca mudou desde o início do backup. Inicie um novo backup.');
    directory = { id: checkpoint.folderId };
    for (const [index, item] of checkpoint.uploaded.entries()) {
      throwIfCancelled();
      const expected = inventory.files[index];
      if (!item || item.path !== expected.path || item.sha256 !== expected.sha256 || item.size !== expected.size || typeof item.id !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(item.id)) throw new Error('O progresso salvo do backup é inválido.');
      const check = await fetchImpl(`https://www.googleapis.com/drive/v3/files/${item.id}?fields=id,size,sha256Checksum,parents,trashed`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
      if (!check.ok) throw new Error('Um arquivo enviado anteriormente não está disponível no Drive.');
      const remote = await check.json();
      if (remote.id !== item.id || remote.trashed || Number(remote.size) !== item.size || remote.sha256Checksum !== item.sha256 || !Array.isArray(remote.parents) || !remote.parents.includes(directory.id)) throw new Error('Um arquivo enviado anteriormente foi alterado no Drive.');
      uploaded.push(item);
    }
    if (checkpoint.active && checkpoint.active.index === uploaded.length && typeof checkpoint.active.sessionUri === 'string') active = checkpoint.active;
  } else {
    const response = await fetchImpl('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers, body: JSON.stringify({ name: `DoRéMiFode Backup ${new Date().toISOString()}`, mimeType: 'application/vnd.google-apps.folder', appProperties: { doremifode: 'backup-v1', status: 'incomplete' } }), signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error('Não foi possível criar a pasta de backup no Google Drive.');
    directory = await response.json();
    if (typeof directory.id !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(directory.id)) throw new Error('O Google Drive não confirmou a pasta de backup.');
    await onCheckpoint({ fingerprint, folderId: directory.id, uploaded, active: null });
  }
  let sent = uploaded.reduce((sum, item) => sum + item.size, 0);
  for (const [index, item] of inventory.files.entries()) {
    throwIfCancelled();
    if (index < uploaded.length) continue;
    const file = path.join(folder, 'DoReMiFode Studio', ...item.path.split('/'));
    const remote = await upload({ token, file, name: `${index + 1}-${path.posix.basename(item.path)}`, parentId: directory.id, fetchImpl, sessionUri: active?.index === index ? active.sessionUri : '', throwIfCancelled, cancelSignal, onSession: async sessionUri => { active = { index, sessionUri }; await onCheckpoint({ fingerprint, folderId: directory.id, uploaded, active }); }, onProgress: current => onProgress(sent + current, inventory.totalBytes) });
    if (typeof remote.id !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(remote.id) || remote.sha256Checksum !== item.sha256) throw new Error('O Google Drive não confirmou a integridade de um arquivo. O backup não foi concluído.');
    uploaded.push({ ...item, id: remote.id }); sent += item.size; active = null;
    await onCheckpoint({ fingerprint, folderId: directory.id, uploaded, active });
  }
  throwIfCancelled();
  onFinalizing();
  const boundary = `doremifode_${require('node:crypto').randomBytes(16).toString('hex')}`;
  const catalog = JSON.stringify({ ...inventory, files: uploaded });
  const metadata = JSON.stringify({ name: 'catalogo.json', parents: [directory.id], mimeType: 'application/json' });
  const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${catalog}\r\n--${boundary}--\r\n`;
  const saved = await fetchImpl('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': `multipart/related; boundary=${boundary}` }, body, signal: AbortSignal.timeout(30000) });
  if (!saved.ok) throw new Error('Não foi possível concluir o catálogo do backup.');
  const catalogResult = await saved.json();
  if (typeof catalogResult.id !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(catalogResult.id)) throw new Error('O Google Drive não confirmou o catálogo do backup.');
  const completed = await fetchImpl(`https://www.googleapis.com/drive/v3/files/${directory.id}?fields=id`, { method: 'PATCH', headers, body: JSON.stringify({ appProperties: { doremifode: 'backup-v1', status: 'complete' } }), signal: AbortSignal.timeout(30000) });
  if (!completed.ok) throw new Error('Não foi possível confirmar a conclusão do backup.');
  return { id: directory.id, files: uploaded.length, totalBytes: inventory.totalBytes };
}

module.exports = { backupLibraryToDrive };
