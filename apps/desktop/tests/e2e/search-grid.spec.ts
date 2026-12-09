import { test, expect } from '@playwright/test';

test('grade acomoda títulos sob as imagens e mantém seleção e tamanho de fonte', async ({ page }) => {
  const ids = ['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc', 'ddddddddddd', 'eeeeeeeeeee', 'fffffffffff'];
  await page.route('https://www.googleapis.com/youtube/v3/**', route => {
    const url = new URL(route.request().url());
    const data = url.pathname.endsWith('/search') ? { items: ids.map(videoId => ({ id: { videoId } })) } : { items: ids.map((id, i) => ({ id, snippet: { title: `Música de teste ${i} com nome muito longo para conferir a quebra completa do texto na grade`, channelTitle: 'Artista de teste' }, contentDetails: { duration: 'PT3M' }, status: { embeddable: true } })) };
    return route.fulfill({ json: data });
  });
  await page.goto('/#/settings/youtube');
  await page.getByLabel('Chave da YouTube Data API v3', { exact: true }).fill('test-key');
  await page.getByRole('button', { name: 'Usar chave nesta sessão' }).click();
  await page.goto('/#/karaokes');
  await page.getByRole('searchbox', { name: 'Buscar músicas' }).fill('teste');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.locator('.browser-scroll .track-row')).toHaveCount(6);
  await page.getByRole('button', { name: 'Exibir em grade' }).click();
  const range = page.getByLabel('Tamanho das miniaturas');
  const inspect = async (value: string) => {
    await range.fill(value);
    return page.locator('.browser-grid').evaluate(grid => {
      const cards = Array.from(grid.querySelectorAll<HTMLElement>('.track-row'));
      const title = cards[0].querySelector<HTMLElement>('.track-title')!;
      const image = cards[0].querySelector<HTMLElement>('.track-thumbnail')!;
      const box = title.getBoundingClientRect();
      return { font: getComputedStyle(title).fontSize, imageBottom: image.getBoundingClientRect().bottom, titleTop: box.top, titleBottom: box.bottom, titleScroll: title.scrollHeight, titleHeight: title.clientHeight,
        overlap: cards.some((card, i) => cards.slice(i + 1).some(other => { const a = card.getBoundingClientRect(); const b = other.getBoundingClientRect(); return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1; })) };
    });
  };
  const small = await inspect('150'); const large = await inspect('320');
  expect(small.font).toBe(large.font);
  for (const result of [small, large]) { expect(result.titleTop).toBeGreaterThanOrEqual(result.imageBottom); expect(result.titleScroll).toBeLessThanOrEqual(result.titleHeight + 1); expect(result.overlap).toBe(false); }
  await page.locator('.browser-grid input[type=checkbox]').first().check();
  await page.getByRole('button', { name: 'Exibir em lista' }).click();
  await expect(page.locator('.browser-scroll input[type=checkbox]').first()).toBeChecked();
});

test('link identifica e destaca apenas o vídeo solicitado', async ({ page }) => {
  await page.route('https://www.googleapis.com/youtube/v3/**', route => route.fulfill({ json: { items: [{ id: '7QU1nvuxaMA', snippet: { title: 'Like a Stone', channelTitle: 'Audioslave - Topic' }, contentDetails: { duration: 'PT4M' } }] } }));
  await page.goto('/#/settings/youtube');
  await page.getByLabel('Chave da YouTube Data API v3', { exact: true }).fill('test-key');
  await page.getByRole('button', { name: 'Usar chave nesta sessão' }).click();
  await page.goto('/#/karaokes');
  await page.getByLabel('Cole o link de um vídeo do YouTube').fill('https://youtu.be/7QU1nvuxaMA?si=exemplo');
  await page.getByRole('button', { name: 'Selecionar pelo link' }).click();
  await expect(page.locator('.browser-scroll .track-row')).toHaveCount(1);
  await expect(page.locator('.browser-scroll')).toContainText('Audioslave — Like a Stone');
  await expect(page.getByLabel('Selecionar Like a Stone')).toBeChecked();
});

test('artistas recentes e ações de notificações preservam as não lidas', async ({ page }) => {
  await page.addInitScript(() => {
    const track = { id: 'yt-7QU1nvuxaMA', youtubeVideoId: '7QU1nvuxaMA', title: 'Like a Stone', artist: 'Audioslave - Topic', source: 'youtube', category: 'YouTube', duration: 240 };
    localStorage.setItem('karaoke-library-v1', JSON.stringify({ state: { history: [{ id: 'recent', track, requestedBy: 'Pessoa', playedAt: new Date().toISOString() }], playlists: [], youtubeTracks: {}, youtubeRatings: {} }, version: 3 }));
    localStorage.setItem('karaoke-notifications-v1', JSON.stringify({ state: { notifications: [{ id: 'a', message: 'Uma lida', detail: '', createdAt: Date.now(), read: true }, { id: 'b', message: 'Uma não lida', detail: '', createdAt: Date.now(), read: false }] }, version: 0 }));
  });
  await page.goto('/#/karaokes');
  await expect(page.getByRole('button', { name: 'Audioslave', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Notificações/ }).click();
  await page.getByRole('button', { name: 'Excluir notificações lidas' }).click();
  await expect(page.getByText('Uma lida', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Uma não lida', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Marcar todas como lidas' }).click();
  await expect(page.getByRole('button', { name: 'Marcar todas como lidas' })).toBeDisabled();
});
