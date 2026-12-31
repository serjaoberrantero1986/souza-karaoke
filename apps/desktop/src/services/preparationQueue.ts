import { platform, type DesktopBridge } from '../platform/electronBridge';
import { useQueueStore } from '../stores/queueStore';
import { preparationKey, usePreparationStore, type Preparation } from '../stores/preparationStore';
import type { Track } from '../types/track';
import { useUiStore } from '../stores/uiStore';

export function preparationDetail(code?: string): string {
  switch (code) {
    case 'lyrics-not-found': return 'Não foi encontrada uma letra nesta busca. Experimente outra versão da música.';
    case 'lyrics-uncertain': return 'Não foi possível confirmar a letra sincronizada desta versão. Confira o artista e o título ou escolha outra gravação.';
    case 'lyrics-service': return 'Não foi possível consultar as letras agora. Verifique a conexão e tente novamente em instantes.';
    case 'alignment-unavailable': return 'A letra foi encontrada, mas o recurso necessário para sincronizá-la não está disponível neste computador.';
    case 'alignment-failed': return 'A letra foi encontrada, mas a sincronização não foi concluída. Tente novamente; o áudio preparado foi preservado.';
    case 'lyrics-error': return 'Ocorreu uma falha ao buscar ou preparar a letra. Confira a conexão e tente novamente.';
    case 'library-unavailable': return 'A pasta da biblioteca está indisponível. Reconecte-a ou selecione outra pasta e tente novamente.';
    case 'studio-unavailable': return 'O ambiente de conversão do AI Studio ainda não está instalado neste computador. Configure o Python 3.12 e as dependências conforme tools/studio/README.md e tente novamente.';
    default: return 'A preparação não foi concluída. Confira a conexão e a biblioteca e tente novamente.';
  }
}
export class PreparationQueue {
  private active: { key: string; jobId: string; cancelling: boolean } | undefined;
  private unsubscribe: (() => void) | undefined;
  private unlisten: (() => void) | undefined;
  constructor(private readonly desktop: DesktopBridge) {}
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
      const result = await this.desktop.studioStart({ source: track.filePath || '', youtubeId: track.youtubeVideoId, mode: 'karaoke', background: true, jobId, title: track.title, artist: track.artist, trackSeconds: track.duration });
      const lyricsMessage = result.status === 'completed' && result.lyricsStatus === 'word' ? 'letra por palavra gerada · revisão pendente' : result.status === 'completed' && result.lyricsStatus === 'line' ? 'letra por linha encontrada · alinhamento pendente' : result.status === 'completed' && result.lyricsStatus === 'error' ? 'falha ao buscar letra' : 'letra ainda pendente';
      this.update(key, result.status === 'cancelled' ? { status: 'waiting', message: 'Aguardando preparação' } : { status: 'audio-ready', message: `Áudio preparado · ${lyricsMessage}`, canRetry: result.lyricsStatus !== 'word', playable: result.playable === true });
      if (result.status === 'completed') {
        if (result.playable) useUiStore.getState().notifyEvent(`${track.title}: música pronta para cantar.`, 'As faixas e a letra foram preparadas para reprodução.');
        else useUiStore.getState().notifyEvent(`${track.title}: preparação incompleta.`, preparationDetail(result.lyricsDiagnostic || (result.lyricsStatus === 'line' ? 'alignment-failed' : result.lyricsStatus === 'error' ? 'lyrics-error' : undefined)));
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao preparar áudio.';
      const studioUnavailable = /mecanismo do Studio ainda não foi preparado/i.test(message);
      const lyricsCode = message.match(/\blyrics-(?:not-found|uncertain|service)\b/)?.[0];
      const diagnostic = lyricsCode || (studioUnavailable ? 'studio-unavailable'
        : /pasta da biblioteca não está disponível/i.test(message) ? 'library-unavailable' : undefined);
      const detail = preparationDetail(diagnostic);
      this.update(key, { status: 'failed', message: diagnostic ? detail : message });
      const summary = studioUnavailable ? 'ambiente de conversão do AI Studio não instalado.' : 'não foi possível preparar a música.';
      useUiStore.getState().notifyEvent(`${track.title}: ${summary}`, detail);
    }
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
  if (!platform.desktop) return () => {};
  coordinator ??= new PreparationQueue(platform.desktop);
  coordinator.start();
  return () => coordinator?.stop();
}
export function retryPreparation(key: string) { coordinator?.retry(key); }
