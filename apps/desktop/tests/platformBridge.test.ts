import { afterEach, describe, expect, it, vi } from 'vitest';
import { platform } from '../src/platform/electronBridge';

afterEach(() => vi.unstubAllGlobals());

describe('limite da ponte nativa', () => {
  it('não exige a janela do Electron em contexto de servidor', () => {
    expect(platform.desktop).toBeUndefined();
  });

  it('lê a ponte no momento de uso, inclusive após ela surgir', () => {
    vi.stubGlobal('window', {});
    expect(platform.desktop).toBeUndefined();
    const desktop = { quit: vi.fn() };
    vi.stubGlobal('window', { desktop });
    expect(platform.desktop).toBe(desktop);
    vi.stubGlobal('window', {});
    expect(platform.desktop).toBeUndefined();
  });
});
