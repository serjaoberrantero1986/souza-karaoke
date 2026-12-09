const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { Readable, Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { validateInventory } = require('./library-backup-manifest.cjs');

// Restores to a newly created directory only; never overwrites an existing library.
async function restoreDriveBackup({ destination, catalog, token, fetchImpl = fetch, onProgress = () => {} }) {
  if (typeof destination !== 'string' || !path.isAbsolute(destination) || typeof token !== 'string' || !token) throw new Error('Escolha uma pasta e conecte o Google Drive.');
  const inventory = validateInventory(catalog);
  if (!inventory.files.length) throw new Error('O backup está vazio.');
  const ids = catalog.files.map(file => file.id);
  if (ids.some(id => typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(id)) || new Set(ids).size !== ids.length) throw new Error('O catálogo contém identificadores de arquivo inválidos.');
  const parent = await fsp.lstat(destination);
  if (!parent.isDirectory() || parent.isSymbolicLink()) throw new Error('Escolha uma pasta de destino válida.');
  const root = await fsp.mkdtemp(path.join(destination, 'DoReMiFode-restauracao-'));
  const library = path.join(root, 'DoReMiFode Studio');
  await fsp.mkdir(library);
  let received = 0;
  try {
    for (const [index, item] of inventory.files.entries()) {
      const file = path.join(library, ...item.path.split('/'));
      await fsp.mkdir(path.dirname(file), { recursive: true });
      const response = await fetchImpl(`https://www.googleapis.com/drive/v3/files/${ids[index]}?alt=media`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(1800000) });
      if (!response.ok || !response.body) throw new Error('Não foi possível baixar um arquivo do backup.');
      const hash = crypto.createHash('sha256'); let count = 0;
      const check = new Transform({ transform(chunk, _encoding, callback) { count += chunk.length; if (count > item.size) { callback(new Error('O arquivo recebido é maior que o esperado.')); return; } hash.update(chunk); onProgress(received + count, inventory.totalBytes); callback(null, chunk); } });
      await pipeline(Readable.fromWeb(response.body), check, fs.createWriteStream(file, { flags: 'wx' }));
      if (count !== item.size || hash.digest('hex') !== item.sha256) throw new Error('A integridade de um arquivo restaurado não confere.');
      received += count;
    }
    const byPath = new Map(inventory.files.map(item => [item.path, item]));
    let unavailableSources = 0;
    for (const item of inventory.files) {
      const match = /^projetos\/([a-f0-9]{32})\/manifest\.json$/.exec(item.path);
      if (!match) continue;
      const file = path.join(library, ...item.path.split('/'));
      let project; try { project = JSON.parse(await fsp.readFile(file, 'utf8')); } catch { throw new Error('Manifesto de projeto inválido.'); }
      if (project.portableYoutubeId) continue;
      const original = project.stems?.Original;
      const portableHash = typeof original === 'string' ? project.portableSha256?.[original] : undefined;
      const originalPath = typeof original === 'string' ? `projetos/${match[1]}/${original}` : '';
      const entry = byPath.get(originalPath);
      if (!entry || !/\.(mp3|wav|flac)$/i.test(original || '') || entry.sha256 !== portableHash) { unavailableSources++; continue; }
      // The restored project lives in a new directory. Point only its copy to
      // the verified local original; preserve the original source identity.
      project.source = path.join(library, ...originalPath.split('/'));
      await fsp.writeFile(file, JSON.stringify(project, null, 2), 'utf8');
    }
    return { folder: root, files: inventory.files.length, totalBytes: inventory.totalBytes, unavailableSources };
  } catch {
    // Keep the new directory for inspection; no existing files were changed.
    throw new Error(`A restauração não foi concluída. Os arquivos existentes foram preservados. A cópia incompleta está em: ${root}`);
  }
}

module.exports = { restoreDriveBackup };
