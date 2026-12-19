import { Fragment, type ReactNode } from 'react';
import type { LyricsLine } from '../pages/studio/studioProject';
import { lyricActiveLines, lyricWordProgress } from '../lib/lyricsTiming';

function highlighted(line: LyricsLine, time: number): ReactNode[] {
  const tokens = line.syllables?.length ? line.syllables : line.words;
  const nodes: ReactNode[] = []; let offset = 0;
  for (const [index, token] of tokens.entries()) {
    const at = line.text.toLocaleLowerCase().indexOf(token.text.toLocaleLowerCase(), offset);
    if (at < 0) continue;
    nodes.push(<Fragment key={`text-${index}`}>{line.text.slice(offset, at)}</Fragment>);
    const ratio = lyricWordProgress(token, time);
    nodes.push(<span key={`token-${index}`} style={{ backgroundImage: `linear-gradient(90deg, var(--accent, #ff8800) ${ratio * 100}%, white ${ratio * 100}%)`, backgroundClip: 'text', color: 'transparent' }}>{line.text.slice(at, at + token.text.length)}</span>);
    offset = at + token.text.length;
  }
  nodes.push(<Fragment key="remaining">{line.text.slice(offset)}</Fragment>);
  return nodes;
}

export function LyricsView({ lines, time }: { lines: LyricsLine[]; time: number }) {
  const current = lyricActiveLines(lines, time);
  const next = lines.filter(line => line.start_ms > time * 1000).sort((a, b) => a.start_ms - b.start_ms)[0];
  const intro = lines.length > 0 && time * 1000 < lines[0].start_ms;
  return <div className="prepared-lyrics" aria-label="Letra sincronizada">
    <div className="prepared-lyrics-current">{current.length ? current.map(line =>
      <div key={lines.indexOf(line)}>{highlighted(line, time)}</div>
    ) : intro ? 'Prepare-se para cantar' : '\u00a0'}</div>
    {next && <div className="prepared-lyrics-next">{next.text}</div>}
  </div>;
}
