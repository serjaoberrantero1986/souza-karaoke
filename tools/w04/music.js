import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {LyricsView} from '/src/components/LyricsView.tsx';
import {SoundTouchNode} from '@soundtouchjs/audio-worklet';
import url from '@soundtouchjs/audio-worklet/processor?url';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const root=createRoot(document.querySelector('#app'));
const refs={buffers:[],sources:[],contexts:[],nodes:[]};
window.alive=()=>Object.fromEntries(Object.entries(refs).map(([k,v])=>[k,[v.filter(r=>r.deref()).length,v.length]]));
let ctx,node,master,meter;
async function setup(){
  ctx=new AudioContext({latencyHint:'interactive'});
  await SoundTouchNode.register(ctx,url);
  node=new SoundTouchNode({context:ctx});
  master=ctx.createGain();
  meter=ctx.createAnalyser();
  meter.fftSize=4096;
  node.connect(master).connect(meter).connect(ctx.destination);
  refs.contexts.push(new WeakRef(ctx));
  refs.nodes.push(new WeakRef(node));
  await ctx.resume();
}
function peak(){
  const data=new Float32Array(meter.fftSize);
  meter.getFloatTimeDomainData(data);
  return data.reduce((n,v)=>Math.max(n,Math.abs(v)),0);
}
function percentage(css){
  return Number(css?.match(/([\d.]+(?:e[+-]?\d+)?)%/i)?.[1]);
}
window.trial=async({project,i,scan})=>{
  const lines=project.lyrics.lines;
  const candidates=lines.filter(l=>l.start_ms>2000 && l.syllables?.length);
  if(!candidates.length)throw Error('Sem sílabas');
  const offset=candidates[Math.floor(i/2)%candidates.length].start_ms/1000;
  if(scan){
    const issues=[];
    for(let ms=0;ms<2200;ms++){
      const time=offset+ms/1000;
      flushSync(()=>root.render(React.createElement(LyricsView,{lines,time})));
      const rows=[...document.querySelectorAll('.prepared-lyrics-current > div')];
      for(const [idx,line] of lines.entries()){
        if(time*1000<line.start_ms||time*1000>=line.end_ms)continue;
        const row=rows.find(el=>el.textContent===line.text);
        const spans=row?.querySelectorAll('span');
        for(const [k,t] of (line.syllables??[]).entries()){
          if(t.start_ms>time*1000||time*1000>=t.end_ms)continue;
          const css=spans?.[k]?.style.backgroundImage;
          const actual=percentage(css);
          const expected=100*(time*1000-t.start_ms)/(t.end_ms-t.start_ms);
          if(!Number.isFinite(actual)||Math.abs(actual-expected)>.1)issues.push({time,idx,k,css,expected,count:spans?.length,total:line.syllables.length,rows:rows.length});
        }
      }
    }
    return [issues.length,issues[0],issues.at(-1)];
  }
  if(!ctx)await setup();
  const buffers=await Promise.all(project.tracks.map(async t=>{
    const response=await fetch(t.url);
    if(!response.ok)throw Error('Falha de leitura');
    const b=await ctx.decodeAudioData(await response.arrayBuffer());
    refs.buffers.push(new WeakRef(b));
    return b;
  }));
  const gains=buffers.map(()=>ctx.createGain());
  gains.forEach(g=>g.connect(node));
  let sources=[],when,base,checks=0,mismatch=0,signal=0,residual=0,muted=0;
  function start(time){
    base=time;
    when=ctx.currentTime+.05;
    sources=buffers.map((b,k)=>{
      const s=ctx.createBufferSource();
      s.buffer=b;s.connect(gains[k]);s.start(when,time);
      refs.sources.push(new WeakRef(s));
      return s;
    });
  }
  const position=()=>base+Math.max(0,ctx.currentTime-when);
  async function drain(){
    master.gain.value=0;
    gains.forEach(g=>g.gain.value=0);
    await wait(250);
    muted=Math.max(muted,peak());
    for(const s of sources){s.stop();s.disconnect()}
    sources=[];
    node.pitchSemitones.value=0;
    master.gain.value=1;
    const silence=ctx.createConstantSource();
    silence.offset.value=0;silence.connect(node);silence.start();
    for(let n=0;n<10;n++){await wait(20);residual=Math.max(residual,peak())}
    silence.stop();silence.disconnect();
  }
  function mix(pitch,voice,choir){
    node.pitchSemitones.value=pitch;
    [1,voice,choir].forEach((v,k)=>gains[k].gain.value=v);
  }
  async function play(steps){
    let last=base;
    for(let j=0;j<steps;j++){
      if(j===3)mix(3,.5,0);
      if(j===4)mix(-3,0,1);
      if(j===5)mix(0,1,.5);
      await wait(100);
      const time=position();
      if(time<last)throw Error('Retrocesso');
      last=time;
      signal=Math.max(signal,peak());
      flushSync(()=>root.render(React.createElement(LyricsView,{lines,time})));
      const rows=[...document.querySelectorAll('.prepared-lyrics-current > div')];
      for(const line of lines.filter(l=>l.start_ms<=time*1000 && time*1000<l.end_ms)){
        const row=rows.find(el=>el.textContent===line.text);
        const spans=row?.querySelectorAll('span');
        for(const [k,t] of (line.syllables??[]).entries()){
          if(t.start_ms>time*1000||time*1000>=t.end_ms)continue;
          checks++;
          const actual=percentage(spans?.[k]?.style.backgroundImage);
          const expected=100*(time*1000-t.start_ms)/(t.end_ms-t.start_ms);
          if(!Number.isFinite(actual)||Math.abs(actual-expected)>.1)mismatch++;
        }
      }
    }
  }
  mix(0,0,0);start(offset);await play(12);
  const paused=position();
  await drain();
  mix(0,.5,.5);start(paused);await play(9);
  await drain();
  mix(0,1,0);start(0);await play(6);
  await drain();
  gains.forEach(g=>g.disconnect());
  flushSync(()=>root.render(null));
  return {checks,mismatch,signal,residual,muted};
};
window.finish=async()=>{
  root.unmount();node.disconnect();node.port.onmessage=null;node.port.close();
  master.disconnect();meter.disconnect();
  await ctx.close();
  const state=ctx.state;
  ctx=node=master=meter=null;
  return state;
};
