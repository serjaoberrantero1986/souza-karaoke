import { platform } from '../../platform/electronBridge';
import { useState } from 'react';
import { BooleanSetting, ChoiceSetting, NumericSetting, SettingsRow } from '../../components/SettingsFields';
import { Button } from '../../components/ui';
import { useSettingsStore } from '../../stores/settingsStore';
import { useUiStore } from '../../stores/uiStore';

export function MusicSettings() {
  const [message, setMessage] = useState('');
  const { backgroundMusicSource, shuffleBackgroundMusic } = useSettingsStore(state => state.settings);
  const update = useSettingsStore(state => state.update);
  async function selectAudio() {
    if (!platform.desktop || backgroundMusicSource === 'library') return;
    try {
      if (!await platform.desktop.selectBackgroundMusic(backgroundMusicSource)) return;
      setMessage(backgroundMusicSource === 'folder' ? 'Pasta de áudio salva.' : 'Arquivo de áudio salvo.');
      window.dispatchEvent(new Event('background-music-source-changed'));
    } catch {
      useUiStore.getState().notifyEvent('Não foi possível salvar a fonte de música ambiente.', 'Tente selecionar o arquivo ou a pasta novamente.');
    }
  }

  return <>
    <h2>Música ambiente</h2>
    <BooleanSetting field="backgroundMusic" label="Tocar música ambiente quando o karaokê estiver parado"/>
    <NumericSetting field="backgroundVolume" label="Volume da música ambiente" min={0} max={100}/>
    <ChoiceSetting field="backgroundMusicSource" label="Fonte da música ambiente" options={[
      { value: 'file', label: 'Arquivo único' },
      { value: 'folder', label: 'Pasta de áudio' },
      { value: 'library', label: 'Biblioteca do DoRéMiFode' },
    ]}/>
    {backgroundMusicSource === 'library'
      ? <p className="settings-note">Usa as faixas instrumentais da biblioteca de músicas preparadas.</p>
      : <Button disabled={!platform.desktop} onClick={() => void selectAudio()}>
        {backgroundMusicSource === 'folder' ? 'Escolher pasta de áudio' : 'Escolher arquivo de áudio'}
      </Button>}
    <SettingsRow label="Reprodução aleatória" description="Desmarque para tocar em ordem sequencial.">
      <input type="checkbox" aria-label="Reprodução aleatória" disabled={backgroundMusicSource === 'file'}
        checked={shuffleBackgroundMusic} onChange={event => update('shuffleBackgroundMusic', event.target.checked)}/>
    </SettingsRow>
    <p className="settings-note" role="status">{message || 'A música pausa automaticamente durante uma apresentação.'}</p>
  </>;
}
