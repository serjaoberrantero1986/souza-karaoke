import React from 'react';
import {createRoot} from 'react-dom/client';
import {MemoryRouter} from 'react-router-dom';
import {PreparedPlayer} from '/src/components/PreparedPlayer.tsx';
import {Listening} from './listen.js';
import {RemoteBridge} from '/src/components/RemoteBridge.tsx';
import {usePlayerStore as store} from '/src/stores/playerStore.ts';
import {useSettingsStore} from '/src/stores/settingsStore.ts';
import {useQueueStore} from '/src/stores/queueStore.ts';

window.trial=({project,links,listen})=>{
  document.title='DoRéMiFode · W04';
  document.body.style='background:#10131b;color:white;text-align:center;font:20px Segoe UI';
  const title=document.createElement('h2');
  title.textContent='My Sacrifice · Carregando…';
  document.body.prepend(title);
  const pending=new Map();
  let listener;
  window.desktop={
    studioActivatePrepared:async()=>project,
    remoteConfigure:async()=>({links}),
    remoteListen:fn=>{listener=fn;return ()=>{listener=null}},
    remoteReply:({id,result,error})=>pending.get(id)?.(error,result)
  };
  window.dispatchPhone=request=>new Promise((resolve,reject)=>{
    const id=crypto.randomUUID();
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('Tempo esgotado'))},4000);
    pending.set(id,(error,result)=>{
      clearTimeout(timer);pending.delete(id);
      if(error)reject(Error(error));else resolve(result);
    });
    listener({...request,id});
  });
  useSettingsStore.setState(s=>({settings:{...s.settings,operatorEnabled:true,operatorPin:'',scoreEnabled:false,autoNext:false}}));
  const p=store.getState();
  const a={id:'A',source:'local',duration:279,title:'My Sacrifice',artist:'Creed',category:'Local'};
  if(!listen)useQueueStore.getState().addToQueue({...a,id:'B',title:'Evidências'},'Convidado');
  p.play(a);p.pause();p.setVolume(20);p.seek(32);
  window.position=()=>({time:store.getState().currentTime,status:store.getState().status,
    queue:useQueueStore.getState().queue.map(x=>x.id)});
  const h=React.createElement;
  createRoot(document.querySelector('#app')).render(h(MemoryRouter,null,h(RemoteBridge),
    listen?h(Listening,{projects:listen,track:a}):h(PreparedPlayer,{sourceKey:'A',onFallback:()=>{}})));
  const style=document.createElement('style');
  style.textContent='.prepared-lyrics-current{font-size:34px;font-weight:bold}.prepared-lyrics-next{opacity:.6;margin:14px}.prepared-mix{margin:20px}';
  document.head.append(style);
  const timer=setInterval(()=>{
    if(!document.querySelector('.prepared-mix')||!listener)return;
    if(!window.ready){
      for(const link of links){
        const qr=document.createElement('img');
        qr.src=link.operatorQr;qr.width=250;
        document.body.append(qr);
      }
      const note=document.createElement('p');
      note.textContent='Administrador · Leia o QR pelo celular e toque em Continuar. Feche esta janela para encerrar.';
      if(!links.length)note.textContent='Toque em Continuar. Feche esta janela para encerrar.';
      document.body.append(note);
      window.ready=true;
    }
    const {time,status}=window.position();
    title.textContent=store.getState().currentTrack.title+' · '+(status==='playing'?'Tocando':'Pausada')+' · '+time.toFixed(1)+' s';
  },100);
  window.onpagehide=()=>clearInterval(timer);
};
