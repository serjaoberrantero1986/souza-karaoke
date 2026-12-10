import { welcomeStyle } from '../../lib/identity';
import { useRef, useState } from 'react';
import { Button } from '../../components/ui';
import { SettingsRow } from '../../components/SettingsFields';
import { BrandLogo } from '../../components/AppShell';
import { useThemeStore } from '../../stores/themeStore';
import { useUiStore } from '../../stores/uiStore';
const colorOptions = ['#ff8800', '#e84c4c', '#ff4d94', '#8047ff', '#388bfd', '#19c3ca', '#27bd62', '#e5ca25'];
const storedImageLimit = 2_000_000;
const logoFileLimit = 50_000_000;

async function prepareLogo(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas indisponível');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob && blob.size <= storedImageLimit) resolve(blob);
        else reject(new Error('Não foi possível reduzir o logotipo'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ThemeSettings() {
  const { theme, update, reset } = useThemeStore(); const logo = useRef<HTMLInputElement>(null); const background = useRef<HTMLInputElement>(null); const [message, setMessage] = useState('');
  const notifyEvent = useUiStore(state => state.notifyEvent);
  async function load(file: File | undefined, field: 'logoUrl' | 'backgroundImageUrl') {
    if (!file) return;
    const isLogo = field === 'logoUrl';
    const limit = isLogo ? logoFileLimit : storedImageLimit;
    function reportFailure(summary: string, detail: string) {
      setMessage(detail);
      if (isLogo) notifyEvent(summary, detail);
    }
    if (file.size > limit) {
      reportFailure('O logotipo ultrapassa o limite de 50 MB.',
        `Escolha uma imagem de até ${limit / 1_000_000} MB.`);
      return;
    }
    if (!file.type.startsWith('image/')) {
      reportFailure('Formato de logotipo inválido.', 'Escolha uma imagem PNG, JPEG, WebP ou SVG.');
      return;
    }
    try {
      const image = isLogo && file.size > storedImageLimit ? await prepareLogo(file) : file;
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(image);
      });
      update({ [field]: dataUrl });
      setMessage('Imagem salva neste computador.');
    } catch {
      reportFailure('Não foi possível carregar ou salvar o logotipo.',
        'Confira se a imagem abre normalmente e tente enviar o arquivo novamente.');
    }
  }
  return <><h2>Identidade visual</h2><input hidden ref={logo} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={event => load(event.target.files?.[0], 'logoUrl')}/><input hidden ref={background} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={event => load(event.target.files?.[0], 'backgroundImageUrl')}/><SettingsRow label="Logotipo" description={theme.logoUrl ? 'Imagem personalizada salva' : 'Marca padrão do aplicativo'}><Button onClick={() => logo.current?.click()}>Escolher imagem</Button>{theme.logoUrl && <Button onClick={() => update({ logoUrl: undefined })}>Remover</Button>}</SettingsRow><SettingsRow label="Imagem de fundo" description={theme.backgroundImageUrl ? 'Imagem personalizada salva' : 'Fundo padrão'}><Button onClick={() => background.current?.click()}>Escolher imagem</Button>{theme.backgroundImageUrl && <Button onClick={() => update({ backgroundImageUrl: undefined })}>Remover</Button>}</SettingsRow><SettingsRow label="Cor principal"><input aria-label="Cor principal" type="color" value={theme.accentColor} onChange={event => update({ accentColor: event.target.value })}/></SettingsRow><div className="swatches">{colorOptions.map(color => <button key={color} className="swatch" style={{ backgroundColor: color }} aria-label={`Cor ${color}`} aria-pressed={theme.accentColor === color} onClick={() => update({ accentColor: color })}/>)}</div><h3>Fundo da mensagem inicial</h3><SettingsRow label="Estilo"><select aria-label="Estilo do fundo da mensagem" value={theme.messageGradient ? 'gradient' : 'solid'} onChange={event => update({ messageGradient: event.target.value === 'gradient' })}><option value="solid">Cor sólida</option><option value="gradient">Degradê</option></select></SettingsRow>{([{ field: 'messageColor', label: 'Cor do fundo', fallback: '#111827' }, ...(theme.messageGradient ? [{ field: 'messageColorEnd', label: 'Segunda cor', fallback: '#312e81' }] : []), { field: 'messageText', label: 'Cor do texto', fallback: '#ffffff' }] as const).map(item => <SettingsRow key={item.field} label={item.label}><input aria-label={item.label} type="color" value={theme[item.field as 'messageColor'] || item.fallback} onChange={event => update({ [item.field]: event.target.value })}/></SettingsRow>)}<SettingsRow label="Opacidade"><input aria-label="Opacidade da mensagem" type="range" min="0" max="100" value={theme.messageOpacity ?? 85} onChange={event => update({ messageOpacity: Number(event.target.value) })}/><span>{theme.messageOpacity ?? 85}%</span></SettingsRow><div className="welcome-preview" style={welcomeStyle(theme)}><h2>Vamos cantar?</h2><p>Escolha uma música no computador ou leia o QR pelo celular</p></div><Button onClick={reset}>Restaurar identidade visual</Button><div className="theme-preview" style={{ backgroundImage: theme.backgroundImageUrl ? `url(${theme.backgroundImageUrl})` : undefined }}><BrandLogo/><h2>Vamos cantar?</h2><Button primary>Cor principal</Button></div><p role="status" className="settings-note">{message}</p></>;
}
