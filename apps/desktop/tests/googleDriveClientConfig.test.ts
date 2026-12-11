import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { readDriveClientConfig } = require('../electron/google-drive-client-config.cjs') as { readDriveClientConfig: (options: { root: string; configFile?: string }) => Promise<{ clientId: string; clientSecret: string }> };

describe('configuração do cliente Google', () => {
  it('lê automaticamente uma credencial desktop fora do projeto', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-client-'));
    try {
      const project = join(root, 'projeto'); const secret = join(root, 'secret'); await mkdir(project); await mkdir(secret);
      await writeFile(join(secret, 'cliente.json'), JSON.stringify({ installed: { client_id: 'teste.apps.googleusercontent.com', client_secret: 'segredo-teste' } }));
      expect(await readDriveClientConfig({ root: project, configFile: '' })).toEqual({ clientId: 'teste.apps.googleusercontent.com', clientSecret: 'segredo-teste' });
      await writeFile(join(secret, 'outro.json'), '{}');
      await expect(readDriveClientConfig({ root: project, configFile: '' })).rejects.toThrow('não foi configurada');
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('recusa um cliente web', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-client-'));
    try {
      const file = join(root, 'web.json'); await writeFile(file, JSON.stringify({ web: { client_id: 'teste.apps.googleusercontent.com' } }));
      await expect(readDriveClientConfig({ root, configFile: file })).rejects.toThrow('não foi configurada');
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it('aceita o identificador público empacotado sem segredo da conta', async () => {
    const root = await mkdtemp(join(tmpdir(), 'karaoke-client-public-'));
    try {
      const file = join(root, 'google-oauth.json');
      await writeFile(file, JSON.stringify({ installed: { client_id: 'teste.apps.googleusercontent.com' } }));
      expect(await readDriveClientConfig({ root, configFile: file })).toEqual({ clientId: 'teste.apps.googleusercontent.com', clientSecret: '' });
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
