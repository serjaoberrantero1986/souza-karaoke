// Executado somente no controle temporário do ensaio W04.
(() => {
  history.replaceState(null, '', location.pathname);
  const bar = document.createElement('div');
  bar.style.cssText = 'position:sticky;top:0;z-index:9999;background:#17152a;color:white;padding:8px;text-align:center;font:16px monospace';
  document.body.prepend(bar);
  let best, touch, count = 0, label = '';
  const now = () => performance.now();
  const clock = () => Math.round(now() + best.offset);
  const stamp = t => new Date(t).toISOString().slice(11,23);
  setInterval(() => {
    if (best && now() - best.at > 15000) best = null;
    bar.textContent = best ? stamp(clock()) + ' UTC · ' + label : 'Sincronizando com o PC…';
  }, 40);
  document.addEventListener('pointerdown', e => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    touch = null;
    if (!best || !['resume','pause'].includes(action)) return;
    touch = {action, time:clock(), rtt:Math.ceil(best.rtt)};
    label = '#' + (++count) + ' ' + stamp(touch.time);
  }, true);
  const send = window.fetch.bind(window);
  window.fetch = async (url, options) => {
    if (url !== '/api') return send(url, options);
    const data = JSON.parse(options.body);
    if (touch && data.action === touch.action) {
      data.query = JSON.stringify([count,touch.time,touch.rtt]);
      options = {...options, body:JSON.stringify(data)};
      touch = null;
    }
    const before = now();
    const response = await send(url, options);
    const after = now(), server = Number(response.headers.get('X-W04-Time'));
    if (response.ok && server && ['state','theme'].includes(data.action)) {
      const rtt = after - before;
      if (!best || after-best.at > 10000 || rtt < best.rtt)
        best = {at:after, rtt, offset:server-(before+after)/2};
    }
    return response;
  };
})();
