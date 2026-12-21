import React from 'react';
import {createRoot} from 'react-dom/client';
import {PreparedPlayer} from '/src/components/PreparedPlayer.tsx';
import {LyricsView} from '/src/components/LyricsView.tsx';
import {usePlayerStore as store} from '/src/stores/playerStore.ts';

const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms));
const heap = ()=>Math.round(performance.memory.usedJSHeapSize/1048576);
const original = AudioBufferSourceNode.prototype.start;
const stats = values=>{
  const v=values.slice().sort((a,b)=>a-b);
  return [v.length,((v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2),Math.max(...v.map(Math.abs)),values.at(-1)-values[0]];
};
const watched={contexts:[],buffers:[],sources:[],lyrics:[]};
window.alive=()=>Object.fromEntries(Object.entries(watched).map(([k,v])=>[k,[v.filter(r=>r.deref()).length,v.length]]));
function SilentLyrics({lines}){
  const time=store(s=>s.currentTime);
  return React.createElement(LyricsView,{lines,time});
}
window.trial=async ({project,mode})=>{
  const silent=mode==='silent';
  const startHeap=heap();
  let peak=startHeap;
  const memory=setInterval(()=>{peak=Math.max(peak,heap())},100);
  const starts=[],diff=[],marks=[];
  let ctx,clock,previous=0,back=0;
  AudioBufferSourceNode.prototype.start=function(when,offset){
    ctx=this.context;
    if(mode==='watch'){
      if(!starts.length)watched.contexts.push(new WeakRef(ctx));
      if(starts.length<3)watched.buffers.push(new WeakRef(this.buffer));
      watched.sources.push(new WeakRef(this));
    }
    starts.push([when,offset]);
    clock=()=>offset+Math.max(0,ctx.currentTime-when);
    return original.call(this,when,offset);
  };
  window.desktop={studioActivatePrepared:async()=>project};
  const root=createRoot(document.querySelector('#app'));
  const p=store.getState();
  const lines=project.lyrics.lines;
  if(mode)watched.lyrics.push(new WeakRef(lines));
  const first=lines.findIndex(l=>l.start_ms>2000);
  const offset=lines[first].start_ms/1000-1;
  p.play({id:'A',source:'local',duration:280,title:'A',artist:'A',category:'Local'});
  p.seek(offset);
  const tick=setInterval(()=>p.tick(),1000);
  try{
    if(silent){
      root.render(React.createElement(SilentLyrics,{lines}));
      let time=offset;
      clock=()=>time;
      var timer=setInterval(()=>{
        const state=store.getState();
        if(state.status==='playing'){
          time=state.currentTime+.1;
          state.syncMedia(time,280);
        }
      },100);
    }else root.render(React.createElement(PreparedPlayer,{sourceKey:'A',onFallback:()=>{}}));
    for(let i=0;i<450&&!clock;i++)await wait(100);
    if(!clock)throw Error(document.querySelector('[role=alert]')?.textContent||'sem início');
    const seen=new Set();
    for(let n=0;n<120;n++){
      if(n===40){
        p.pause();
        const pos=store.getState().currentTime;
        await wait(1000);
        if(pos!==store.getState().currentTime)throw Error('pausa');
        p.resume();
      }
      if(n===80){p.seek(offset);previous=0;seen.clear()}
      await wait(100);
      const state=store.getState().currentTime;
      const engine=clock();
      if(state<previous)back++;
      previous=state;
      diff.push(Math.round(1000*(engine-state)));
      for(const el of document.querySelectorAll('.prepared-lyrics-current > div')){
        const line=lines.find(l=>l.text===el.textContent&&Math.abs(l.start_ms-engine*1000)<1000);
        if(line&&!seen.has(line)){
          marks.push(Math.round(engine*1000-line.start_ms));seen.add(line);
        }
      }
    }
    if(!marks.length||starts.length!==(silent?0:9)||starts.some(([t,o],i)=>t!==starts[i-i%3][0]||o!==starts[i-i%3][1]))throw Error('marcas ou fontes');
  } finally {
    clearInterval(tick);clearInterval(memory);clearInterval(timer);
    root.unmount();p.stop();AudioBufferSourceNode.prototype.start=original;delete window.desktop;
  }
  await wait(1000);
  return {clock:stats(diff),dom:stats(marks),marks,back,closed:ctx?.state??'silent',heap:[startHeap,peak,heap()]};
};
