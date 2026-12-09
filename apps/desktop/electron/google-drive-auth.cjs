const http = require('node:http');
const crypto = require('node:crypto');

// Uses the system browser, a loopback callback and PKCE for a desktop client.
async function authorizeDrive({ clientId, clientSecret, openExternal, fetchImpl = fetch, timeoutMs = 120000 }) {
  if (typeof clientId !== 'string' || !clientId.endsWith('.apps.googleusercontent.com')) throw new Error('Configure o cliente Google para computador.');
  if (typeof openExternal !== 'function') throw new Error('Não foi possível abrir o navegador.');
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const state = crypto.randomBytes(32).toString('base64url');
  let server, timer;
  try {
    const code = await new Promise((resolve, reject) => {
      let settled = false;
      function finish(error, value) { if (settled) return; settled = true; if (error) reject(error); else resolve(value); }
      server = http.createServer((req, res) => {
        const url = new URL(req.url || '/', 'http://127.0.0.1');
        if (url.pathname !== '/callback' || url.searchParams.get('state') !== state) { res.writeHead(400).end('Solicitação inválida.'); return; }
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }).end('Pode fechar esta janela e retornar ao aplicativo.');
        if (url.searchParams.has('error')) finish(new Error('O acesso ao Google Drive não foi autorizado.'));
        else if (!url.searchParams.get('code')) finish(new Error('O Google não retornou a autorização.'));
        else finish(null, url.searchParams.get('code'));
      });
      server.once('error', () => finish(new Error('Não foi possível iniciar a conexão local para autorização.')));
      server.listen(0, '127.0.0.1', () => {
        const redirect = `http://127.0.0.1:${server.address().port}/callback`;
        const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
        for (const [key, value] of Object.entries({ client_id: clientId, redirect_uri: redirect, response_type: 'code', scope: 'https://www.googleapis.com/auth/drive.file', code_challenge: challenge, code_challenge_method: 'S256', state, access_type: 'offline', prompt: 'consent' })) url.searchParams.set(key, value);
        Promise.resolve().then(() => openExternal(url.toString())).catch(() => finish(new Error('Não foi possível abrir o navegador.')));
      });
      timer = setTimeout(() => finish(new Error('O tempo para autorizar o Google Drive terminou.')), timeoutMs);
    });
    const redirect = `http://127.0.0.1:${server.address().port}/callback`;
    const body = new URLSearchParams({ client_id: clientId, code, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: redirect });
    if (clientSecret) body.set('client_secret', clientSecret);
    const response = await fetchImpl('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Não foi possível concluir a autorização do Google Drive.');
    const result = await response.json();
    if (typeof result.access_token !== 'string') throw new Error('O Google não retornou uma autorização válida.');
    return { accessToken: result.access_token, refreshToken: typeof result.refresh_token === 'string' ? result.refresh_token : '', expiresIn: Number(result.expires_in) || 0 };
  } finally { clearTimeout(timer); if (server) server.close(); }
}

module.exports = { authorizeDrive };
