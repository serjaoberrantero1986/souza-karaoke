import type { Preparation } from '../stores/preparationStore';
import type { Track } from '../types/track';

export function displayTrack(track: Track) {
  const artist = track.artist.replace(/\s*[-–—]\s*Topic(?:\s+Release)?\s*$/i, '').trim();
  const prefix = `${artist} - `;
  const title = artist && track.title.toLocaleLowerCase().startsWith(prefix.toLocaleLowerCase()) ? track.title.slice(prefix.length) : track.title;
  return `${artist} — ${title}`;
}

export function preparationLabel(state?: Preparation): string {
  if (!state || state.status === 'waiting') return 'Aguardando';
  if (state.status === 'failed') return 'Não foi possível preparar a música';
  if (state.status === 'audio-ready') return state.playable ? 'Música pronta para cantar' : 'Não foi possível concluir a preparação';
  if (/Buscando letra|Sincronizando palavras|Sincronizando sílabas/i.test(state.message)) return 'Etapa 3/3';
  if (/Separando|Salvando projeto/i.test(state.message)) return 'Etapa 2/3';
  return 'Etapa 1/3';
}

export function retryUsesLightColor(color: string): boolean {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!match) return false;
  const [, r, g, b] = match.map(part => parseInt(part, 16));
  return r >= 140 && r > g * 1.5 && r > b * 1.5;
}
