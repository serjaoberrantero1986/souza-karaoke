import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { authorizeDrive } = require('../electron/google-drive-auth.cjs') as { authorizeDrive: (options: { clientId: string; openExternal: (url: string) => Promise<void>; fetchImpl?: typeof fetch; timeoutMs?: number }) => Promise<{ accessToken: string; refreshToken: string }> };

describe('autorização do Google Drive', () => {
  it('usa PKCE, valida o estado e troca o código sem expor tokens ao navegador', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ access_token: 'teste', refresh_token: 'renovacao' }), { status: 200 }));
    const result = await authorizeDrive({ clientId: 'teste.apps.googleusercontent.com', fetchImpl, openExternal: async address => {
      const url = new URL(address);
      expect(url.searchParams.get('code_challenge_method')).toBe('S256');
      expect(url.searchParams.get('scope')).toBe('https://www.googleapis.com/auth/drive.file');
      const callback = new URL(url.searchParams.get('redirect_uri')!);
      const invalid = new URL(callback); invalid.searchParams.set('state', 'inválido'); invalid.searchParams.set('code', 'erro');
      expect((await fetch(invalid)).status).toBe(400);
      callback.searchParams.set('state', url.searchParams.get('state')!); callback.searchParams.set('code', 'codigo');
      const response = await fetch(callback); expect(await response.text()).not.toContain('codigo');
    } });
    expect(result).toMatchObject({ accessToken: 'teste', refreshToken: 'renovacao' });
    const body = fetchImpl.mock.calls[0][1].body as URLSearchParams;
    expect(body.get('code_verifier')).toBeTruthy();
  });
  it('recusa cliente inválido', async () => {
    await expect(authorizeDrive({ clientId: 'inválido', openExternal: async () => {} })).rejects.toThrow('cliente Google');
  });
});
