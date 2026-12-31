export type DisplayTrack = { artist: string; title: string };

export function displayTrack(track: DisplayTrack) {
  const artist = track.artist.replace(/\s*[-–—]\s*Topic(?:\s+Release)?\s*$/i, '').trim();
  const prefix = `${artist} - `;
  const title = artist && track.title.toLocaleLowerCase().startsWith(prefix.toLocaleLowerCase()) ? track.title.slice(prefix.length) : track.title;
  return `${artist} — ${title}`;
}
