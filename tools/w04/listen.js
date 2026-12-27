import React,{useEffect,useState} from 'react';
import {SoundTouchNode} from '@soundtouchjs/audio-worklet';
import url from '@soundtouchjs/audio-worklet/processor?url';
import {LyricsView} from '/src/components/LyricsView.tsx';
import {usePlayerStore as store} from '/src/stores/playerStore.ts';

export function Listening({projects,track,record}){
  const [ready,setReady]=useState(false);
  const time=store(s=>s.currentTime);
  const index=store(s=>s.currentTrack?.id==='B'?1:0);
  const playing=store(s=>s.status==='playing');
  useEffect(()=>{
    const ctx=new AudioContext({latencyHint:'interactive'});
    let off,tick;
    async function load(){
      await SoundTouchNode.register(ctx,url);
      const node=new SoundTouchNode({context:ctx}),master=ctx.createGain(),meter=ctx.createAnalyser();
      master.gain.value=0;meter.fftSize=512;
      node.connect(master).connect(meter).connect(ctx.destination);
      const samples=new Float32Array(meter.fftSize);
      const clips=[];
      for(const project of projects){
        const group=[];
        for(const t of project.tracks){
          const r=await fetch(t.url);
          if(!r.ok)throw Error('Falha de leitura');
          const decoded=await ctx.decodeAudioData(await r.arrayBuffer());
          const clip=ctx.createBuffer(decoded.numberOfChannels,60*ctx.sampleRate,ctx.sampleRate);
          for(let c=0;c<clip.numberOfChannels;c++)decoded.copyFromChannel(clip.getChannelData(c),c,32*ctx.sampleRate);
          group.push(clip);
        }
        clips.push(group);
      }
      await ctx.resume();
      let active,until=0,probe;
      const state=store.getState;
      function request(s,prev){
        if(s.status===prev.status&&s.currentTrack===prev.currentTrack&&s.seekRevision===prev.seekRevision)return;
        const playing=s.status==='playing';
        probe={playing,start:performance.now()};
        if(active&&!until){
          master.gain.value=0;
          for(const {g} of active.sources)g.gain.value=0;
          until=ctx.currentTime+.25;
        }
      }
      off=store.subscribe(request);
      tick=setInterval(()=>{
        const s=state(),now=ctx.currentTime;
        if(probe){
          meter.getFloatTimeDomainData(samples);
          const sound=samples.some(x=>Math.abs(x)>.0001);
          const detected=probe.playing?Boolean(sound&&active&&!until&&now>=active.when):!sound;
          if(detected||performance.now()-probe.start>2000){
            console.log('W04 ms '+(probe.playing?'retomar ':'pausar ')+(detected?Math.round(performance.now()-probe.start):'inconclusivo'));
            probe=null;
          }
        }
        if(until){
          if(now<until)return;
          for(const {source,g} of active.sources){source.stop();source.disconnect();g.disconnect()}
          active=null;until=0;
        }
        if(s.status!=='playing')return;
        if(!active){
          const offset=Math.max(0,s.currentTime-32),when=now+.05;
          const sources=clips[s.currentTrack.id==='B'?1:0].map((b,k)=>{
            const source=ctx.createBufferSource(),g=ctx.createGain();
            source.buffer=b;g.gain.value=[.65,.55,.3][k];
            source.connect(g).connect(node);source.start(when,offset);
            return {source,g};
          });
          master.gain.value=.2;
          active={sources,when,offset};
        }
        const pos=32+active.offset+Math.max(0,now-active.when);
        if(pos>=91.8){s.pause();s.seek(32);return}
        if(pos-s.currentTime>=.05)s.syncMedia(pos,279);
      },10);
      setReady(true);
    }
    load().catch(e=>console.error(e.message));
    return ()=>{off?.();clearInterval(tick);void ctx.close()};
  },[projects]);
  if(!ready)return null;
  function swap(){
    const p=store.getState();
    console.log('W04 ms troca '+(index?'A':'B'));
    p.play(index?track:{...track,id:'B',title:record?'Trecho B':'Evidências',artist:record?'W04':'Chitãozinho & Xororó'});
    p.seek(32);
  }
  return React.createElement('div',{className:'prepared-mix'},
    React.createElement(LyricsView,{lines:projects[index].lyrics.lines,time}),
    React.createElement('button',{onClick:()=>playing?store.getState().pause():store.getState().resume(),style:{padding:12,fontSize:18,marginRight:12}},playing?'Pausar':'Continuar'),
    React.createElement('button',{onClick:swap,style:{padding:12,fontSize:18}},record?(index?'Tocar trecho A':'Tocar trecho B'):(index?'Tocar My Sacrifice':'Tocar Evidências')));
}
