import {SoundTouchNode} from '@soundtouchjs/audio-worklet';
import processorUrl from '@soundtouchjs/audio-worklet/processor?url';

const contexts=[],nodes=[];
const count=refs=>refs.filter(ref=>ref.deref()!==undefined).length;
window.alive=()=>[count(contexts),count(nodes)];
const neutral=URL.createObjectURL(new Blob([
  "registerProcessor('pass',class extends AudioWorkletProcessor{process(){return true}})"
],{type:'text/javascript'}));

async function cycle(mode){
  const ctx=new AudioContext({latencyHint:'interactive'});
  contexts.push(new WeakRef(ctx));
  try{
    let node;
    if(mode==='neutral'||mode==='module'){
      await ctx.audioWorklet.addModule(neutral);
      if(mode==='neutral'){
        node=new AudioWorkletNode(ctx,'pass');
        node.port.onmessage=()=>node.dispatchEvent(new Event('message'));
      }
    }else if(mode!=='plain'){
      await SoundTouchNode.register(ctx,processorUrl);
      if(mode!=='register')node=new SoundTouchNode({context:ctx});
    }
    node??=ctx.createGain();
    nodes.push(new WeakRef(node));
    const source=ctx.createBufferSource();
    source.buffer=ctx.createBuffer(2,ctx.sampleRate,ctx.sampleRate);
    source.connect(node).connect(ctx.destination);
    source.start();
    await ctx.resume();
    await new Promise(resolve=>setTimeout(resolve,160));
    if(ctx.currentTime<=0)throw Error('Relógio parado');
    source.stop();
    source.disconnect();
    node.disconnect();
    if(mode==='release'){
      node.port.onmessage=null;
      node.port.close();
    }
  }finally{await ctx.close()}
  if(ctx.state!=='closed')throw Error('Contexto aberto');
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function session(){
  const ctx=new AudioContext({latencyHint:'interactive'});
  contexts.push(new WeakRef(ctx));
  await SoundTouchNode.register(ctx,processorUrl);
  const analyser=ctx.createAnalyser();
  analyser.fftSize=4096;
  analyser.smoothingTimeConstant=0;
  analyser.connect(ctx.destination);
  await ctx.resume();
  return {ctx,analyser};
}
async function sample(state,i,mode){
  const {ctx,analyser}=state;
  const node=state.node??new SoundTouchNode({context:ctx});
  if(!state.node)nodes.push(new WeakRef(node));
  if(['sharedNode','onset','drain'].includes(mode))state.node=node;
  const pitch=[0,3,-3,0][i%4],active=i%3;
  const frequencies=[330,550,880];
  const level=i%2?0.25:0.5;
  node.pitchSemitones.value=pitch;
  node.connect(analyser);
  let onset=0;
  if(['onset','drain','newNode'].includes(mode) && i>0){
    const silence=ctx.createConstantSource();
    silence.offset.value=0;
    silence.connect(node);
    silence.start();
    const data=new Float32Array(analyser.fftSize);
    for(let n=0;n<10;n++){
      await wait(20);
      analyser.getFloatTimeDomainData(data);
      for(const value of data)onset=Math.max(onset,Math.abs(value));
    }
    silence.stop();
    silence.disconnect();
  }
  const when=ctx.currentTime+.05;
  const sources=frequencies.map((hz,k)=>{
    const source=ctx.createOscillator(),gain=ctx.createGain();
    source.frequency.value=hz;
    gain.gain.value=k===active?level:0;
    source.connect(gain).connect(node);
    source.start(when);
    return {source,gain};
  });
  await wait(500);
  const spectrum=new Float32Array(analyser.frequencyBinCount);
  analyser.getFloatFrequencyData(spectrum);
  const peak=Math.max(...spectrum);
  const hz=spectrum.indexOf(peak)*ctx.sampleRate/analyser.fftSize;
  const error=Math.abs(hz-frequencies[active]*2**(pitch/12));
  const wave=new Float32Array(analyser.fftSize);
  const rms=()=>{
    analyser.getFloatTimeDomainData(wave);
    return Math.sqrt(wave.reduce((s,v)=>s+v*v,0)/wave.length);
  };
  const ratio=rms()*Math.SQRT2/level;
  if(mode==='drain'){
    for(const {gain} of sources)gain.gain.value=0;
    await wait(250);
  }
  for(const {source,gain} of sources){source.stop();source.disconnect();gain.disconnect()}
  node.disconnect();
  if(mode==='sharedClose'){node.port.onmessage=null;node.port.close()}
  await wait(160);
  const residual=rms();
  return {error,ratio,residual,onset};
}
async function compare(mode){
  const results=[];
  let current;
  const close=async()=>{
    await current.ctx.close();
    if(current.ctx.state!=='closed')throw Error('Contexto aberto');
    current=undefined;
  };
  try{
    for(let i=0;i<20;i++){
      current??=await session();
      results.push(await sample(current,i,mode));
      if(mode==='fresh')await close();
    }
  }finally{if(current)await close()}
  return {cycles:results.length,maxHz:Math.max(...results.map(x=>x.error)),
    minRatio:Math.min(...results.map(x=>x.ratio)),maxRatio:Math.max(...results.map(x=>x.ratio)),
    maxResidual:Math.max(...results.map(x=>x.residual)),
    onsetPeak:Math.max(...results.map(x=>x.onset)),onsetHits:results.filter(x=>x.onset>0.0001).length};
}
window.trial=async mode=>{
  if(['fresh','shared','sharedClose','sharedNode','onset','drain','newNode'].includes(mode))return compare(mode);
  for(let i=0;i<20;i++)await cycle(mode);
};
