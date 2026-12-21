import {SoundTouchNode} from '@soundtouchjs/audio-worklet';
import url from '@soundtouchjs/audio-worklet/processor?url';
import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {LyricsView} from '/src/components/LyricsView.tsx';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function check(value,message){if(!value)throw Error(message)}
const cases=[
  // Tempo desde o primeiro comando, origem simulada, ação e valor.
  [[[0,'pc','pause'],[25,'mobile','resume'],[60,'pc','pause'],[100,'mobile','resume']],0,true,0,false],
  [[[0,'mobile','next'],[40,'pc','previous'],[100,'mobile','restart']],0,true,0,true],
  [[[0,'pc','next'],[40,'mobile','pitch',3],[100,'pc','pitch',-3]],1,true,-3,true],
  [[[0,'mobile','restart'],[80,'pc','resume'],[80,'mobile','pause']],0,false,0,true],
  [[[0,'pc','next'],[100,'mobile','previous'],[170,'pc','next'],[210,'mobile','pause']],1,false,0,true],
  [[[0,'mobile','pause'],[120,'pc','restart'],[180,'mobile','pitch',3]],0,true,3,true]
];

window.trial=async projects=>{
  const ctx=new AudioContext({latencyHint:'interactive'});
  const root=createRoot(document.querySelector('#app'));
  const results=[];
  try{
    await SoundTouchNode.register(ctx,url);
    const touch=new SoundTouchNode({context:ctx});
    const master=ctx.createGain(), meter=ctx.createAnalyser();
    meter.fftSize=2048;
    touch.connect(master).connect(meter).connect(ctx.destination);
    await ctx.resume();
    const data=new Float32Array(meter.fftSize);
    function peak(){
      meter.getFloatTimeDomainData(data);
      return data.reduce((max,x)=>Math.max(max,Math.abs(x)),0);
    }
    const clips=[];
    for(const project of projects){
      const lines=project.lyrics.lines;
      const first=lines.find(l=>l.start_ms>2000 && l.end_ms-l.start_ms>1200);
      check(first,'Sem trecho');
      const buffers=[];
      for(const track of project.tracks){
        const response=await fetch(track.url);
        check(response.ok,'Falha de leitura');
        const raw=await ctx.decodeAudioData(await response.arrayBuffer());
        const clip=ctx.createBuffer(raw.numberOfChannels,ctx.sampleRate*4,ctx.sampleRate);
        const from=Math.round(first.start_ms*ctx.sampleRate/1000);
        for(let k=0;k<raw.numberOfChannels;k++)raw.copyFromChannel(clip.getChannelData(k),k,from);
        buffers.push(clip);
      }
      clips.push({buffers,first,lines});
    }
    let active=null;
    function start(index,offset,pitch){
      check(!active,'Fontes sobrepostas');
      touch.pitchSemitones.value=pitch;
      const when=ctx.currentTime+.05;
      const sources=clips[index].buffers.map((buffer,k)=>{
        const s=ctx.createBufferSource(),g=ctx.createGain();
        s.buffer=buffer;g.gain.value=[.6,.3,.1][k];
        s.connect(g).connect(touch);s.start(when,offset);
        return {s,g};
      });
      active={index,offset,when,sources};
    }
    const position=()=>active.offset+Math.max(0,ctx.currentTime-active.when);
    async function drain(){
      master.gain.value=0;
      for(const {g} of active.sources)g.gain.value=0;
      const until=ctx.currentTime+.25;
      await wait(250);
      while(ctx.currentTime<until)await wait(3);
      for(const {s,g} of active.sources){s.stop();s.disconnect();g.disconnect()}
      active=null;
      master.gain.value=1;
    }
    for(let repeat=0;repeat<3;repeat++)for(const [events,target,playing,pitch,reset] of cases){
      start(0,0,0);
      await wait(450);
      check(peak()>.0001,'Sem sinal inicial');
      const paused=position(),begin=performance.now();
      let index=0,offset=paused,resume=true,key=0,last=0,received=0;
      function command([,origin,action,value]){
        check(origin==='pc'||origin==='mobile','Origem inválida');
        received++;
        last=performance.now()-begin;
        if(action==='pitch')key=value;
        else if(action==='pause'||action==='resume')resume=action==='resume';
        else{
          if(action==='next')index=Math.min(1,index+1);
          if(action==='previous')index=Math.max(0,index-1);
          offset=0;resume=true;
        }
      }
      command(events[0]);
      const done=drain();
      for(const event of events.slice(1))setTimeout(()=>command(event),event[0]);
      await done;
      check(received===events.length,'Comando fora da janela');
      check(index===target&&key===pitch&&resume===playing&&offset===(reset?0:paused),'Destino incorreto');
      if(resume)start(index,offset,key);
      const dispatch=performance.now()-begin;
      let audible=null,early=0,prev=offset,frames=0;
      while(performance.now()-begin-dispatch<510){
        await wait(8);
        const level=peak();
        if(!active||ctx.currentTime<active.when)early=Math.max(early,level);
        if(level>.0001&&audible===null)audible=performance.now()-begin;
        if(active){
          const time=position();
          check(time>=prev,'Retrocesso');prev=time;
          const clip=clips[active.index];
          flushSync(()=>root.render(React.createElement(LyricsView,{lines:clip.lines,time:clip.first.start_ms/1000+time})));
          check(document.querySelector('.prepared-lyrics-current').textContent.includes(clip.first.text),'Linha divergente');
          frames++;
        }
      }
      check(early<=.0001&&playing===(audible!==null),'Sinal inesperado');
      if(active){
        check(touch.pitchSemitones.value===pitch,'Tom incorreto');
        await drain();
      }
      results.push({received,frames,early,last,dispatch,audible});
    }
    touch.disconnect();touch.port.close();master.disconnect();meter.disconnect();
  }finally{root.unmount();await ctx.close()}
  check(ctx.state==='closed','Contexto aberto');
  return results;
};
