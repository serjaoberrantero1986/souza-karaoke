import { test, expect } from '@playwright/test';
async function fits(page: import('@playwright/test').Page) { expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true); }
test('identidade, navegação e limites no computador e celular', async ({ page }) => {
 await page.goto('/'); await expect(page).toHaveTitle('DoRéMiFode — Demonstração'); await expect(page.locator('.brand-name')).toHaveText('DoRéMiFode'); await fits(page);
 await expect(page.locator('.qr-card')).toHaveCount(0);
 await page.getByRole('button', { name: 'Configurações', exact: true }).click(); await fits(page);
 await page.getByRole('button', { name: 'Controle pelo celular', exact: true }).click(); await expect(page.getByRole('heading', { name: 'Recurso da versão Windows' })).toBeVisible();
 await page.getByRole('button', { name: 'Reprodução', exact: true }).click(); await expect(page.getByText('O tom pode ser alterado em mídia local compatível.', { exact: false })).toBeVisible(); await fits(page);
 await page.goto('/#/studio'); await expect(page.getByRole('heading', { name: 'AI Studio na versão instalada' })).toBeVisible();
});
test('link do YouTube entra na fila e playlist persiste sem chave de API', async ({ page }) => {
 await page.goto('/#/karaokes'); await page.getByLabel('Cole o link de um vídeo do YouTube').fill('https://youtu.be/M7lc1UVf-VE'); await page.getByRole('button', { name: 'Selecionar pelo link' }).click();
 await expect(page.locator('.track-row')).toHaveCount(1); await page.getByRole('button', { name: 'À fila', exact: true }).click(); await page.getByRole('button', { name: 'Fila de músicas (1)' }).click(); await expect(page.getByText('1 música(s) aguardando')).toBeVisible(); await fits(page);
 await page.goto('/#/playlists'); await page.getByLabel('Nome da nova playlist').fill('Festa DoRéMiFode'); await page.getByRole('button', { name: 'Criar playlist' }).click(); await page.getByRole('button', { name: 'Adicionar músicas', exact: true }).click();
 await page.getByLabel('Cole o link de um vídeo do YouTube').fill('https://youtu.be/M7lc1UVf-VE'); await page.getByRole('button', { name: 'Adicionar pelo link' }).click(); await page.getByRole('button', { name: 'Fechar', exact: true }).click(); await page.reload(); await expect(page.locator('.playlist-tools h2')).toHaveText('Festa DoRéMiFode'); await expect(page.locator('.track-row')).toHaveCount(1); await fits(page);
});
test('mídia local reproduz, pausa e permite mudar o tom', async ({ page }) => {
 // Generated PCM tone: no third-party media or network dependencies.
 const seconds = 30, rate = 8000, samples = seconds * rate; const wave = Buffer.alloc(44 + samples * 2);
 wave.write('RIFF'); wave.writeUInt32LE(wave.length - 8, 4); wave.write('WAVEfmt ', 8); wave.writeUInt32LE(16, 16); wave.writeUInt16LE(1, 20); wave.writeUInt16LE(1, 22); wave.writeUInt32LE(rate, 24); wave.writeUInt32LE(rate * 2, 28); wave.writeUInt16LE(2, 32); wave.writeUInt16LE(16, 34); wave.write('data', 36); wave.writeUInt32LE(samples * 2, 40);
 for (let i=0;i<samples;i++) wave.writeInt16LE(Math.round(Math.sin(2*Math.PI*220*i/rate)*3000),44+i*2);
 await page.goto('/#/karaokes'); const chooserPromise = page.waitForEvent('filechooser'); await page.getByRole('button', { name: 'Selecionar arquivos', exact: true }).click(); const chooser = await chooserPromise; await chooser.setFiles({name:'Tom de teste.wav',mimeType:'audio/wav',buffer:wave});
 await page.getByLabel('Origem dos resultados').selectOption('local'); await page.getByRole('textbox', {name:'Buscar músicas'}).fill('Tom de teste'); await page.locator('.track-row').click(); await page.getByRole('button', {name:'Tocar selecionada(s)'}).click();
 if (await page.getByRole('button', {name:'Iniciar agora'}).isVisible()) await page.getByRole('button', {name:'Iniciar agora'}).click();
 await expect(page.locator('video')).toBeVisible();
 const resume=page.getByRole('button',{name:'Continuar',exact:true}); if(await resume.isVisible()) await resume.click();
 await expect.poll(()=>page.locator('video').evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(0.2);
 await page.getByRole('button',{name:'Aumentar tom',exact:true}).click(); await expect(page.locator('.pitch-value')).toHaveText('+1');
 await page.getByRole('button',{name:'Pausar',exact:true}).click(); await expect.poll(()=>page.locator('video').evaluate((v:HTMLVideoElement)=>v.paused)).toBe(true); await fits(page);
});
test('preferências da demonstração não leem dados desktop',async ({page})=>{
 await page.addInitScript(()=>localStorage.setItem('karaoke-theme-v1',JSON.stringify({version:1,state:{theme:{programName:'Nome antigo',accentColor:'#ff8800'}}})));
 await page.goto('/'); await expect(page.locator('.brand-name')).toHaveText('DoRéMiFode');
});
