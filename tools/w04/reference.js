import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {LyricsView} from '/src/components/LyricsView.tsx';

const root=createRoot(document.querySelector('#app'));
const marks=[
  [[6,45230]],
  [[0,17780],[3,49500,7],[8,100510,3],[12,133970],[16,208930,1],[17,217480],[18,226820],[19,235620],[19,239770,5]]
];
window.trial=async({project,index,candidates})=>{
  const label=document.createElement('h2');
  document.body.prepend(label);
  const host=navigator.userAgent.includes('Electron/')?'Electron':'Edge';
  const audible=window.W04_AUDIBLE===true;
  const response=await fetch(project.tracks[audible?1:0].url);
  if(!response.ok)throw Error('Áudio indisponível');
  const ctx=new AudioContext();
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  await ctx.resume();
  const results=[];
  for(const [lineIndex,vocalMs,wordIndex=0] of candidates||marks[index]){
    label.textContent=host+' · Trecho '+(results.length+1)+' de '+marks[index].length;
    const line=project.lyrics.lines[lineIndex];
    const start=Math.max(0,vocalMs/1000-.35);
    const source=ctx.createBufferSource();
    const gain=ctx.createGain();
    gain.gain.value=audible?.18:0;
    source.buffer=buffer;source.connect(gain).connect(ctx.destination);
    const when=ctx.currentTime+.15;
    source.start(when,start,1.2);
    let visible=null,wordVisible=null,samples=0;
    await new Promise(resolve=>{
      function frame(){
        const time=start+Math.max(0,ctx.currentTime-when);
        flushSync(()=>root.render(React.createElement(LyricsView,{lines:project.lyrics.lines,time})));
        const row=[...document.querySelectorAll('.prepared-lyrics-current > div')].find(row=>row.textContent===line.text);
        const shown=Boolean(row);
        samples++;
        if(shown&&visible===null)visible=time*1000;
        const style=row?.querySelectorAll('span')?.[wordIndex]?.style.backgroundImage||'';
        const percent=Number(style.match(/([\d.]+)%/)?.[1]||0);
        if(percent>0&&wordVisible===null)wordVisible=time*1000;
        if(ctx.currentTime<when+1.05)requestAnimationFrame(frame);else resolve();
      }
      requestAnimationFrame(frame);
    });
    source.stop();
    if(audible)await new Promise(resolve=>setTimeout(resolve,1400));
    results.push({lineIndex,wordIndex,vocalMs,lineMs:line.start_ms,wordMs:line.words[wordIndex]?.start_ms,visibleMs:visible,wordVisibleMs:wordVisible,deltaMs:visible===null?null:Math.round(visible-vocalMs),wordDeltaMs:wordVisible===null?null:Math.round(wordVisible-vocalMs),samples});
  }
  await ctx.close();
  return results;
};

window.review=async({project,index,candidates})=>{
  const response=await fetch(project.tracks[1].url);
  if(!response.ok)throw Error('Voz indisponível');
  const ctx=new AudioContext();
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  await ctx.resume();
  document.body.style='background:#151322;color:white;font:22px Arial;text-align:center;padding:30px';
  const box=document.createElement('div');
  document.body.prepend(box);
  const out=[];
  const selected=candidates||marks[index];
  for(const [lineIndex,vocalMs,wordIndex=0] of selected){
    const start=Math.max(0,vocalMs/1000-.55);
    const play=()=>{
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=buffer;gain.gain.value=.22;
      source.connect(gain).connect(ctx.destination);
      source.start(0,start,1.45);
    };
    const judgment=await new Promise(resolve=>{
      box.replaceChildren();
      const title=document.createElement('h2');
      title.textContent='Trecho '+(out.length+1)+' de '+selected.length;
      box.append(title);
      const note=document.createElement('p');
      note.textContent='A marca está aproximadamente no meio do trecho. Ouça se uma palavra começa nesse ponto.';
      box.append(note);
      for(const [label,value] of [['Ouvir novamente','again'],['Sim, começa','yes'],['Incerto','uncertain'],['Não começa','no']]){
        const button=document.createElement('button');
        button.textContent=label;
        button.style='font:22px Arial;padding:14px;margin:8px';
        button.onclick=()=>value==='again'?play():resolve(value);
        box.append(button);
      }
      play();
    });
    out.push({lineIndex,wordIndex,vocalMs,judgment});
    console.log('W04 resposta '+JSON.stringify(out.at(-1)));
  }
  box.textContent='Revisão concluída. Esta janela pode ser fechada.';
  await ctx.close();
  return out;
};

window.reviewStems=async({project})=>{
  const ctx=new AudioContext(),buffers=[];
  for(const track of project.tracks){
    const response=await fetch(track.url);
    if(!response.ok)throw Error('Faixa indisponível');
    buffers.push(await ctx.decodeAudioData(await response.arrayBuffer()));
  }
  await ctx.resume();
  document.body.style='background:#151322;color:white;font:22px Arial;text-align:center;padding:30px';
  const box=document.createElement('div');document.body.prepend(box);
  const answers=[];
  for(const [stem,time] of [[0,30],[1,30],[2,30],[0,90],[1,90],[2,90],[0,150],[1,150],[2,150]]){
    const play=()=>{
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=buffers[stem];gain.gain.value=.18;
      source.connect(gain).connect(ctx.destination);
      source.start(0,time,4);
    };
    const answer=await new Promise(resolve=>{
      box.replaceChildren();
      const title=document.createElement('h2');
      title.textContent=['Instrumental','Voz principal','Coral'][stem]+' · Trecho '+(answers.length+1)+' de 9';
      box.append(title);
      const note=document.createElement('p');
      note.textContent='Avalie se esta faixa parece adequada para uso no karaokê.';
      box.append(note);
      for(const [label,value] of [['Ouvir novamente','again'],['Adequada','good'],['Incerta','uncertain'],['Com problema','bad']]){
        const button=document.createElement('button');
        button.textContent=label;button.style='font:22px Arial;padding:14px;margin:8px';
        button.onclick=()=>value==='again'?play():resolve(value);
        box.append(button);
      }
      play();
    });
    answers.push({stem,time,answer});
  }
  box.textContent='Escuta concluída. A janela pode ser fechada.';
  await ctx.close();
  return answers;
};

window.full=async({project})=>{
  const response=await fetch(project.tracks[0].url);
  if(!response.ok)throw Error('Áudio indisponível');
  const ctx=new AudioContext(),buffer=await ctx.decodeAudioData(await response.arrayBuffer());
  await ctx.resume();
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;gain.gain.value=0;
  source.connect(gain).connect(ctx.destination);
  const root=createRoot(document.querySelector('#app'));
  const started=ctx.currentTime+.1,found=new Map(),lines=project.lyrics.lines;
  let frames=0,largestGap=0,previous=0;
  source.start(started);
  await new Promise(resolve=>{
    function frame(){
      const time=Math.max(0,ctx.currentTime-started),ms=time*1000;
      largestGap=Math.max(largestGap,ms-previous);previous=ms;frames++;
      flushSync(()=>root.render(React.createElement(LyricsView,{lines,time})));
      for(const row of document.querySelectorAll('.prepared-lyrics-current > div')){
        const line=lines.find(item=>item.text===row.textContent&&item.start_ms<=ms&&ms<item.end_ms);
        if(!line)continue;
        [...row.querySelectorAll('span')].forEach((span,index)=>{
          const word=line.words[index],key=lines.indexOf(line)+':'+index;
          if(!word||found.has(key))return;
          const percent=Number(span.style.backgroundImage.match(/([\d.]+)%/)?.[1]||0);
          if(percent>0)found.set(key,Math.round(ms-word.start_ms));
        });
      }
      if(time<buffer.duration+.1)requestAnimationFrame(frame);else resolve();
    }
    requestAnimationFrame(frame);
  });
  source.stop();await ctx.close();
  const values=[...found.values()].sort((a,b)=>a-b);
  const thirds=[0,1,2].map(part=>{
    const group=lines.flatMap((line,i)=>line.words.map((word,j)=>({word,key:i+':'+j})))
      .filter(({word})=>Math.min(2,Math.floor(word.start_ms/(buffer.duration*1000/3)))===part)
      .map(({key})=>found.get(key)).filter(Number.isFinite).sort((a,b)=>a-b);
    return {found:group.length,median:group[Math.floor(group.length/2)]??null,max:group.at(-1)??null};
  });
  return {duration:buffer.duration,frames,largestGap:Math.round(largestGap),words:lines.reduce((n,l)=>n+l.words.length,0),found:values.length,min:values[0],median:values[Math.floor(values.length/2)],max:values.at(-1),thirds,outliers:[...found].filter(([,delta])=>delta>80).map(([key,delta])=>({key,delta}))};
};
