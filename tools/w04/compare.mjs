// Execute na raiz com dois diretórios de letras e dois de projeto, na ordem A, B.
import { createRequire } from 'node:module';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, createReadStream, mkdtempSync, writeFileSync, rmSync, realpathSync } from 'node:fs';
import { resolve, join, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';

async function monitor(app,name){
  const session=name==='Edge'?await app.newBrowserCDPSession():null;
  const ids=async()=>session?
    (await session.send('SystemInfo.getProcessInfo')).processInfo.filter(p=>p.type==='renderer').map(p=>p.id):
    app.evaluate(({app})=>app.getAppMetrics().filter(p=>p.type==='Tab').map(p=>p.pid));
  const ps=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',`
    while ($line=[Console]::ReadLine()) {
      $processes = @(Get-Process -Id ([int[]]($line.Split(','))) -ErrorAction SilentlyContinue)
      [Console]::WriteLine(("{0},{1},{2}" -f $processes.Count, ($processes.WorkingSet64 | Measure-Object -Sum).Sum, ($processes.PrivateMemorySize64 | Measure-Object -Sum).Sum))
    }`],{windowsHide:true,stdio:['pipe','pipe','inherit']});
  const lines=createInterface({input:ps.stdout})[Symbol.asyncIterator]();
  async function read(){
    const pids=await ids();
    assert(pids.length && pids.every(Number.isInteger));
    ps.stdin.write(pids.join(',')+'\n');
    const [count,...bytes]=(await lines.next()).value.split(',').map(Number);
    assert(count===pids.length && bytes.length===2 && bytes.every(n=>n>0));
    return [count,...bytes.map(n=>Math.round(n/1048576))];
  }
  return {read,close:()=>ps.stdin.end(),async run(task){
    const first=await read(),peak=[...first];
    let active=true,samples=1;
    const sample=(async()=>{
      while(active){
        await new Promise(r=>setTimeout(r,500));
        const values=await read();
        samples++;
        values.forEach((v,i)=>peak[i]=Math.max(peak[i],v));
      }
    })().catch(e=>e);
    let result;
    try{result=await task()}finally{active=false;const error=await sample;if(error)throw error}
    return {...result,first,peak,last:await read(),samples};
  }};
}

const root = resolve('apps/desktop');
const require = createRequire(join(root,'package.json'));
const { _electron, chromium } = require('@playwright/test');
const { build, preview } = await import(pathToFileURL(require.resolve('vite')).href);
const { preferredLyrics } = require('./electron/prepared-lyrics.cjs');
const files = new Map();
const json = path => JSON.parse(readFileSync(path,'utf8'));
const token = '/' + randomUUID();
const args = process.argv.slice(2);
const physical = process.argv[6] === '--phone';
const simulate=physical && process.env.W04_PROBE==='record' && process.env.W04_SIMULATE==='1';
const music=!physical && process.env.W04_PROBE==='music';
const reference=!physical && process.env.W04_PROBE==='reference';
const audible=reference && process.env.W04_AUDIBLE==='1';
const review=reference && process.env.W04_REVIEW==='1';
const reviewStems=reference && process.env.W04_REVIEW_STEMS==='1';
const full=reference && process.env.W04_FULL==='1';
const commands=!physical && process.env.W04_PROBE==='commands';
if(physical) args.pop();
const contexts=args.length===1 && args[0]==='--contexts' && !physical;
if(!contexts)assert.equal(args.length,4);
const projects = [];
for (let i=0;!contexts && i<4;i+=2) {
  const dir = realpathSync(args[i]), project = realpathSync(args[i+1]);
  const manifest = json(join(project,'manifest.json'));
  assert.equal(json(join(dir,'metadata.json')).sourceSha256,manifest.sourceSha256);
  const lyrics = await preferredLyrics(dir,json(join(dir,'palavras.json')));
  const hash = createHash('sha256').update(JSON.stringify(lyrics.lines));
  const tracks = ['Instrumental','Voz principal (candidata)','Coral (candidato)'].map(label=>{
    const file = realpathSync(resolve(project,manifest.stems[label]));
    assert(file.startsWith(project+sep));
    const url = token+'/'+files.size;
    files.set(url,file);
    hash.update(readFileSync(file));
    return {label,url};
  });
  console.log('Amostra',i/2,manifest.durationSeconds,lyrics.lines.length,hash.digest('hex'));
  projects.push({tracks,lyrics});
}
const temp = mkdtempSync(join(tmpdir(),'w04-'));
const outDir=join(temp,'dist');
await build({root,configFile:false,esbuild:{jsx:'automatic'},logLevel:'error',
  build:{outDir,rollupOptions:{input:join(root,'w04-entry.js'),output:{entryFileNames:'w04-entry.js'}}},
  plugins:[{name:'entry',enforce:'pre',resolveId(id){
    if(id==='./listen.js')return join(root,'w04-listen.js').replaceAll('\\','/');
    if(id.endsWith('w04-entry.js'))return join(root,'w04-entry.js').replaceAll('\\','/')},
    load(id){
      if(id.endsWith('w04-listen.js'))return readFileSync(new URL('./listen.js',import.meta.url),'utf8');
      if(id.endsWith('w04-entry.js'))return readFileSync(new URL(contexts?'./contexts.js':physical?'./phone.js':commands?'./commands.js':music?'./music.js':reference?'./reference.js':'./trial.js',import.meta.url),'utf8')}}]});
const server = await preview({root,configFile:false,build:{outDir},logLevel:'error',
  preview:{host:'127.0.0.1',port:0,strictPort:false,cors:false},
  plugins:[{name:'w04',configurePreviewServer(s){
    s.middlewares.use((req,res,next)=>{
      res.on('finish',()=>{
        if(res.statusCode===404)console.log('404',req.url==='/favicon.ico'?'favicon.ico':
          files.has(req.url)?'áudio':req.headers['sec-fetch-dest']||'outro');
      });
      if(req.url===token) {
        res.setHeader('Content-Type','text/html');
        res.end('<div id="app"></div><script type="module" src="/w04-entry.js"></script>');
      } else if(files.has(req.url)){
        res.setHeader('Content-Type','audio/wav');
        res.setHeader('Cache-Control','no-store');
        createReadStream(files.get(req.url)).pipe(res);
      } else next();
    });
  }}]});
try {
  const url = 'http://127.0.0.1:'+server.httpServer.address().port+token;
  const main = join(temp,'main.cjs');
  writeFileSync(main,`const {app,BrowserWindow}=require('electron');
    app.setPath('userData',__dirname);
    if(${physical})app.remoteW04=require(${JSON.stringify(require.resolve('./electron/remote-server.cjs'))});
    app.whenReady().then(()=>{global.win=new BrowserWindow({show:${physical||reference},width:1100,height:800,webPreferences:{backgroundThrottling:false}});
      win.webContents.setAudioMuted(${(!physical&&!audible)||simulate});win.loadURL(${JSON.stringify(url)})});`);
  const env={...process.env};
  delete env.ELECTRON_RUN_AS_NODE;
  for(const name of ['Edge','Electron']){
    if(physical ? name!=='Electron' : process.env.W04_ENGINE && process.env.W04_ENGINE!==name)continue;
    const flags=['--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info'];
    if(!physical&&!audible)flags.push('--mute-audio');
    const app = name==='Edge'? await chromium.launch({channel:'msedge',args:flags,headless:!audible}):
      await _electron.launch({executablePath:require('electron'),args:[...flags,main],env});
    try {
      const page = name==='Edge'?await app.newPage():await app.firstWindow();
      page.on('pageerror',error=>console.error(error.message));
      page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,180));if(m.text().startsWith('W04 resposta '))console.log(m.text())});
      if(name==='Edge')await page.goto(url);
      await page.waitForFunction(()=>!!window.trial,null,{timeout:15000});
      if(reference){
        if(reviewStems){
          console.log('W04 faixas',JSON.stringify(await page.evaluate(data=>window.reviewStems(data),{project:projects[0]})));
          continue;
        }
        if(full){
          console.log('W04 integral',name,JSON.stringify(await page.evaluate(data=>window.full(data),{project:projects[Number(process.env.W04_FULL_INDEX||0)]})));
          continue;
        }
        if(review){
          for(let index=Number(process.env.W04_REVIEW_INDEX||0);index<(process.env.W04_REVIEW_ONLY==='1'?Number(process.env.W04_REVIEW_INDEX||0)+1:2);index++)
            console.log('W04 revisão',index,JSON.stringify(await page.evaluate(data=>window.review(data),{project:projects[index],index,candidates:index===0&&process.env.W04_MARKS?JSON.parse(process.env.W04_MARKS):null})));
          continue;
        }
        if(audible)await page.evaluate(()=>{window.W04_AUDIBLE=true});
        for(let index=0;index<(process.env.W04_REVIEW_ONLY==='1'?1:2);index++)
          console.log('W04 referência',name,index,JSON.stringify(await page.evaluate(data=>window.trial(data),{project:projects[index],index,candidates:index===0&&process.env.W04_MARKS?JSON.parse(process.env.W04_MARKS):null})));
        continue;
      }
      if(commands && !contexts){
        console.log(name,JSON.stringify(await page.evaluate(p=>window.trial(p),projects)));
        continue;
      }
      if(music && process.env.W04_SCAN==='1'){
        console.log(await page.evaluate(project=>window.trial({project,i:17,scan:true}),projects[1]));
        continue;
      }
      if(contexts){
        const cdp=await page.context().newCDPSession(page);
        const meter=process.platform==='win32'?await monitor(app,name):null;
        try{
          const modes=process.env.W04_REUSE==='drain'?['newNode','drain']:
            process.env.W04_REUSE==='onset'?['onset']:
            process.env.W04_REUSE==='ports'?['sharedClose','sharedNode']:
            process.env.W04_REUSE==='1'?['fresh','shared']:
            process.env.W04_MODULE_ONLY==='1'?['plain','module']:['plain','module','register','neutral','touch','release'];
          for(const mode of [...modes,...modes.reverse()]){
            await page.reload();
            await page.waitForFunction(()=>!!window.trial);
            const report=async()=>[await page.evaluate(()=>window.alive()),await meter?.read()];
            await cdp.send('HeapProfiler.collectGarbage');
            const baseline=await meter?.read();
            const metrics=await page.evaluate(m=>window.trial(m),mode);
            const observations=[await report()];
            for(let i=0;i<3;i++){
              await cdp.send('HeapProfiler.collectGarbage');
              await page.waitForTimeout(1000);
              observations.push(await report());
            }
            console.log(name,mode,JSON.stringify({baseline,observations,metrics}));
          }
        }finally{meter?.close();await cdp.detach()}
        continue;
      }
      if(!physical && process.env.W04_OPEN_ONLY==='1'){
        await page.waitForTimeout(3000);
        continue;
      }
      if(physical){
        const record=process.env.W04_PROBE==='record';
        const listen=record||process.env.W04_PROBE==='listen';
        if(listen)page.on('console',m=>{if(m.text().startsWith('W04 ms '))console.log(m.text())});
        let previous, device, count=0;
        const network=listen?process.env.W04_NETWORK||'wifi':'wifi';
        const links=network==='local'?[]:await app.evaluate(async ({app},{network,script})=>{
          const {startRemoteServer}=app.remoteW04;
          app.w04=await startRemoteServer(async request=>{
            if(!['state','theme','pause','resume'].includes(request.action))throw Error('Use apenas pausa e retomada.');
            return global.win.webContents.executeJavaScript('window.receiveW04('+JSON.stringify(request)+')');
          },script?0:17844);
          if(script){
            app.w04.server.prependListener('request',(req,res)=>{
              res.setHeader('X-W04-Time',String(Date.now()));
              if(req.url!=='/remote.js')return;
              const end=res.end.bind(res);
              res.end=body=>end(res.statusCode===200?body.toString()+'\n;'+script:body);
            });
          }
          return app.w04.info.links.filter(link=>network==='ethernet'?link.name==='Ethernet':/wi-?fi|wireless|wlan/i.test(link.name)).slice(0,1);
        },{network,script:record?readFileSync(new URL('./record.js',import.meta.url),'utf8'):null});
        assert.equal(links.length,network==='local'?0:1);
        await page.exposeFunction('receiveW04',async request=>{
          if(!['state','theme','pause','resume'].includes(request.action))throw Error('Use apenas pausa e retomada.');
          const now=performance.now();
          const result=await page.evaluate(r=>window.dispatchPhone(r),request);
          if(record && ['pause','resume'].includes(request.action))
            console.log('W04 tela',await page.evaluate(()=>window.lastMark));
          const gap=now-(previous?.now??now);
          if(!device)device=request.deviceId;
          if(!previous||gap>4000||['pause','resume'].includes(request.action)){
            const position=await page.evaluate(()=>window.position());
            if(['pause','resume'].includes(request.action))count++;
            console.log(JSON.stringify({count,action:request.action,role:request.role,sameDevice:device===request.deviceId,
              gap:Math.round(gap),position,before:previous?.position,dispatchMs:Math.round(performance.now()-now)}));
          }
          previous={now,position:await page.evaluate(()=>window.position())};
          return result;
        });
        try{
          await page.evaluate(data=>window.trial(data),{project:projects[0],links,listen:listen?projects:null,record});
          await page.waitForFunction(()=>window.ready,null,{timeout:60000});
          console.log('Pronto',links.length);
          if(simulate){
            const browser=await chromium.launch({channel:'msedge'});
            try{
              const phone=await browser.newPage({isMobile:true,hasTouch:true});
              await phone.goto(links[0].operator);
              await phone.waitForFunction(()=>document.body.innerText.includes('UTC'),null,{timeout:12000});
              await page.getByText('Ocultar QR antes de gravar').click();
              assert.equal(await page.locator('body > img').count(),0);
              for(let i=1;i<=10;i++){
                await phone.locator('[data-action="'+(i%2?'resume':'pause')+'"]').tap({timeout:6000});
                await page.waitForFunction(n=>window.lastMark?.label.startsWith('#'+n+' '),i,{timeout:4000});
                const sample=await page.evaluate(()=>[window.lastMark,window.position()]);
                assert(Number.isFinite(sample[0].estimatedMs));
                assert.equal(sample[1].status,i%2?'playing':'paused');
                await page.waitForTimeout(700);
              }
              console.log('W04 simulação OK');
            }finally{await browser.close()}
            continue;
          }
          await page.waitForEvent('close',{timeout:900000}).catch(()=>{});
        }finally{await app.evaluate(({app})=>{app.w04.server.close();app.w04.server.closeAllConnections()}).catch(()=>{})}
        continue;
      }
      const meter=process.platform==='win32'?await monitor(app,name):null;
      try{
        const long=process.env.W04_LONG==='1';
        const mode=process.env.W04_PROBE||'';
        assert(['','silent','watch','music'].includes(mode));
        const start=performance.now();
        for(let i=0;i<(long?20:6);i++){
          const index=i%2;
          const run=()=>page.evaluate(p=>window.trial(p),{project:projects[index],mode,i});
          const result=await (meter?meter.run(run):run());
          console.log(name,index,JSON.stringify({...result,elapsed:Math.round((performance.now()-start)/1000)}));
        }
        if(music)console.log('closed',await page.evaluate(()=>window.finish()));
        if((long||mode) && meter){
          const stop=performance.now();
          for(const seconds of [5,15,30,60]){
            await page.waitForTimeout(Math.max(0,seconds*1000-(performance.now()-stop)));
            console.log(name,'idle',JSON.stringify({seconds,last:await meter.read()}));
          }
        }
        if(mode && meter){
          const cdp=await page.context().newCDPSession(page);
          console.log('before',await page.evaluate(()=>window.alive()));
          await cdp.send('HeapProfiler.collectGarbage');
          await page.waitForTimeout(2000);
          console.log('after',await page.evaluate(()=>window.alive()),await meter.read());
          await cdp.detach();
        }
      }finally{meter?.close()}
    } finally {await app.close().catch(()=>{})}
  }
} finally {
  await server.close();
  rmSync(temp,{recursive:true,force:true,maxRetries:3});
}
