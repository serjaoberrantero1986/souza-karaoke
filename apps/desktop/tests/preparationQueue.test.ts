import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreparationQueue } from '../src/services/preparationQueue';
import { usePreparationStore } from '../src/stores/preparationStore';
import { useQueueStore } from '../src/stores/queueStore';
import { trackFromYoutubeLink } from '../src/services/youtube/catalog';

afterEach(() => { useQueueStore.getState().reset(); usePreparationStore.setState({ entries: {} }); });
describe('fila de preparação', () => {
  it('libera a próxima música quando a primeira não tem letra', async () => {
    const start = vi.fn().mockRejectedValueOnce(new Error('Error invoking remote method: lyrics-not-found'))
      .mockResolvedValueOnce({ status: 'completed', lyricsStatus: 'word', playable: true });
    const coordinator = new PreparationQueue({ studioListen: () => () => {}, studioStart: start } as unknown as NonNullable<Window['desktop']>);
    coordinator.start();
    try {
      const first = { ...trackFromYoutubeLink('M7lc1UVf-VE'), duration: 201 };
      const next = trackFromYoutubeLink('dQw4w9WgXcQ');
      useQueueStore.getState().addToQueue(first);
      useQueueStore.getState().addToQueue(next);
      await vi.waitFor(() => expect(usePreparationStore.getState().entries[`youtube:${next.youtubeVideoId}`]?.playable).toBe(true));
      expect(start).toHaveBeenCalledTimes(2);
      expect(start.mock.calls[0][0].trackSeconds).toBe(201);
      expect(usePreparationStore.getState().entries[`youtube:${first.youtubeVideoId}`]).toMatchObject({
        status: 'failed', message: expect.stringContaining('Não foi encontrada'),
      });
    } finally { coordinator.stop(); }
  });
  it('prepara uma música por vez e compartilha pedidos repetidos', async () => {
    const finish: Array<(value: { status: 'completed' }) => void> = [];
    const desktop = { studioListen: () => () => {}, studioStart: vi.fn(() => new Promise(resolve => { finish.push(resolve); })) } as unknown as NonNullable<Window['desktop']>;
    const coordinator = new PreparationQueue(desktop); coordinator.start();
    try {
      const first = trackFromYoutubeLink('M7lc1UVf-VE'); const second = trackFromYoutubeLink('dQw4w9WgXcQ');
      useQueueStore.getState().addToQueue(first); useQueueStore.getState().addToQueue(first); useQueueStore.getState().addToQueue(second);
      expect(desktop.studioStart).toHaveBeenCalledTimes(1);
      expect(usePreparationStore.getState().entries[`youtube:${second.youtubeVideoId}`].status).toBe('waiting');
      finish[0]({ status: 'completed' }); await vi.waitFor(() => expect(desktop.studioStart).toHaveBeenCalledTimes(2));
      expect(usePreparationStore.getState().entries[`youtube:${first.youtubeVideoId}`].status).toBe('audio-ready');
      finish[1]({ status: 'completed' }); await vi.waitFor(() => expect(usePreparationStore.getState().entries[`youtube:${second.youtubeVideoId}`].status).toBe('audio-ready'));
    } finally { coordinator.stop(); }
  });
  it('registra erro e só tenta novamente quando solicitado', async () => {
    const start = vi.fn().mockRejectedValueOnce(new Error('Falha de conexão')).mockResolvedValueOnce({ status: 'completed' });
    const desktop = { studioListen: () => () => {}, studioStart: start } as unknown as NonNullable<Window['desktop']>;
    const coordinator = new PreparationQueue(desktop); coordinator.start();
    try {
      const track = trackFromYoutubeLink('M7lc1UVf-VE'); const key = `youtube:${track.youtubeVideoId}`;
      useQueueStore.getState().addToQueue(track);
      await vi.waitFor(() => expect(usePreparationStore.getState().entries[key]?.status).toBe('failed'));
      expect(start).toHaveBeenCalledTimes(1); coordinator.retry(key);
      await vi.waitFor(() => expect(usePreparationStore.getState().entries[key]?.status).toBe('audio-ready'));
      expect(start).toHaveBeenCalledTimes(2);
    } finally { coordinator.stop(); }
  });
  it('cancela somente quando o último pedido da música é removido', async () => {
    let finish: ((value: { status: 'cancelled' }) => void) | undefined;
    const cancel = vi.fn().mockImplementation(async () => { finish?.({ status: 'cancelled' }); return true; });
    const desktop = { studioListen: () => () => {}, studioCancel: cancel, studioStart: vi.fn(() => new Promise(resolve => { finish = resolve; })) } as unknown as NonNullable<Window['desktop']>;
    const coordinator = new PreparationQueue(desktop); coordinator.start();
    try {
      const track = trackFromYoutubeLink('M7lc1UVf-VE');
      useQueueStore.getState().addToQueue(track); useQueueStore.getState().addToQueue(track);
      const [first, second] = useQueueStore.getState().queue;
      useQueueStore.getState().removeFromQueue(first.id); expect(cancel).not.toHaveBeenCalled();
      useQueueStore.getState().removeFromQueue(second.id);
      await vi.waitFor(() => expect(cancel).toHaveBeenCalledTimes(1));
      expect(typeof cancel.mock.calls[0][0]).toBe('string');
    } finally { coordinator.stop(); }
  });
  it('diferencia letra alinhada por palavra de uma letra por linha', async () => {
    const start = vi.fn().mockResolvedValue({ status: 'completed', lyricsStatus: 'word' });
    const desktop = { studioListen: () => () => {}, studioStart: start } as unknown as NonNullable<Window['desktop']>;
    const coordinator = new PreparationQueue(desktop); coordinator.start();
    try {
      const track = trackFromYoutubeLink('M7lc1UVf-VE'); const key = `youtube:${track.youtubeVideoId}`;
      useQueueStore.getState().addToQueue(track);
      await vi.waitFor(() => expect(usePreparationStore.getState().entries[key]?.message).toContain('por palavra'));
      expect(usePreparationStore.getState().entries[key].canRetry).toBe(false);
    } finally { coordinator.stop(); }
  });
  it('permite tentar novamente quando só há sincronização por linha', async () => {
    const start = vi.fn().mockResolvedValue({ status: 'completed', lyricsStatus: 'line' });
    const desktop = { studioListen: () => () => {}, studioStart: start } as unknown as NonNullable<Window['desktop']>;
    const coordinator = new PreparationQueue(desktop); coordinator.start();
    try {
      const track = trackFromYoutubeLink('M7lc1UVf-VE'); const key = `youtube:${track.youtubeVideoId}`;
      useQueueStore.getState().addToQueue(track);
      await vi.waitFor(() => expect(usePreparationStore.getState().entries[key]?.message).toContain('por linha'));
      expect(usePreparationStore.getState().entries[key].canRetry).toBe(true);
    } finally { coordinator.stop(); }
  });
  it('reutiliza o estado pronto ao pedir novamente na mesma sessão', async () => {
    const start = vi.fn().mockResolvedValue({ status: 'completed', lyricsStatus: 'word', playable: true });
    const desktop = { studioListen: () => () => {}, studioStart: start } as unknown as NonNullable<Window['desktop']>;
    const coordinator = new PreparationQueue(desktop); coordinator.start();
    try {
      const track = trackFromYoutubeLink('M7lc1UVf-VE'); const key = `youtube:${track.youtubeVideoId}`;
      useQueueStore.getState().addToQueue(track);
      await vi.waitFor(() => expect(usePreparationStore.getState().entries[key]?.playable).toBe(true));
      const [first] = useQueueStore.getState().queue; useQueueStore.getState().removeFromQueue(first.id);
      useQueueStore.getState().addToQueue(track);
      expect(start).toHaveBeenCalledTimes(1);
      expect(usePreparationStore.getState().entries[key].playable).toBe(true);
    } finally { coordinator.stop(); }
  });
});
