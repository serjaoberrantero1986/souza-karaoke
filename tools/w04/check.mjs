import {playable} from "./readiness.mjs";
// Run only on the trusted, reviewed Windows sources. No writes to the app.
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const root = process.argv[2] || 'apps/desktop';
const events = [];
function event(kind,id) { events.push([+performance.now().toFixed(3),kind,id]); }
function create(init) {
  if (!init) return create;
  let state;
  const getState=()=>state;
  const setState=x=>Object.assign(state,typeof x==='function'?x(state):x);
  state=init(setState,getState);
  return {getState,setState};
}
let queue=[], changed, listener;
const jobs=[];
const ctx=vm.createContext({
  create, crypto, window:{}, setTimeout,
  useUiStore:{getState:()=>({notifyEvent:()=>{}})},
  useQueueStore:{getState:()=>({queue}),subscribe:fn=>{changed=fn;return ()=>{};}}
});
function read(path, names) {
  const source=readFileSync(resolve(root,'src',path+'.ts'),'utf8');
  const js=stripTypeScriptTypes(source,{mode:'transform'}).replace(/^import .*$/gm,'').replace(/^export /gm,'');
  return vm.runInContext(js+'\n;({'+names+'})',ctx,{filename:path,timeout:2000});
}
const {canPlayTrack,preparationKey,usePreparationStore}=read('stores/preparationStore','canPlayTrack,preparationKey,usePreparationStore');
const {PreparationQueue}=read('services/preparationQueue','PreparationQueue');
const {usePlayerStore:player}=read('stores/playerStore','usePlayerStore');
const {lyricActiveLines}=read('lib/lyricsTiming','lyricActiveLines');
const A={filePath:'A.wav',title:'A'}, B={filePath:'B.mp3',title:'B'};
const key=preparationKey(A);
const noBridge=canPlayTrack(A,{});
assert.equal(noBridge,true);
assert.equal(preparationKey({filePath:'X.flac'}),'local:X.flac');
assert.equal(preparationKey({filePath:'X.mp4'}),null);
const desktop={
  studioListen:fn=>{listener=fn;return ()=>{};},
  studioStart:options=>new Promise((ok,fail)=>{
    const id=options.jobId;
    event('start '+options.title,id);
    jobs.push({id,ok,fail});
  }),
  async studioCancel(id){
    event('cancel',id);
    assert.equal(id,jobs[0].id);
    jobs[0].ok({status:'cancelled'});
    return true;
  }
};
ctx.window.desktop=desktop;
const ready=()=>canPlayTrack(A,usePreparationStore.getState().entries);
const flush=()=>new Promise(done=>setImmediate(done));
function request(...tracks){
  queue=tracks.map(track=>({track}));
  event('queue',tracks.map(t=>t.title).join(','));
  changed();
}
const coordinator=new PreparationQueue(desktop);
coordinator.start();
request(A,A,B);
assert.equal(ready(),false);
request(A,B);
assert.equal(jobs.length,1);
request(B);
await flush();
assert.equal(jobs.length,2);
listener({background:true,jobId:jobs[0].id,message:'late'});
assert.notEqual(usePreparationStore.getState().entries[preparationKey(B)].message,'late');
event('error',jobs[1].id);
jobs[1].fail(new Error('lyrics-service'));
await flush();
assert.equal(usePreparationStore.getState().entries[preparationKey(B)].status,'failed');
request(A);
event('audio-only',jobs[2].id);
jobs[2].ok({status:'completed',lyricsStatus:'line',playable:false});
await flush();
assert.equal(ready(),false);
coordinator.retry(key);
event('ready',jobs[3].id);
jobs[3].ok({status:'completed',lyricsStatus:'word',playable:true});
await flush();
assert.equal(ready(),true);
request(A,A);
assert.equal(jobs.length,4);
assert.equal(new Set(jobs.map(x=>x.id)).size,4);
coordinator.stop();

const lines=Array.from({length:60},(_,i)=>({start_ms:i*1000,end_ms:(i+1)*1000,index:i}));
function analyze({trial,rssBytes,samples}){
  const delays=[], spans={}, observed=new Set();
  let ends=0, previous=0, ticks=0;
  for(const [phase,t,ms] of samples){
    (spans[phase]??=[]).push([t,ms]);
    player.setState({status:phase==='pause'?'paused':'playing'});
    player.getState().syncMedia(ms/1000,60);
    if(Math.floor(t/1000)>ticks){player.getState().tick();ticks++;}
    const now=player.getState().currentTime;
    assert.equal(now,ms/1000);
    const [line]=lyricActiveLines(lines,now);
    if(ms<60000) assert.equal(line.index,Math.floor(ms/1000));
    if(ms===60000 && previous<ms) ends++;
    if(phase==='play'&&ms>=1000&&!observed.has(line.index)){
      delays.push(ms-line.start_ms);
      observed.add(line.index);
    }
    previous=ms;
  }
  assert.equal(ends,1);
  assert.equal(new Set(spans.pause.map(x=>x[1])).size,1);
  // First observation follows unpause. Allow one SDL quantum (480 frames).
  const seekOffset=spans.seek[0][1]-10000, restartOffset=spans.restart[0][1];
  assert.ok(seekOffset>=0 && seekOffset<=10);
  assert.ok(restartOffset>=0 && restartOffset<=10);
  const drift=delays.at(-1)-delays[0];
  const [first,last]=[spans.play[0],spans.play.at(-1)];
  const clockDelta=last[1]-first[1]-(last[0]-first[0]);
  const ordered=[...delays].sort((a,b)=>a-b);
  const mid=ordered.length/2;
  assert.ok(ordered.length>0);
  return {trial,seekOffset,restartOffset,samples:samples.length,rssBytes,ends,ticks,delays,
    median:(ordered[Math.floor(mid)]+ordered[Math.ceil(mid)-1])/2,
    max:ordered.at(-1),drift,clockDelta:+clockDelta.toFixed(3)};
}
const trials=process.argv[3]?readFileSync(process.argv[3],'utf8').trim().split('\n').map(l=>analyze(JSON.parse(l))):[];
const result={id:'current',status:'completed',playable:true,tracks:3,validTiming:true,integrity:true};
const task={mode:'prepared',activeId:'current',result};
const rejected=[{id:'old'},{status:'processing'},{playable:false},{validTiming:false},{tracks:2},{integrity:false}];
for(const change of rejected) assert.equal(playable({...task,result:{...result,...change}}),false);
assert.equal(playable({...task,result:null}),false);
assert.equal(playable(task),true);
assert.equal(playable({mode:'direct',sourceAvailable:true}),true);
assert.equal(playable({mode:'direct',sourceAvailable:false}),false);
console.log(JSON.stringify({noBridge,policyChecks:rejected.length+4,events,trials}));
