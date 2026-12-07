import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePlayerStore } from '../src/stores/playerStore';
import { usePreparationStore } from '../src/stores/preparationStore';
import { useQueueStore } from '../src/stores/queueStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { trackFromYoutubeLink } from '../src/services/youtube/catalog';

afterEach(() => { usePlayerStore.getState().stop(); useQueueStore.getState().reset(); usePreparationStore.setState({ entries: {} }); vi.unstubAllGlobals(); });
describe('reprodução apenas após preparo', () => {
  it('mantém o pedido na fila enquanto a música não está pronta', () => {
    vi.stubGlobal('window', { desktop: {} });
    const track = trackFromYoutubeLink('M7lc1UVf-VE'); usePlayerStore.getState().stop(); useQueueStore.getState().addToQueue(track);
    usePlayerStore.getState().skip();
    expect(useQueueStore.getState().queue).toHaveLength(1); expect(usePlayerStore.getState().currentTrack).toBeNull();
    usePreparationStore.getState().set(`youtube:${track.youtubeVideoId}`, { status: 'audio-ready', message: 'Pronta', playable: true });
    usePlayerStore.getState().skip();
    expect(useQueueStore.getState().queue).toHaveLength(0); expect(usePlayerStore.getState().currentTrack?.id).toBe(track.id);
  });
  it('recusa reprodução direta enquanto falta preparação', () => {
    vi.stubGlobal('window', { desktop: {} }); usePlayerStore.getState().stop();
    usePlayerStore.getState().play(trackFromYoutubeLink('M7lc1UVf-VE'));
    expect(usePlayerStore.getState().currentTrack).toBeNull();
  });
  it('não consome a próxima música pendente quando a atual termina', () => {
    vi.stubGlobal('window', { desktop: {} });
    const original = { autoNext: useSettingsStore.getState().settings.autoNext, scoreEnabled: useSettingsStore.getState().settings.scoreEnabled };
    try {
      useSettingsStore.getState().update('autoNext', true); useSettingsStore.getState().update('scoreEnabled', false);
      usePlayerStore.setState({ sessionTracks: [], sessionIndex: -1, currentTrack: null, status: 'idle' });
      const first = trackFromYoutubeLink('M7lc1UVf-VE'); const second = trackFromYoutubeLink('dQw4w9WgXcQ');
      usePreparationStore.getState().set(`youtube:${first.youtubeVideoId}`, { status: 'audio-ready', message: 'Pronta', playable: true });
      usePlayerStore.getState().play(first); useQueueStore.getState().addToQueue(second);
      usePlayerStore.getState().finish();
      expect(usePlayerStore.getState().status).toBe('idle'); expect(useQueueStore.getState().queue[0].track.id).toBe(second.id);
    } finally { useSettingsStore.getState().update('autoNext', original.autoNext); useSettingsStore.getState().update('scoreEnabled', original.scoreEnabled); }
  });
});
