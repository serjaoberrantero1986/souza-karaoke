import { describe, expect, it } from 'vitest';
import { displayTrack, preparationLabel, retryUsesLightColor } from '../src/lib/trackPresentation';
import { trackFromYoutubeLink } from '../src/services/youtube/catalog';

describe('apresentação de músicas e preparação', () => {
  it('oculta Topic apenas na exibição e preserva os dados originais', () => {
    const track = { ...trackFromYoutubeLink('M7lc1UVf-VE'), artist: 'Pearl Jam - Topic', title: 'Even Flow' };
    expect(displayTrack(track)).toBe('Pearl Jam — Even Flow');
    expect(track.artist).toBe('Pearl Jam - Topic');
  });
  it('mostra as etapas, falhas e conclusão de forma simples', () => {
    expect(preparationLabel({ status: 'processing', message: 'Baixando áudio: 20%' })).toBe('Etapa 1/3');
    expect(preparationLabel({ status: 'processing', message: 'Separando voz principal e coral...' })).toBe('Etapa 2/3');
    expect(preparationLabel({ status: 'processing', message: 'Sincronizando palavras da letra...' })).toBe('Etapa 3/3');
    expect(preparationLabel({ status: 'processing', message: 'Sincronizando sílabas da letra...' })).toBe('Etapa 3/3');
    expect(preparationLabel({ status: 'failed', message: 'erro técnico' })).toBe('Não foi possível preparar a música');
    expect(preparationLabel({ status: 'audio-ready', message: '', playable: true })).toBe('Música pronta para cantar');
  });
  it('troca o vermelho de nova tentativa por branco em temas vermelhos', () => {
    expect(retryUsesLightColor('#ff0000')).toBe(true);
    expect(retryUsesLightColor('#ff3300')).toBe(true);
    expect(retryUsesLightColor('#66ff00')).toBe(false);
  });
});
