const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { preferredLyrics } = require('./prepared-lyrics.cjs');
const { spawn } = require('node:child_process');
const { StringDecoder } = require('node:string_decoder');

function registerStudioProcess({ ipcMain, dialog, rendererServer, root, userData, runtime = null }) {
  let active;
  const prepared = new Map();
  const dataRoot = runtime ? path.join(userData, 'studio-data') : path.join(root, '.studio-data');
  const studioPython = () => process.env.KARAOKE_STUDIO_PYTHON || (runtime ? path.join(runtime, 'python', 'studio', 'python.exe') : path.join(root, '.studio-venv312', 'Scripts', 'python.exe'));
  const studioEnvironment = () => ({ ...process.env, PYTHONUTF8: '1', ...(runtime ? { KARAOKE_STUDIO_DATA: dataRoot, KARAOKE_STUDIO_MODELS: path.join(runtime, 'models'), KARAOKE_STUDIO_BIN: path.join(runtime, 'bin'), KARAOKE_LYRICS_PYTHON: path.join(runtime, 'python', 'lyrics', 'python.exe'), KARAOKE_PACKAGED_RUNTIME: runtime, PATH: `${path.join(runtime, 'bin')}${path.delimiter}${process.env.PATH || ''}` } : {}) });
  const send = (sender, update) => { if (!sender.isDestroyed()) sender.send('studio:progress', update); };
  const libraryConfig = path.join(userData, 'studio-library.json');
  async function readLibrary() {
    try {
      const data = JSON.parse(await fsp.readFile(libraryConfig, 'utf8'));
      if (typeof data.folder !== 'string' || !path.isAbsolute(data.folder)) throw new Error('Configuração da biblioteca inválida.');
      try { return { folder: data.folder, available: (await fsp.stat(data.folder)).isDirectory() }; } catch { return { folder: data.folder, available: false }; }
    } catch (error) { if (error.code === 'ENOENT') return { folder: '', available: false }; throw error; }
  }
  ipcMain.handle('studio:library-status', readLibrary);
  ipcMain.handle('studio:library-prepared', async () => {
    const library = await readLibrary();
    if (!library.available) return [];
    return require('./prepared-library.cjs').listPreparedLibrary(library.folder);
  });
  async function setLibrary(folder) {
    if (active) throw new Error('Aguarde o processamento terminar para escolher a biblioteca.');
    if (typeof folder !== 'string' || !path.isAbsolute(folder)) throw new Error('Escolha uma pasta válida.');
    folder = path.resolve(folder);
    if (!(await fsp.stat(folder)).isDirectory()) throw new Error('Escolha uma pasta válida.');
    const temporary = `${libraryConfig}.${require('node:crypto').randomUUID()}.tmp`;
    try { await fsp.writeFile(temporary, JSON.stringify({ folder }), { flag: 'wx' }); await fsp.rename(temporary, libraryConfig); }
    finally { await fsp.rm(temporary, { force: true }); }
    return { folder, available: true };
  }
  ipcMain.handle('studio:library-select', async () => {
    if (active) throw new Error('Aguarde o processamento terminar para escolher a biblioteca.');
    const result = await dialog.showOpenDialog({ title: 'Escolher pasta da biblioteca do Studio', properties: ['openDirectory', 'createDirectory'] });
    if (result.canceled || !result.filePaths[0]) return null;
    return setLibrary(result.filePaths[0]);
  });
  ipcMain.handle('studio:activate-prepared', (_event, key) => {
    const project = prepared.get(key);
    if (!project) throw new Error('A música preparada não está disponível nesta sessão.');
    rendererServer.setStudioDirectory(project.directory, project.entries.map(item => item.file));
    return { lyrics: project.lyrics, tracks: project.entries.map(item => ({ key: item.key, label: item.label, url: `http://127.0.0.1:17843/__studio/${Buffer.from(item.file).toString('base64url')}` })) };
  });

  ipcMain.handle('studio:select-audio', async () => {
    const result = await dialog.showOpenDialog({ title: 'Escolher música para o Studio', properties: ['openFile'], filters: [{ name: 'Áudio', extensions: ['mp3', 'wav', 'flac'] }] });
    return result.canceled ? '' : result.filePaths[0] || '';
  });
  ipcMain.handle('studio:search', async (_event, query) => {
    if (typeof query !== 'string' || !query.trim() || query.length > 200) throw new Error('Digite o nome da música ou do artista.');
    const python = studioPython();
    if (!fs.existsSync(python)) throw new Error('O mecanismo do Studio ainda não foi preparado neste computador.');
    const child = spawn(python, ['-u', path.join(root, 'tools', 'studio', 'youtube_source.py'), query], { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: studioEnvironment() });
    let output = ''; child.stdout.on('data', data => { output += data.toString('utf8'); });
    return await new Promise((resolve, reject) => {
      child.once('error', () => reject(new Error('Não foi possível iniciar a busca.')));
      child.once('close', code => { try { if (code !== 0) throw new Error(); resolve(JSON.parse(output)); } catch { reject(new Error('Não foi possível buscar músicas. Verifique a conexão e o mecanismo do Studio.')); } });
    });
  });
  ipcMain.handle('studio:start', async (event, options) => {
    if (active) throw new Error('Já existe uma música sendo processada.');
    const youtubeId = String(options?.youtubeId || ''); const source = path.resolve(String(options?.source || '')); const mode = options?.mode === 'instruments' ? 'instruments' : 'karaoke';
    if (youtubeId ? !/^[A-Za-z0-9_-]{11}$/.test(youtubeId) : !/\.(mp3|wav|flac)$/i.test(source) || !fs.existsSync(source) || !fs.statSync(source).isFile()) throw new Error('Escolha uma música ou um arquivo MP3, WAV ou FLAC válido.');
    const python = studioPython();
    const script = path.join(root, 'tools', 'studio', 'separate.py');
    if (!fs.existsSync(python) || !fs.existsSync(script)) throw new Error('O mecanismo do Studio ainda não foi preparado neste computador. Consulte tools/studio/README.md.');
    const library = await readLibrary();
    if (library.folder && !library.available) throw new Error('A pasta da biblioteca não está disponível. Reconecte-a ou escolha outra pasta.');
    if (active) throw new Error('Já existe uma música sendo processada.');
    const lyricsTitle = options?.background && typeof options?.title === 'string' ? options.title.slice(0, 200) : '';
    const lyricsArtist = options?.background && typeof options?.artist === 'string' ? options.artist.slice(0, 200) : '';
    const args = ['-u', script, ...(youtubeId ? ['--youtube-id', youtubeId] : [source]), ...(mode === 'instruments' ? ['--instruments'] : []), ...(library.folder ? ['--library', library.folder] : []), ...(lyricsTitle ? ['--lyrics-title', lyricsTitle, '--lyrics-artist', lyricsArtist] : [])];
    if (lyricsTitle && Number.isFinite(options.trackSeconds) && options.trackSeconds > 0) args.push('--track-seconds', String(options.trackSeconds));
    const child = spawn(python, args, { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: studioEnvironment() });
    const running = { child, sender: event.sender, project: '', cancelled: false, reused: false, output: '', failure: '', lyricsStatus: '', lyricsDiagnostic: '', lyricsDirectory: '', jobId: typeof options?.jobId === 'string' ? options.jobId : '', background: options?.background === true }; active = running;
    const decoder = new StringDecoder('utf8');
    const consumeLine = line => { const text = line.trim(); if (text.startsWith('Projeto: ')) running.project = text.slice(9).trim(); if (text.startsWith('LetraDiretorio: ')) running.lyricsDirectory = text.slice(16).trim(); if (text.startsWith('LetraStatus: ')) running.lyricsStatus = text.slice(13).trim(); if (text.startsWith('LetraDiagnostico: ')) running.lyricsDiagnostic = text.slice(18).trim(); if (text.startsWith('Falha ao salvar na biblioteca:')) running.failure = text; if (text === 'Reutilizando projeto já preparado.') running.reused = true; if (/^(Obtendo áudio|Baixando áudio|Convertendo áudio|Áudio já preparado|Procurando projeto|Reutilizando projeto|Salvando projeto|Separando instrumental|Separando voz principal|Buscando letra|Sincronizando palavras|Sincronizando sílabas)/.test(text)) send(event.sender, { status: 'processing', message: text, jobId: running.jobId, background: running.background }); };
    child.stdout.on('data', data => { running.output += decoder.write(data); const lines = running.output.split(/\r?\n/); running.output = lines.pop(); lines.forEach(consumeLine); });
    child.stderr.on('data', () => {});
    return await new Promise((resolve, reject) => {
      child.once('error', error => { active = undefined; reject(new Error(`Não foi possível iniciar o processamento: ${error.message}`)); });
      child.once('close', async code => {
        running.output += decoder.end(); if (running.output) consumeLine(running.output);
        const job = active; active = undefined;
        if (job?.cancelled) { resolve({ status: 'cancelled' }); return; }
        if (code === 0 && job?.background && job.lyricsStatus === 'blocked') {
          reject(new Error(job.lyricsDiagnostic));
          return;
        }
        if (code !== 0 || !job?.project) { reject(new Error(job?.failure || 'A separação não foi concluída. Confira a música e tente novamente.')); return; }
        try {
          const manifest = JSON.parse(await fsp.readFile(path.join(job.project, 'manifest.json'), 'utf8'));
          if (manifest.status !== 'completed') throw new Error('O processamento terminou sem gerar um projeto válido.');
          let entries;
          if (mode === 'instruments') entries = Object.entries(manifest.instrumentStems || {}).map(([key, file]) => ({ key, label: ({ vocals: 'Voz', drums: 'Bateria', bass: 'Baixo', other: 'Outros instrumentos' })[key] || key, file }));
          else { const wanted = ['Instrumental', 'Voz principal (candidata)', 'Coral (candidato)']; entries = wanted.filter(label => manifest.stems?.[label]).map(label => ({ key: label, label, file: manifest.stems[label] })); }
          if (!entries.length) throw new Error('O projeto não contém as faixas esperadas.');
          let lyrics;
          if (job.background && job.lyricsStatus === 'word' && job.lyricsDirectory) {
            const lyricsRoot = library.folder ? path.join(library.folder, 'DoReMiFode Studio', 'letras') : path.join(dataRoot, 'lyrics');
            const directory = await fsp.realpath(job.lyricsDirectory); const base = await fsp.realpath(lyricsRoot);
            if (path.dirname(directory) !== base || !/^[a-f0-9]{64}$/.test(path.basename(directory))) throw new Error('A letra preparada não está em uma pasta válida.');
            const lyricFile = path.join(directory, 'palavras.json'); const stat = await fsp.lstat(lyricFile);
            if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 1_000_000) throw new Error('A letra preparada está indisponível.');
            lyrics = JSON.parse(await fsp.readFile(lyricFile, 'utf8'));
            if (lyrics.format !== 'word' || !Array.isArray(lyrics.lines)) throw new Error('A letra preparada é inválida.');
            lyrics = await preferredLyrics(directory, lyrics);
            if (!lyrics) {
              job.lyricsStatus = 'plain';
              job.lyricsDiagnostic = 'alignment-failed';
            }
          }
          if (job.background && lyrics && mode === 'karaoke' && entries.length === 3) prepared.set(youtubeId ? `youtube:${youtubeId}` : `local:${options.source}`, { directory: job.project, entries, lyrics });
          if (!job.background) rendererServer.setStudioDirectory(job.project, entries.map(item => item.file));
          resolve({ status: 'completed', reused: job.reused, lyricsStatus: job.lyricsStatus, lyricsDiagnostic: job.lyricsDiagnostic, playable: !!lyrics, manifest, tracks: entries.map(item => ({ key: item.key, label: item.label, url: `http://127.0.0.1:17843/__studio/${Buffer.from(item.file).toString('base64url')}` })) });
        } catch (error) { reject(error); }
      });
    });
  });
  function cancelActive(_event, jobId = '') {
    if (!active) return false;
    const job = active;
    if (job.jobId !== jobId) return false;
    job.cancelled = true;
    if (process.platform === 'win32' && job.child.pid) {
      const killer = spawn('taskkill', ['/PID', String(job.child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      killer.once('error', () => job.child.kill());
      killer.once('close', code => { if (code !== 0) job.child.kill(); });
    } else job.child.kill();
    return true;
  }
  ipcMain.handle('studio:cancel', cancelActive);
  const close = () => { if (active) cancelActive(null, active.jobId); };
  close.readLibrary = readLibrary;
  close.setLibrary = setLibrary;
  return close;
}

module.exports = { registerStudioProcess };
