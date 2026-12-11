const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

// An inventory is only a description. It never copies, removes or uploads files.
async function inventoryLibrary(folder, throwIfCancelled = () => {}) {
  throwIfCancelled();
  if (typeof folder !== 'string' || !path.isAbsolute(folder)) throw new Error('Escolha uma pasta de biblioteca válida.');
  const root = path.join(folder, 'DoReMiFode Studio');
  const rootStat = await fsp.lstat(root);
  if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) throw new Error('A biblioteca não está disponível.');
  const files = [];
  async function visit(directory, relative) {
    const entries = await fsp.readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      throwIfCancelled();
      if ((relative === 'projetos' && entry.name.startsWith('.preparando-')) || (relative === 'letras' && entry.name.startsWith('.letra-')) || (relative.startsWith('letras/') && (entry.name.startsWith('.palavras-') || entry.name.startsWith('.silabas-')) && entry.name.endsWith('.tmp'))) continue;
      if (!entry.name || entry.name === '.' || entry.name === '..' || /[\\/:\0]/.test(entry.name)) throw new Error('Nome de arquivo inválido na biblioteca.');
      const rel = relative ? `${relative}/${entry.name}` : entry.name;
      const full = path.join(directory, entry.name);
      const stat = await fsp.lstat(full);
      if (stat.isSymbolicLink()) throw new Error('A biblioteca contém um atalho que não pode ser incluído no backup.');
      if (stat.isDirectory()) { await visit(full, rel); continue; }
      if (!stat.isFile()) throw new Error('A biblioteca contém um item que não pode ser incluído no backup.');
      const hash = crypto.createHash('sha256');
      for await (const chunk of fs.createReadStream(full)) { throwIfCancelled(); hash.update(chunk); }
      const after = await fsp.stat(full);
      if (stat.size !== after.size || stat.mtimeMs !== after.mtimeMs) throw new Error('A biblioteca foi alterada durante a verificação. Tente novamente.');
      files.push({ path: rel, size: stat.size, sha256: hash.digest('hex') });
    }
  }
  for (const name of ['projetos', 'letras']) {
    const directory = path.join(root, name);
    let stat;
    try { stat = await fsp.lstat(directory); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Pasta da biblioteca inválida.');
    await visit(directory, name);
  }
  return { version: 1, files, totalBytes: files.reduce((total, file) => total + file.size, 0) };
}

// Treat a remotely supplied manifest as untrusted before restoring anything.
function validateInventory(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.files) || value.files.length > 100000) throw new Error('O catálogo do backup é inválido.');
  const seen = new Set(); let totalBytes = 0;
  for (const file of value.files) {
    if (!file || typeof file.path !== 'string' || file.path.length > 1024 || /[\\:\0]/.test(file.path)) throw new Error('O catálogo contém um caminho inválido.');
    const parts = file.path.split('/');
    if (parts.length < 2 || !['projetos', 'letras'].includes(parts[0]) || parts.some(part => !part || part === '.' || part === '..' || /[<>"|?*]/.test(part) || Array.from(part).some(char => char.charCodeAt(0) < 32) || /[. ]$/.test(part) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i.test(part))) throw new Error('O catálogo contém um caminho inválido.');
    const key = file.path.normalize('NFC').toLowerCase();
    if (seen.has(key)) throw new Error('O catálogo contém arquivos duplicados.');
    seen.add(key);
    if (!Number.isSafeInteger(file.size) || file.size < 0 || typeof file.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(file.sha256)) throw new Error('O catálogo contém informações inválidas.');
    totalBytes += file.size;
    if (!Number.isSafeInteger(totalBytes)) throw new Error('O tamanho do backup é inválido.');
  }
  if (value.totalBytes !== totalBytes) throw new Error('O tamanho do catálogo não confere.');
  return { version: 1, files: value.files.map(file => ({ path: file.path, size: file.size, sha256: file.sha256 })), totalBytes };
}

module.exports = { inventoryLibrary, validateInventory };
