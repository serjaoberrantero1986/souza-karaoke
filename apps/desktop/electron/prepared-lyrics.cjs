const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const normalize = value => value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function wordLine(line, reference) {
  const tokens = reference?.words;
  if (!Array.isArray(tokens) || !tokens.length) return;
  let end = 0, offset = 0;
  const text = line.text.toLowerCase();
  for (const token of tokens) {
    if (typeof token?.text !== 'string' || !token.text.trim() ||
        !Number.isSafeInteger(token.start_ms) || !Number.isSafeInteger(token.end_ms) ||
        token.start_ms < end || token.end_ms <= token.start_ms) return;
    const at = text.indexOf(token.text.toLowerCase(), offset);
    if (at < 0) return;
    offset = at + token.text.length;
    end = token.end_ms;
  }
  if (normalize(tokens.map(t => t.text).join('')) !== normalize(line.text)) return;
  return { text: line.text, words: tokens, start_ms: tokens[0].start_ms, end_ms: end };
}

function hybridLines(lines, references) {
  if (lines.length !== references?.length) return lines;
  const result = lines.slice();
  // Uma inversão compromete o bloco de frases sobrepostas, inclusive as de apoio.
  for (let i = 0; i < lines.length;) {
    let j = i + 1, end = lines[i].end_ms, inverted = false;
    while (j < lines.length && lines[j].start_ms < end + (j > i+1 ? 500 : 0)) {
      if (lines[j].start_ms < lines[j - 1].start_ms) inverted = true;
      end = Math.max(end, lines[j++].end_ms);
    }
    if (inverted) {
      const block = lines.slice(i, j).map((line, k) => wordLine(line, references[i + k]));
      if (block.every((line, k) => line && line.start_ms >= (k ? block[k-1].end_ms : result[i-1]?.end_ms ?? 0))
          && block.at(-1).end_ms <= (lines[j]?.start_ms ?? end + 3000)
          && Math.abs(block[0].start_ms - lines[i].start_ms) <= 1500) {
        result.splice(i, block.length, ...block);
      }
    }
    i = j;
  }
  // Só encurtar a cauda quando o outro alinhamento confirma a transição.
  return result.map((line, i) => {
    const next = result[i+1], last = line.syllables?.at(-1);
    if (!next || !last || line.end_ms <= next.start_ms || line.end_ms-next.start_ms > 300 ||
        last.start_ms >= next.start_ms || last.end_ms !== line.end_ms ||
        !Number.isFinite(references[i]?.end_ms) || references[i].end_ms > next.start_ms ||
        !(Math.abs(references[i+1]?.start_ms-next.start_ms) <= 150)) return line;
    return { ...line, end_ms: next.start_ms, syllables: [...line.syllables.slice(0,-1), { ...last, end_ms: next.start_ms }] };
  });
}

async function preferredLyrics(directory, words) {
  const selected = await readLyrics(directory, words);
  if (!selected || selected === words) return selected;
  return { ...selected, lines: hybridLines(selected.lines, words.lines) };
}

async function readLyrics(directory, words) {
  const fallback = words.requiresSyllables ? undefined : words;
  try {
    const file = path.join(directory, 'silabas.json');
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 1000000) return fallback;
    const raw = await fs.readFile(file);
    const candidate = JSON.parse(raw.toString('utf8'));
    const sourceFile = path.join(directory, 'linhas.json');
    const sourceStat = await fs.lstat(sourceFile);
    if (!sourceStat.isFile() || sourceStat.isSymbolicLink() || sourceStat.size > 1000000) return fallback;
    const source = await fs.readFile(sourceFile);
    const sourceHash = crypto.createHash('sha256').update(source).digest('hex');
    if (candidate.format !== 'word' || candidate.precision !== 'syllable-candidate' || candidate.vocalSha256 !== words.vocalSha256 || candidate.sourceLinesSha256 !== sourceHash || !Array.isArray(candidate.lines) || !candidate.lines.length) return fallback;
    const original = JSON.parse(source.toString('utf8'));
    if (!Array.isArray(original.lines) || original.lines.length !== candidate.lines.length) return fallback;
    const valid = candidate.lines.every((line, index) => typeof line.text === 'string' && line.text === original.lines[index]?.text && Number.isFinite(line.start_ms) && Number.isFinite(line.end_ms) && line.start_ms >= 0 && line.end_ms > line.start_ms && Array.isArray(line.words) && Array.isArray(line.syllables) && line.syllables.length && line.syllables.every(token => typeof token.text === 'string' && Number.isFinite(token.start_ms) && Number.isFinite(token.end_ms) && token.start_ms >= line.start_ms && token.end_ms <= line.end_ms && token.end_ms > token.start_ms) && normalize(line.text) === line.syllables.map(token => normalize(token.text)).join(''));
    if (!valid) return fallback;
    try {
      const revision = path.join(directory, 'revisao.json');
      const info = await fs.lstat(revision);
      if (!info.isFile() || info.size > 1000000) return candidate;
      const update = JSON.parse(await fs.readFile(revision, 'utf8'));
      if (update.originalSha256 !== crypto.createHash('sha256').update(raw).digest('hex')
        || update.vocalSha256 !== words.vocalSha256 || update.sourceLinesSha256 !== sourceHash
        || !Array.isArray(update.lines) || update.lines.length !== candidate.lines.length + 1) return candidate;
      for (let i = 0; i < candidate.lines.length; i++) {
        if (JSON.stringify(candidate.lines[i]) === JSON.stringify(update.lines[i])) continue;
        const pair = update.lines.slice(i, i + 2);
        const intro = i === 0 && JSON.stringify(pair[1]) === JSON.stringify(candidate.lines[0]);
        const known = candidate.lines.some((l, j) =>
          l.text === pair[0].text && candidate.lines[j + 1]?.text === pair[1].text);
        const referenced = original.references?.some(([a,b]) => a === pair[0].text && b === pair[1].text);
        if ((!intro && pair[0].text !== candidate.lines[i].text) || !(known || referenced)) return candidate;
        let end = candidate.lines[i - 1]?.end_ms ?? 0;
        for (const line of pair) {
          if (!Array.isArray(line.words) || line.words.length || !line.syllables.length ||
            line.start_ms !== line.syllables[0].start_ms || line.end_ms !== line.syllables.at(-1).end_ms ||
            normalize(line.text) !== line.syllables.map(t => normalize(t.text)).join('')) return candidate;
          for (const t of line.syllables) {
            if (!Number.isSafeInteger(t.start_ms) || !Number.isSafeInteger(t.end_ms) ||
              t.start_ms < end || t.end_ms <= t.start_ms) return candidate;
            end = t.end_ms;
          }
        }
        if (end > (candidate.lines[i + 1]?.start_ms ?? candidate.lines[i].end_ms + 15000)) return candidate;
        return { ...candidate, lines: [...candidate.lines.slice(0, i), ...pair, ...candidate.lines.slice(i + 1)] };
      }
    } catch { /* A revisão é opcional. */ }
    return candidate;
  } catch { return fallback; }
}

module.exports = { preferredLyrics, hybridLines };
