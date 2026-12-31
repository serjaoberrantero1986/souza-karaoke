import { platform } from '../platform/electronBridge';
import { useEffect, useRef, useState } from 'react';
import { SoundTouchNode } from '@soundtouchjs/audio-worklet';
import processorUrl from '@soundtouchjs/audio-worklet/processor?url';
import { usePlayerStore } from '../stores/playerStore';
import { usePreparedPlaybackStore } from '../stores/preparedPlaybackStore';
import type { LyricsLine } from '../pages/studio/studioProject';
import { LyricsView } from './LyricsView';
import { Button } from './ui';

type Engine = { context: AudioContext; buffers: AudioBuffer[]; gains: GainNode[]; mix: GainNode; master: GainNode; touch: SoundTouchNode; nodes: AudioBufferSourceNode[]; started: number; offset: number; duration: number; playing: boolean };
export function PreparedPlayer({ sourceKey, onFallback }: { sourceKey: string; onFallback: () => void }) {
  const [lines, setLines] = useState<LyricsLine[]>([]); const [error, setError] = useState('');
  const [voice, setVoice] = useState(0); const [choir, setChoir] = useState(0); const engine = useRef<Engine | undefined>(undefined);
  const currentTime = usePlayerStore(state => state.currentTime);
  useEffect(() => {
    usePreparedPlaybackStore.getState().set(sourceKey, []);
    let disposed = false; let timer: ReturnType<typeof setInterval> | undefined; let unsubscribe: (() => void) | undefined; let context: AudioContext | undefined;
    const stop = (e: Engine) => { e.nodes.forEach(node => { try { node.stop(); } catch { /* already stopped */ } node.disconnect(); }); e.nodes = []; e.playing = false; };
    const position = (e: Engine) => Math.min(e.duration, e.offset + (e.playing ? Math.max(0, e.context.currentTime - e.started) : 0));
    const play = (e: Engine) => { if (e.playing) return; if (e.offset >= e.duration) e.offset = 0; const when = e.context.currentTime + .05; e.nodes = e.buffers.map((buffer, i) => { const node = e.context.createBufferSource(); node.buffer = buffer; node.connect(e.gains[i]); node.start(when, e.offset); return node; }); e.started = when; e.playing = true; void e.context.resume().catch(() => { usePlayerStore.getState().pause(); setError('Não foi possível iniciar o áudio. Verifique a saída de som.'); }); };
    const setup = async () => {
      if (!platform.desktop) throw new Error('A reprodução preparada precisa do aplicativo para computador.');
      const project = await platform.desktop.studioActivatePrepared(sourceKey);
      if (disposed) return;
      if (project.tracks.length !== 3 || project.lyrics.format !== 'word' || !Array.isArray(project.lyrics.lines)) throw new Error('O projeto preparado está incompleto.');
      context = new AudioContext({ latencyHint: 'interactive' }); const ctx = context;
      await SoundTouchNode.register(ctx, processorUrl);
      const buffers = await Promise.all(project.tracks.map(async track => { const response = await fetch(track.url); if (!response.ok) throw new Error(`Não foi possível abrir ${track.label}.`); return ctx.decodeAudioData(await response.arrayBuffer()); }));
      if (disposed) { await ctx.close(); return; }
      const durations = buffers.map(buffer => buffer.duration); const duration = Math.min(...durations);
      if (!Number.isFinite(duration) || duration <= 0 || Math.max(...durations) - duration > .05) throw new Error('As faixas preparadas têm durações incompatíveis.');
      const validLines = project.lyrics.lines.filter(line => Number.isFinite(line.start_ms) && Number.isFinite(line.end_ms) && typeof line.text === 'string' && Array.isArray(line.words) && line.words.every(word => typeof word.text === 'string' && Number.isFinite(word.start_ms) && Number.isFinite(word.end_ms)));
      if (!validLines.length) throw new Error('A letra preparada está indisponível.');
      const mix = ctx.createGain(); const touch = new SoundTouchNode({ context: ctx }); const master = ctx.createGain(); mix.connect(touch); touch.connect(master); master.connect(ctx.destination);
      const gains = buffers.map((_, i) => { const gain = ctx.createGain(); gain.gain.value = i === 0 ? 1 : 0; gain.connect(mix); return gain; });
      const e: Engine = { context: ctx, buffers, gains, mix, master, touch, nodes: [], started: 0, offset: usePlayerStore.getState().currentTime, duration, playing: false }; engine.current = e;
      const state = usePlayerStore.getState(); master.gain.value = state.volume / 100; touch.pitchSemitones.value = state.pitch; setLines(validLines); usePreparedPlaybackStore.getState().set(sourceKey, validLines); state.syncMedia(e.offset, duration);
      if (state.status === 'playing') play(e);
      unsubscribe = usePlayerStore.subscribe((current, previous) => {
        master.gain.setTargetAtTime(current.volume / 100, ctx.currentTime, .015); touch.pitchSemitones.value = current.pitch;
        if (current.seekRevision !== previous.seekRevision) { stop(e); e.offset = Math.max(0, Math.min(duration, current.currentTime)); if (current.status === 'playing') play(e); }
        else if (current.status !== previous.status) { if (current.status === 'playing') play(e); else if (e.playing) { e.offset = position(e); stop(e); } }
      });
      timer = setInterval(() => { if (!e.playing) return; const now = position(e); usePlayerStore.getState().syncMedia(now, duration); if (now >= duration) { stop(e); usePlayerStore.getState().finish(); } }, 100);
    };
    void setup().catch(reason => { if (!disposed) { usePlayerStore.getState().pause(); setError(reason instanceof Error ? reason.message : 'Não foi possível abrir a música preparada.'); } if (context && !engine.current) void context.close(); });
    return () => { disposed = true; unsubscribe?.(); if (timer) clearInterval(timer); const e = engine.current; engine.current = undefined; if (e) { stop(e); e.touch.disconnect(); void e.context.close(); } usePreparedPlaybackStore.getState().clear(sourceKey); };
  }, [sourceKey]);
  useEffect(() => { const e = engine.current; if (e) { e.gains[1].gain.setTargetAtTime(voice / 100, e.context.currentTime, .015); e.gains[2].gain.setTargetAtTime(choir / 100, e.context.currentTime, .015); } }, [voice, choir, lines]);
  if (error) return <div className="stage-state" role="alert"><p>{error}</p><Button onClick={onFallback}>Tocar mídia original</Button></div>;
  if (!lines.length) return <div className="stage-state" role="status">Carregando música preparada…</div>;
  return <div className="prepared-stage"><LyricsView lines={lines} time={currentTime}/><div className="prepared-mix"><label>Voz principal <input type="range" min={0} max={100} value={voice} onChange={event => setVoice(Number(event.target.value))}/><output>{voice}%</output></label><label>Coral <input type="range" min={0} max={100} value={choir} onChange={event => setChoir(Number(event.target.value))}/><output>{choir}%</output></label></div></div>;
}
