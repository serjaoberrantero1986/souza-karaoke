import { create } from 'zustand';
import type { PlayerState, PlayerStatus, ReactionKind } from '../types/player';
import type { QueueItem } from '../types/queue';
import type { Track } from '../types/track';
import { useQueueStore } from './queueStore';
import { useSettingsStore } from './settingsStore';
import { useLibraryStore } from './libraryStore';
import { canPlayTrack } from './preparationStore';
import { useUiStore } from './uiStore';
type PlayerStore = PlayerState & {
  audioFallback: boolean; sessionBestScore: number; sessionTracks: QueueItem[]; sessionIndex: number; previous: () => void; scoreNotice: string;
  seekRevision: number; playbackRevision: number; syncMedia: (time: number, duration: number) => void;
  play: (track: Track, requestedBy?: string, interval?: boolean, requestedByDeviceId?: string, sessionIndex?: number) => void; pause: () => void; resume: () => void; skip: () => void; restart: () => void;
  stop: () => void; tick: () => void; startNow: () => void; finish: () => void; advance: () => void;
  react: (deviceId: string, reaction: ReactionKind) => void; setScore: (score: number) => void; setPhoto: (dataUrl: string) => void;
  sampleVocal: (level: number, pitchHz?: number) => void;
  increasePitch: () => void; decreasePitch: () => void; resetPitch: () => void; setVolume: (volume: number) => void; seek: (time: number) => void; setStatus: (status: PlayerStatus) => void;
};
export const usePlayerStore = create<PlayerStore>((set, get) => ({
  audioFallback: false, sessionBestScore: -1, sessionTracks: [], sessionIndex: -1, scoreNotice: '', seekRevision: 0, playbackRevision: 0,
  syncMedia: (currentTime, duration) => set({ currentTime, duration }),
  status: 'idle', currentTrack: null, requestedBy: 'Operador', requestedByDeviceId: undefined, currentTime: 0, duration: 0, pitch: 0, volume: 80, microphoneLevel: 0, countdown: 7, score: 0, scoreTarget: 0, reactions: {}, photoDataUrl: undefined, vocal: { samples: 0, voiced: 0, pitchSamples: 0, pitchSum: 0, pitchSquareSum: 0, minHz: 0, maxHz: 0 },
  play: (track, requestedBy = 'Operador', interval = false, requestedByDeviceId, sessionIndex) => {
    if (!canPlayTrack(track)) { useUiStore.getState().notify('Aguarde a preparação da música antes de reproduzir.'); return; }
    if (sessionIndex === undefined) { const entries = [...get().sessionTracks]; const index = get().sessionIndex + 1; entries.splice(index, 0, { id: crypto.randomUUID(), track, requestedBy, requestedByDeviceId }); set({ sessionTracks: entries, sessionIndex: index }); } else set({ sessionIndex });
 const settings = useSettingsStore.getState().settings; set({ audioFallback: false, scoreNotice: '', playbackRevision: get().playbackRevision + 1, microphoneLevel: 0, currentTrack: track, requestedBy, requestedByDeviceId, duration: track.duration, currentTime: 0, status: interval && settings.intervalSeconds > 0 ? 'intermission' : 'playing', countdown: settings.intervalSeconds, pitch: settings.rememberPitch ? get().pitch : 0, score: 0, scoreTarget: 0, reactions: {}, photoDataUrl: undefined, vocal: { samples: 0, voiced: 0, pitchSamples: 0, pitchSum: 0, pitchSquareSum: 0, minHz: 0, maxHz: 0 } }); },
  pause: () => { if (get().status === 'playing') set({ status: 'paused', microphoneLevel: 0 }); },
  resume: () => { if (get().status === 'paused') set({ status: 'playing' }); },
  previous: () => { const state = get(); const index = state.currentTrack ? state.sessionIndex - 1 : state.sessionIndex; const previous = state.sessionTracks[index]; if (previous) get().play(previous.track, previous.requestedBy, false, previous.requestedByDeviceId, index); },
  skip: () => { const state = get(); const index = state.sessionIndex + 1; const forward = state.sessionTracks[index]; if (forward) { get().play(forward.track, forward.requestedBy, true, forward.requestedByDeviceId, index); return; } const pending = useQueueStore.getState().queue[0]; if (pending && !canPlayTrack(pending.track)) { useUiStore.getState().notify('A próxima música ainda está sendo preparada.'); return; } const next = useQueueStore.getState().takeNext(); if (next) get().play(next.track, next.requestedBy, true, next.requestedByDeviceId); else get().stop(); },
  restart: () => { if (get().currentTrack && ['playing', 'paused'].includes(get().status)) set({ currentTime: 0, status: 'playing', seekRevision: get().seekRevision + 1 }); },
  stop: () => set({ status: 'idle', currentTrack: null, requestedByDeviceId: undefined, currentTime: 0, duration: 0, microphoneLevel: 0, reactions: {}, photoDataUrl: undefined }),
  startNow: () => { if (get().currentTrack) set({ status: 'playing', countdown: 0 }); },
  finish: () => { const s = get(); if (!s.currentTrack || !['playing', 'paused'].includes(s.status)) return; useLibraryStore.getState().record(s.currentTrack, s.requestedBy); const config = useSettingsStore.getState().settings; if (!config.scoreEnabled) { get().advance(); return; } const votes = Object.values(s.reactions); const randomBase = config.difficulty === 'easy' ? 78 : config.difficulty === 'hard' ? 55 : 68; const activity = s.vocal.samples ? s.vocal.voiced / s.vocal.samples : 0; const mean = s.vocal.pitchSamples ? s.vocal.pitchSum / s.vocal.pitchSamples : 0; const variance = s.vocal.pitchSamples ? Math.max(0, s.vocal.pitchSquareSum / s.vocal.pitchSamples - mean * mean) : 0; const stability = mean ? Math.max(0, 1 - Math.sqrt(variance) / mean) : 0; const vocalScore = s.vocal.pitchSamples < 12 || s.vocal.voiced < 12 ? 0 : Math.round(35 + Math.min(1, activity * 1.8) * 40 + stability * 25); const scoreTarget = config.scoreMode === 'audience' ? (votes.length ? Math.round(votes.reduce((a, b) => a + b, 0) / votes.length) : 0) : config.scoreMode === 'random' ? Math.min(100, randomBase + Math.floor(Math.random() * 23)) : config.scoreMode === 'microphone' ? vocalScore : s.score; const scoreNotice = config.scoreMode === 'microphone' && !vocalScore ? 'Áudio insuficiente para estimar a participação vocal.' : config.scoreMode === 'audience' && !votes.length ? 'Nenhuma avaliação recebida.' : config.scoreMode === 'operator' ? 'Aguardando a nota do administrador.' : ''; set({ scoreNotice, status: 'scoring', countdown: config.scoreSeconds, microphoneLevel: 0, scoreTarget, score: config.scoreTrend ? 0 : scoreTarget }); },
  advance: () => { const settings = useSettingsStore.getState().settings; const finalScore = get().scoreTarget || get().score; if (get().status === 'scoring') { const state = get(); if (!state.scoreNotice && finalScore >= settings.photoMinimum && finalScore > state.sessionBestScore) { set({ sessionBestScore: finalScore }); useUiStore.getState().notifyEvent(`${state.requestedBy}: ${finalScore} pontos`, 'Nova melhor pontua??o desta sess?o.'); } set({ score: finalScore }); } if (get().status === 'scoring' && !get().scoreNotice && settings.photoEnabled && finalScore >= settings.photoMinimum) set({ status: 'photo', countdown: 60, score: finalScore }); else if (settings.autoNext) { const state = get(); const next = state.sessionTracks[state.sessionIndex + 1] || useQueueStore.getState().queue[0]; if (next && !canPlayTrack(next.track)) { get().stop(); useUiStore.getState().notify('A próxima música ainda está sendo preparada.'); } else get().skip(); } else get().stop(); },
  // A posição e o fim da música pertencem ao motor de reprodução.
  tick: () => {
    const s = get();
    if (s.status !== 'intermission' && s.status !== 'scoring' && s.status !== 'photo') return;
    if (s.status === 'scoring' && useSettingsStore.getState().settings.scoreMode === 'operator') return;
    if (s.countdown > 1) {
      set({
        countdown: s.countdown - 1,
        ...(s.status === 'scoring' && s.score < s.scoreTarget
          ? { score: Math.min(s.scoreTarget, s.score + Math.max(1, Math.ceil((s.scoreTarget - s.score) / s.countdown))) }
          : {}),
      });
    } else if (s.status === 'intermission') s.startNow();
    else s.advance();
  },
  react: (deviceId, reaction) => set(s => ({ reactions: { ...s.reactions, [deviceId]: reaction } })),
  setScore: score => { const value = Math.max(0, Math.min(100, Math.round(score))); set({ score: value, scoreTarget: value, scoreNotice: '' }); },
  setPhoto: photoDataUrl => set({ photoDataUrl, countdown: 20 }),
  sampleVocal: (level, pitchHz) => set(s => ({ microphoneLevel: level, vocal: { samples: s.vocal.samples + 1, voiced: s.vocal.voiced + (level >= 8 ? 1 : 0), pitchSamples: s.vocal.pitchSamples + (pitchHz ? 1 : 0), pitchSum: s.vocal.pitchSum + (pitchHz || 0), pitchSquareSum: s.vocal.pitchSquareSum + (pitchHz ? pitchHz * pitchHz : 0), minHz: pitchHz ? (s.vocal.minHz ? Math.min(s.vocal.minHz, pitchHz) : pitchHz) : s.vocal.minHz, maxHz: pitchHz ? Math.max(s.vocal.maxHz, pitchHz) : s.vocal.maxHz } })),
  increasePitch: () => set(s => ({ pitch: Math.min(12, s.pitch + 1) })), decreasePitch: () => set(s => ({ pitch: Math.max(-12, s.pitch - 1) })), resetPitch: () => set({ pitch: 0 }),
  setVolume: volume => set({ volume: Math.max(0, Math.min(100, volume)) }), seek: time => set(s => ({ currentTime: Math.max(0, Math.min(s.duration, time)), seekRevision: s.seekRevision + 1 })),
  setStatus: status => set({ status, countdown: status === 'scoring' ? useSettingsStore.getState().settings.scoreSeconds : useSettingsStore.getState().settings.intervalSeconds }),
}));
