const fs = require('node:fs/promises');
const path = require('node:path');

// Developer configuration stays outside the project and the renderer.
async function readDriveClientConfig({ root, configFile = process.env.KARAOKE_GOOGLE_OAUTH_FILE } = {}) {
  let file = configFile;
  if (!file && typeof root === 'string') {
    const directory = path.resolve(root, '..', 'secret');
    let entries;
    try { entries = await fs.readdir(directory, { withFileTypes: true }); }
    catch (error) { if (error.code === 'ENOENT') throw new Error('A conexão com o Google Drive ainda não foi configurada neste aplicativo.'); throw error; }
    const candidates = entries.filter(item => item.isFile() && item.name.toLowerCase().endsWith('.json'));
    if (candidates.length !== 1) throw new Error('A conexão com o Google Drive ainda não foi configurada neste aplicativo.');
    file = path.join(directory, candidates[0].name);
  }
  if (typeof file !== 'string' || !path.isAbsolute(file)) throw new Error('A conexão com o Google Drive ainda não foi configurada neste aplicativo.');
  try {
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 100000) throw new Error('invalid');
    const data = JSON.parse(await fs.readFile(file, 'utf8')).installed;
    if (!data || typeof data.client_id !== 'string' || !data.client_id.endsWith('.apps.googleusercontent.com') || (data.client_secret !== undefined && typeof data.client_secret !== 'string')) throw new Error('invalid');
    return { clientId: data.client_id, clientSecret: data.client_secret || '' };
  } catch { throw new Error('A conexão com o Google Drive ainda não foi configurada neste aplicativo.'); }
}

module.exports = { readDriveClientConfig };
