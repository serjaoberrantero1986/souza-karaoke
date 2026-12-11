const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const normalize = value => value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

async function preferredLyrics(directory, fallback) {
  try {
    const file = path.join(directory, 'silabas.json');
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 1000000) return fallback;
    const candidate = JSON.parse(await fs.readFile(file, 'utf8'));
    const sourceFile = path.join(directory, 'linhas.json');
    const sourceStat = await fs.lstat(sourceFile);
    if (!sourceStat.isFile() || sourceStat.isSymbolicLink() || sourceStat.size > 1000000) return fallback;
    const source = await fs.readFile(sourceFile);
    const sourceHash = crypto.createHash('sha256').update(source).digest('hex');
    if (candidate.format !== 'word' || candidate.precision !== 'syllable-candidate' || candidate.vocalSha256 !== fallback.vocalSha256 || candidate.sourceLinesSha256 !== sourceHash || !Array.isArray(candidate.lines) || !candidate.lines.length) return fallback;
    const original = JSON.parse(source.toString('utf8'));
    if (!Array.isArray(original.lines) || original.lines.length !== candidate.lines.length) return fallback;
    const valid = candidate.lines.every((line, index) => typeof line.text === 'string' && line.text === original.lines[index]?.text && Number.isFinite(line.start_ms) && Number.isFinite(line.end_ms) && line.start_ms >= 0 && line.end_ms > line.start_ms && Array.isArray(line.words) && Array.isArray(line.syllables) && line.syllables.length && line.syllables.every(token => typeof token.text === 'string' && Number.isFinite(token.start_ms) && Number.isFinite(token.end_ms) && token.start_ms >= line.start_ms && token.end_ms <= line.end_ms && token.end_ms > token.start_ms) && normalize(line.text) === line.syllables.map(token => normalize(token.text)).join(''));
    return valid ? candidate : fallback;
  } catch { return fallback; }
}

module.exports = { preferredLyrics };
