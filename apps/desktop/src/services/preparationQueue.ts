import { useQueueStore } from '../stores/queueStore';
import { preparationKey, usePreparationStore, type Preparation } from '../stores/preparationStore';
import type { Track } from '../types/track';

type Desktop = NonNullable<Window['desktop']>;
export class PreparationQueue {
  private active: { key: string; jobId: string; cancelling: boolean } | undefined;
  private unsubscribe: (() => void) | undefined;
  private unlisten: (() => void) | undefined;
  constructor(private readonly desktop: Desktop) {}
  start() {
    if (this.unsubscribe) return;
    this.unsubscribe = useQueueStore.subscribe(() => this.check());
    this.unlisten = this.desktop.studioListen(update => {
      if (!update.background || !this.active || update.jobId !== this.active.jobId) return;
      const percent = /^Baixando áudio: (\d+)%/.exec(update.message);
      this.update(this.active.key, { status: 'processing', message: update.message, ...(percent ? { progress: Math.min(100, Number(percent[1])) } : {}) });
    });
    this.check();
  }
  stop() { this.unsubscribe?.(); this.unlisten?.(); this.unsubscribe = undefined; this.unlisten = undefined; }
  retry(key: string) { this.update(key, { status: 'waiting', message: 'Aguardando preparação' }); this.check(); }
  private update(key: string, status: Preparation) { usePreparationStore.getState().set(key, status); }
  private check() {
    const tracks = useQueueStore.getState().queue.map(item => item.track);
    for (const track of tracks) {
      const key = preparationKey(track);
      if (key && !usePreparationStore.getState().entries[key]) this.update(key, { status: 'waiting', message: 'Aguardando preparação' });
    }
    if (this.active) {
      if (!tracks.some(track => preparationKey(track) === this.active?.key)) this.cancelUnused();
      return;
    }
    const next = tracks.find(track => { const key = preparationKey(track); return key && usePreparationStore.getState().entries[key]?.status === 'waiting'; });
    if (next) void this.run(next);
  }
  private async run(track: Track) {
    const key = preparationKey(track);
    if (!key || this.active) return;
    const jobId = crypto.randomUUID(); this.active = { key, jobId, cancelling: false };
    this.update(key, { status: 'processing', message: 'Preparando áudio…' });
    try {
      const result = await this.desktop.studioStart({ source: track.filePath || '', youtubeId: track.youtubeVideoId, mode: 'karaoke', background: true, jobId, title: track.title, artist: track.artist });
      const lyricsMessage = result.status === 'completed' && result.lyricsStatus === 'word' ? 'letra por palavra gerada · revisão pendente' : result.status === 'completed' && result.lyricsStatus === 'line' ? 'letra por linha encontrada · alinhamento pendente' : result.status === 'completed' && result.lyricsStatus === 'error' ? 'falha ao buscar letra' : 'letra ainda pendente';
      this.update(key, result.status === 'cancelled' ? { status: 'waiting', message: 'Aguardando preparação' } : { status: 'audio-ready', message: `Áudio preparado · ${lyricsMessage}`, canRetry: result.lyricsStatus !== 'word', playable: result.playable === true });
    } catch (error) { this.update(key, { status: 'failed', message: error instanceof Error ? error.message : 'Falha ao preparar áudio.' }); }
    finally { this.active = undefined; if (this.unsubscribe) this.check(); }
  }
  private cancelUnused() {
    const job = this.active;
    if (!job || job.cancelling) return;
    job.cancelling = true;
    void this.desktop.studioCancel(job.jobId).then(cancelled => {
      if (cancelled || this.active !== job) return;
      job.cancelling = false;
      setTimeout(() => { if (this.active === job && this.unsubscribe) this.check(); }, 300);
    }).catch(() => { if (this.active === job) job.cancelling = false; });
  }
}

let coordinator: PreparationQueue | undefined;
export function startPreparationQueue() {
  if (!window.desktop) return () => {};
  coordinator ??= new PreparationQueue(window.desktop);
  coordinator.start();
  return () => coordinator?.stop();
}
export function retryPreparation(key: string) { coordinator?.retry(key); }
