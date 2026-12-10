const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const extensions = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'];
const isAudio = file => extensions.includes(path.extname(file).slice(1).toLowerCase());
const compare = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' }).compare;

async function instrumentals(folder) {
  const library = await fs.realpath(folder);
  const base = path.join(library, 'DoReMiFode Studio');
  const root = path.join(base, 'projetos');
  if (await fs.realpath(root).catch(() => '') !== root) return [];
  const metadata = new Map();
  const lyrics = path.join(base, 'letras');
  if (await fs.realpath(lyrics).catch(() => '') === lyrics) {
    for (const entry of await fs.readdir(lyrics, { withFileTypes: true }).catch(() => [])) {
      if (!entry.isDirectory() || !/^[a-f0-9]{64}$/.test(entry.name)) continue;
      try {
        const file = path.join(lyrics, entry.name, 'metadata.json');
        const stat = await fs.lstat(file);
        if (!stat.isFile() || stat.size > 1_000_000) continue;
        const data = JSON.parse(await fs.readFile(file, 'utf8'));
        if (typeof data.title === 'string' && typeof data.artist === 'string') metadata.set(data.sourceSha256, data);
      } catch { /* An instrumental can play without lyric metadata. */ }
    }
  }
  const entries = await fs.readdir(root, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const tracks = new Map();
  for (const entry of entries.sort((a, b) => compare(a.name, b.name))) {
    if (!entry.isDirectory() || !/^[a-f0-9]{32}$/.test(entry.name)) continue;
    try {
      const project = path.join(root, entry.name);
      const manifest = path.join(project, 'manifest.json');
      const manifestStat = await fs.lstat(manifest);
      if (!manifestStat.isFile() || manifestStat.size > 1_000_000) continue;
      const data = JSON.parse(await fs.readFile(manifest, 'utf8'));
      if (data.schemaVersion !== 1 || data.status !== 'completed' ||
          data.selection?.startSeconds !== 0 || data.selection?.durationSeconds !== null) continue;
      const stem = data.stems?.Instrumental;
      if (typeof stem !== 'string' || !isAudio(stem) || /[\\:]/.test(stem) ||
          stem.split('/').some(part => !part || part === '.' || part === '..')) continue;
      const file = path.join(project, stem);
      const realFile = await fs.realpath(file);
      const relative = path.relative(await fs.realpath(project), realFile);
      if (relative.startsWith('..') || path.isAbsolute(relative)) continue;
      const stat = await fs.lstat(file);
      if (!stat.isFile() || !stat.size) continue;
      const meta = metadata.get(data.sourceSha256);
      const source = typeof data.source === 'string' ? data.source : '';
      const title = meta?.title || path.basename(source, path.extname(source)) || entry.name;
      const artist = meta?.artist || '';
      const key = data.portableYoutubeId || data.sourceSha256 || entry.name;
      if (!tracks.has(key)) tracks.set(key, { file: realFile, label: [artist, title].filter(Boolean).join(' — ') });
    } catch { /* The project can be unavailable or incomplete. */ }
  }
  return [...tracks.values()].sort((a, b) => compare(a.label, b.label));
}

function registerBackgroundMusic({ ipcMain, dialog, rendererServer, userData, readLibrary }) {
  const configPath = path.join(userData, 'background-music.json');
  async function readConfig() {
    try { return JSON.parse(await fs.readFile(configPath, 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
  }
  ipcMain.handle('music:select', async (_event, source) => {
    if (source !== 'file' && source !== 'folder') throw new Error('Fonte de música ambiente inválida.');
    const result = await dialog.showOpenDialog(source === 'file'
      ? { title: 'Escolher música ambiente', properties: ['openFile'], filters: [{ name: 'Áudio', extensions }] }
      : { title: 'Escolher pasta de música ambiente', properties: ['openDirectory'] });
    if (result.canceled || !result.filePaths[0]) return false;
    const config = await readConfig();
    config[source === 'file' ? 'path' : 'folder'] = result.filePaths[0];
    const temporary = `${configPath}.${randomUUID()}.tmp`;
    try {
      await fs.writeFile(temporary, JSON.stringify(config), { flag: 'wx' });
      await fs.rename(temporary, configPath);
    } finally { await fs.rm(temporary, { force: true }); }
    return true;
  });
  ipcMain.handle('music:load', async (_event, source) => {
    let tracks;
    if (source === 'library') {
      const library = await readLibrary();
      if (!library.available) throw new Error('Escolha ou reconecte a biblioteca do DoRéMiFode.');
      tracks = await instrumentals(library.folder);
    } else if (source === 'file' || source === 'folder') {
      const config = await readConfig();
      const location = source === 'file' ? config.path : config.folder;
      if (!location) throw new Error(source === 'file' ? 'Escolha um arquivo de áudio.' : 'Escolha uma pasta de áudio.');
      try {
        if (source === 'file') {
          const file = await fs.realpath(location);
          tracks = isAudio(file) && (await fs.stat(file)).isFile() ? [{ file }] : [];
        } else {
          const folder = await fs.realpath(location);
          tracks = (await fs.readdir(folder, { withFileTypes: true }))
            .filter(entry => entry.isFile() && isAudio(entry.name))
            .sort((a, b) => compare(a.name, b.name))
            .map(entry => ({ file: path.join(folder, entry.name) }));
        }
      } catch { throw new Error('A fonte de áudio escolhida está indisponível. Confira o local ou selecione-o novamente.'); }
    } else throw new Error('Fonte de música ambiente inválida.');
    if (!tracks.length) throw new Error(source === 'library' ? 'A biblioteca ainda não tem faixas instrumentais disponíveis.' : 'Nenhum arquivo de áudio compatível foi encontrado.');
    return rendererServer.setBackgroundTracks(source, tracks.map(track => track.file));
  });
}

module.exports = { registerBackgroundMusic };
