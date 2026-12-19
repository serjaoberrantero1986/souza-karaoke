const fs = require('node:fs/promises');
const path = require('node:path');
const { preferredLyrics } = require('./prepared-lyrics.cjs');

// Read existing portable projects without changing the library or its files.
async function listPreparedLibrary(folder) {
  const base = path.join(folder, 'DoReMiFode Studio');
  const projects = path.join(base, 'projetos');
  const lyricsRoot = path.join(base, 'letras');
  let projectDirs, lyricDirs;
  try { [projectDirs, lyricDirs] = await Promise.all([fs.readdir(projects, { withFileTypes: true }), fs.readdir(lyricsRoot, { withFileTypes: true })]); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const lyrics = new Map();
  for (const dir of lyricDirs) {
    if (!dir.isDirectory() || !/^[a-f0-9]{64}$/.test(dir.name)) continue;
    try {
      const root = path.join(lyricsRoot, dir.name);
      const [metaStat, wordsStat] = await Promise.all([fs.lstat(path.join(root, 'metadata.json')), fs.lstat(path.join(root, 'palavras.json'))]);
      if (!metaStat.isFile() || !wordsStat.isFile() || metaStat.size > 1000000 || wordsStat.size > 1000000) continue;
      const [meta, words] = await Promise.all(['metadata.json', 'palavras.json'].map(async name => JSON.parse(await fs.readFile(path.join(root, name), 'utf8'))));
      if (words.requiresSyllables && !(await preferredLyrics(root, words))) continue;
      if (/^[a-f0-9]{64}$/i.test(meta.sourceSha256) && typeof meta.title === 'string' && typeof meta.artist === 'string' && words.format === 'word' && Array.isArray(words.lines) && words.lines.length) lyrics.set(meta.sourceSha256, meta);
    } catch { /* An incomplete or inaccessible entry is not ready. */ }
  }
  const found = [];
  for (const dir of projectDirs) {
    if (!dir.isDirectory() || !/^[a-f0-9]{32}$/.test(dir.name)) continue;
    try {
      const root = path.join(projects, dir.name);
      const manifestStat = await fs.lstat(path.join(root, 'manifest.json'));
      if (!manifestStat.isFile() || manifestStat.size > 1000000) continue;
      const data = JSON.parse(await fs.readFile(path.join(root, 'manifest.json'), 'utf8'));
      const meta = lyrics.get(data.sourceSha256);
      if (!meta || data.schemaVersion !== 1 || data.status !== 'completed' || data.selection?.startSeconds !== 0 || data.selection?.durationSeconds !== null || data.models?.vocals !== 'UVR-MDX-NET-Inst_HQ_3.onnx' || data.models?.choir !== 'UVR_MDXNET_KARA_2.onnx') continue;
      const files = ['Instrumental', 'Voz principal (candidata)', 'Coral (candidato)'].map(key => data.stems?.[key]);
      if (files.some(file => typeof file !== 'string' || !file || file.includes('\\') || file.includes(':') || file.split('/').some(part => !part || part === '.' || part === '..'))) continue;
      let safe = true;
      for (const file of files) {
        let current = root;
        for (const part of file.split('/')) { current = path.join(current, part); const stat = await fs.lstat(current); if (stat.isSymbolicLink()) { safe = false; break; } }
        const stat = await fs.stat(current); if (!stat.isFile() || stat.size === 0) safe = false;
      }
      if (!safe) continue;
      const youtubeId = typeof data.portableYoutubeId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(data.portableYoutubeId) ? data.portableYoutubeId : '';
      let source = '';
      if (!youtubeId && typeof data.source === 'string' && /\.(mp3|wav|flac)$/i.test(data.source)) { try { if ((await fs.stat(data.source)).isFile()) source = data.source; } catch { /* Source no longer available. */ } }
      if (!youtubeId && !source) {
        const original = data.stems?.Original;
        if (typeof original === 'string' && /\.(mp3|wav|flac)$/i.test(original) && !original.includes('\\') && !original.includes(':') && !original.split('/').some(part => !part || part === '.' || part === '..') && /^[a-f0-9]{64}$/.test(data.portableSha256?.[original] || '')) {
          let current = root; let originalSafe = true;
          for (const part of original.split('/')) { current = path.join(current, part); const stat = await fs.lstat(current); if (stat.isSymbolicLink()) { originalSafe = false; break; } }
          const stat = await fs.stat(current);
          if (originalSafe && stat.isFile() && stat.size > 0) source = current;
        }
      }
      if (!youtubeId && !source) continue;
      found.push({ youtubeId, source, title: meta.title, artist: meta.artist, duration: Number(data.durationSeconds) || 0 });
    } catch { /* Ignore invalid or unavailable projects. */ }
  }
  return found;
}

module.exports = { listPreparedLibrary };
