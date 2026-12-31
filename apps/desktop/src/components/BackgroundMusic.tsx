import { platform } from '../platform/electronBridge';
import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../stores/playerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useUiStore } from '../stores/uiStore';

function shuffled(tracks: string[], previous: string) {
  const order = [...tracks];
  for (let end = order.length - 1; end > 0; end--) {
    const index = Math.floor(Math.random() * (end + 1));
    [order[end], order[index]] = [order[index], order[end]];
  }
  if (order.length > 1 && order[0] === previous) [order[0], order[1]] = [order[1], order[0]];
  return order;
}

export function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null);
  const previous = useRef('');
  const failures = useRef(new Set<string>());
  const reported = useRef(new Set<string>());
  const [revision, refresh] = useState(0);
  const [cycle, nextCycle] = useState(0);
  const [tracks, setTracks] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const { backgroundMusic, backgroundMusicSource, shuffleBackgroundMusic, backgroundVolume } = useSettingsStore(state => state.settings);
  const status = usePlayerStore(state => state.status);
  const track = tracks[index];
  const notifyEvent = useUiStore(state => state.notifyEvent);

  useEffect(() => {
    const onSelection = () => refresh(value => value + 1);
    window.addEventListener('background-music-source-changed', onSelection);
    return () => window.removeEventListener('background-music-source-changed', onSelection);
  }, []);
  useEffect(() => {
    reported.current.clear();
    previous.current = '';
  }, [backgroundMusic, backgroundMusicSource, revision]);

  useEffect(() => {
    let cancelled = false;
    setTracks([]);
    setIndex(0);
    failures.current.clear();
    if (backgroundMusic && platform.desktop) {
      void platform.desktop.loadBackgroundMusic(backgroundMusicSource).then(list => {
        if (!cancelled) setTracks(shuffleBackgroundMusic ? shuffled(list, previous.current) : list);
      }).catch(error => {
        const detail = error instanceof Error ? error.message.replace(/^Error invoking remote method '[^']+': Error: /, '') : 'Confira a fonte de áudio nas configurações.';
        if (!cancelled && !reported.current.has('source')) {
          reported.current.add('source');
          notifyEvent('Música ambiente indisponível.', detail);
        }
      });
    }
    return () => { cancelled = true; };
  }, [backgroundMusic, backgroundMusicSource, shuffleBackgroundMusic, cycle, revision, notifyEvent]);

  function advance() {
    if (index + 1 < tracks.length) setIndex(index + 1);
    else nextCycle(value => value + 1);
  }

  function failTrack() {
    if (failures.current.has(track)) return;
    failures.current.add(track);
    const allFailed = failures.current.size === tracks.length;
    const notice = allFailed ? 'all' : 'track';
    if (!reported.current.has(notice)) {
      reported.current.add(notice);
      notifyEvent(allFailed ? 'Nenhuma faixa da música ambiente pôde tocar.' : 'Uma faixa da música ambiente não pôde tocar.',
        allFailed ? 'Confira a pasta e os arquivos de áudio nas configurações.' : 'A reprodução vai tentar outra faixa disponível.');
    }
    if (allFailed) setTracks([]);
    else advance();
  }

  useEffect(() => {
    const element = audio.current;
    if (!element || !track) return;
    element.volume = backgroundVolume / 100;
    if (!backgroundMusic || (status !== 'idle' && status !== 'intermission')) {
      element.pause();
      return;
    }
    let cancelled = false;
    void element.play().catch(error => {
      if (cancelled || error.name === 'AbortError' || element.error) return;
      if (!reported.current.has('play')) {
        reported.current.add('play');
        notifyEvent('Não foi possível iniciar a música ambiente.', 'Confira a saída de áudio e tente ativar a música ambiente novamente.');
      }
    });
    return () => { cancelled = true; };
  }, [track, cycle, backgroundMusic, backgroundVolume, status, notifyEvent]);

  if (!backgroundMusic || !track) return null;
  return <audio key={`${cycle}:${track}`} ref={audio} src={track} loop={backgroundMusicSource === 'file'}
    onError={failTrack} onEnded={() => { previous.current = track; advance(); }}/>;
}
