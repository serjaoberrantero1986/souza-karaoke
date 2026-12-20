import http from 'node:http';
import {readFileSync} from 'node:fs';
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const now=()=>Number(process.hrtime.bigint()/1000n)/1000;
async function get(url,options={}){
  const r=await fetch(url,{...options,signal:AbortSignal.timeout(5000)});
  if(!r.ok) throw Error('HTTP '+r.status);
  return r.json();
}
async function monitor(base){
  let seen=-1;
  for(;;){
    const state=await get(base+'/state?after='+seen);
    if(seen===state.rev) continue;
    seen=state.rev;
    // Surrogate for one display cycle, not a physical monitor.
    await wait(1000/60);
    process.send({rev:seen,paused:state.paused,frame:now()});
  }
}
async function run(){
  const token=randomUUID(), subscribers=new Set();
  const state={rev:0,paused:false,queue:['A','B'],position:0,at:now()};
  const snapshot=()=>({...state,position:state.position+(state.paused?0:now()-state.at)});
  const server=http.createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');
    const path=new URL(req.url,'http://localhost');
    const send=()=>{
      subscribers.delete(send);
      if(!res.destroyed){
        const operator=req.headers['x-lab']===token;
        const {rev,paused,position,queue}=snapshot();
        res.setHeader('Content-Type','application/json');
        res.end(JSON.stringify(operator?{rev,paused,position,queue,role:'operator'}:{rev,paused,position,role:'screen'}));
      }
    };
    if(req.url==='/'){
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(readFileSync(new URL('./screen.html',import.meta.url)));
    }
    if(path.pathname==='/state'){
      if(Number(path.searchParams.get('after')??-1)!==state.rev) return send();
      subscribers.add(send);
      const timer=setTimeout(send,1000);
      res.on('close',()=>{clearTimeout(timer);subscribers.delete(send)});
      return;
    }
    if(req.method==='POST'&&req.url==='/toggle'){
      if(req.headers['x-lab']!==token) return res.writeHead(403).end();
      state.position=snapshot().position;
      state.at=now();
      state.paused=!state.paused;
      state.rev++;
      for(const release of [...subscribers]) release();
      return send();
    }
    res.writeHead(404).end();
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  if(process.argv.includes('--manual')){
    console.log('Tela:',base,'\nOperador:',base+'/#'+token);
    return;
  }
  const screen=fork(fileURLToPath(import.meta.url),['--screen',base]);
  const auth={headers:{'x-lab':token},keepalive:false};
  const snapshotOperator=()=>get(base+'/state',{headers:{...auth.headers,connection:'close'}});
  const recv=async()=> (await once(screen,'message',{signal:AbortSignal.timeout(5000)}))[0];
  try {
    assert.equal((await recv()).rev,0);
    const deny=await fetch(base+'/toggle',{method:'POST'});
    assert.equal(deny.status,403);
    assert.equal((await get(base+'/state')).queue,undefined);
    const samples=[];
    for(let n=1;n<=10;n++){
      const response=recv();
      const begin=now();
      const ack=await get(base+'/toggle',{...auth,method:'POST'});
      const returned=now();
      const frame=await response;
      assert.equal(frame.rev,n);
      assert.equal(frame.paused,n%2===1);
      assert.equal(ack.rev,n);
      samples.push([n,+(returned-begin).toFixed(3),+(frame.frame-begin).toFixed(3)]);
      await wait(120);
    }
    const before=await snapshotOperator();
    const disconnected=now();
    // Controller closes its HTTP connection and sends nothing for ten seconds.
    await wait(10000);
    const begin=now();
    const after=await snapshotOperator();
    const elapsed=now()-begin;
    assert.deepEqual(after.queue,before.queue);
    assert.equal(after.role,'operator');
    assert.equal(after.rev,10);
    assert.equal(after.paused,false);
    assert.ok(after.position-before.position>=9900);
    const stats=[1,2].map(k=>{
      const v=samples.map(x=>x[k]).sort((a,b)=>a-b);
      return {median:(v[4]+v[5])/2,max:v.at(-1)};
    });
    console.log(JSON.stringify({samples,stats,denied:deny.status,
      disconnectedMs:begin-disconnected,reconnectMs:elapsed,before,after}));
  } finally {
    screen.kill();
    server.close();
    server.closeAllConnections();
  }
}
if(process.argv[2]==='--screen') await monitor(process.argv[3]);
else await run();
