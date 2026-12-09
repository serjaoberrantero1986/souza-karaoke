import { beforeEach, describe, expect, it } from 'vitest';
import { useUiStore } from '../src/stores/uiStore';
import { usePlayerStore } from '../src/stores/playerStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { preparationDetail } from '../src/services/preparationQueue';

beforeEach(() => useUiStore.setState({ toast: '', notifications: [] }));
describe('notificações', () => {
  it('registra mensagens com detalhes e marca cada uma como lida', () => {
    useUiStore.getState().notifyEvent('Música preparada', 'Pronta para cantar.');
    const [item] = useUiStore.getState().notifications;
    expect(item.read).toBe(false);
    expect(item.detail).toBe('Pronta para cantar.');
    expect(useUiStore.getState().toast).toBe('Música preparada');
    useUiStore.getState().markRead(item.id);
    expect(useUiStore.getState().notifications[0].read).toBe(true);
  });
  it('limita o histórico a 100 mensagens', () => {
    for (let i = 0; i < 105; i++) useUiStore.getState().notifyEvent(`Mensagem ${i}`);
    expect(useUiStore.getState().notifications).toHaveLength(100);
    expect(useUiStore.getState().notifications[0].message).toBe('Mensagem 104');
  });
  it('marca todas como lidas e remove somente as lidas', () => {
    useUiStore.getState().notifyEvent('Primeira');
    useUiStore.getState().notifyEvent('Segunda');
    useUiStore.getState().markRead(useUiStore.getState().notifications[0].id);
    useUiStore.getState().clearRead();
    expect(useUiStore.getState().notifications.map(item => item.message)).toEqual(['Primeira']);
    useUiStore.getState().markAllRead();
    expect(useUiStore.getState().notifications.every(item => item.read)).toBe(true);
    useUiStore.getState().clearRead();
    expect(useUiStore.getState().notifications).toEqual([]);
  });
  it('diferencia ausência de letra e falha de sincronização sem expor detalhes internos', () => {
    expect(preparationDetail('lyrics-not-found')).toContain('Não foi encontrada');
    expect(preparationDetail('alignment-unavailable')).toContain('não está disponível');
    expect(preparationDetail('alignment-failed')).toContain('não foi concluída');
    expect(preparationDetail('desconhecido')).toContain('não foi concluída');
  });
  it('avisa apenas novo recorde válido que alcance o mínimo da sessão', () => {
    const original = useSettingsStore.getState().settings;
    try {
      useSettingsStore.setState({ settings: { ...original, photoMinimum: 80, photoEnabled: false, autoNext: false } });
      const score = (value: number, notice = '') => { usePlayerStore.setState({ status: 'scoring', requestedBy: 'Cantor', score: value, scoreTarget: value, scoreNotice: notice }); usePlayerStore.getState().advance(); };
      usePlayerStore.setState({ sessionBestScore: -1 });
      score(79); expect(useUiStore.getState().notifications).toHaveLength(0);
      score(90, 'Nenhuma avaliação recebida.'); expect(useUiStore.getState().notifications).toHaveLength(0);
      score(85); score(85); score(84); expect(useUiStore.getState().notifications).toHaveLength(1);
      score(91); expect(useUiStore.getState().notifications).toHaveLength(2);
    } finally { useSettingsStore.setState({ settings: original }); usePlayerStore.setState({ sessionBestScore: -1, status: 'idle' }); }
  });
});
