import type { LyricsLine } from '../pages/studio/studioProject';
import { lyricLineIndex, lyricWordProgress } from '../lib/lyricsTiming';

export function LyricsView({ lines, time }: { lines: LyricsLine[]; time: number }) {
  const index = lyricLineIndex(lines, time);
  const current = index >= 0 ? lines[index] : undefined; const next = lines[index + 1];
  return <div className="prepared-lyrics" aria-label="Letra sincronizada"><div className="prepared-lyrics-current">{current?.words.map((word, i) => { const ratio = lyricWordProgress(word, time); return <span key={`${i}-${word.start_ms}`} style={{ backgroundImage: `linear-gradient(90deg, var(--accent, #ff8800) ${ratio * 100}%, white ${ratio * 100}%)`, backgroundClip: 'text', color: 'transparent' }}>{word.text}{' '}</span>; }) || 'Prepare-se para cantar'}</div>{next && <div className="prepared-lyrics-next">{next.text}</div>}</div>;
}
