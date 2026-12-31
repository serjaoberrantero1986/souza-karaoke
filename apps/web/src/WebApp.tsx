import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Headphones, Music2, Trash2, Upload } from 'lucide-react';
import { displayTrack } from '@karaoke/shared';
import { Button, EmptyState } from '@karaoke/ui';

type LocalSong = { id: string; name: string; url: string };
const supportedAudio = /\.(mp3|wav|ogg|m4a|flac)$/i;

function titleFromFile(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '');
  const separator = /\s+[-–—]\s+/.exec(base);
  if (!separator || separator.index === undefined) return base;
  const artist = base.slice(0, separator.index).trim();
  const title = base.slice(separator.index + separator[0].length).trim();
  return artist && title ? displayTrack({ artist, title }) : base;
}

export function WebApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const input = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());
  const [songs, setSongs] = useState<LocalSong[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const selected = songs.find(song => song.id === selectedId);

  useEffect(() => () => {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current.clear();
  }, []);

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const valid = Array.from(files).filter(file => supportedAudio.test(file.name));
    const added = valid.map(file => {
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      return { id: crypto.randomUUID(), name: titleFromFile(file.name), url };
    });
    if (added.length) {
      setSongs(current => [...current, ...added]);
      setSelectedId(current => current ?? added[0].id);
      setMessage(`${added.length} música(s) adicionada(s) nesta sessão.`);
      navigate('/musicas');
    } else setMessage('Escolha um arquivo MP3, WAV, OGG, M4A ou FLAC.');
  }

  function removeSong(id: string) {
    const song = songs.find(item => item.id === id);
    if (!song) return;
    setSongs(current => current.filter(item => item.id !== id));
    if (selectedId === id) setSelectedId(songs.find(item => item.id !== id)?.id ?? null);
    URL.revokeObjectURL(song.url);
    urls.current.delete(song.url);
    setMessage('Música removida desta sessão.');
  }

  return <div className="web-app">
    <header className="web-header">
      <button className="web-brand" onClick={() => navigate('/')} aria-label="Início do DoRéMiFode"><Music2 aria-hidden="true" size={30} /><span>DoRéMiFode</span></button>
      <nav aria-label="Navegação principal">
        <Button className={location.pathname === '/' ? 'selected' : ''} onClick={() => navigate('/')}>Início</Button>
        <Button className={location.pathname === '/musicas' ? 'selected' : ''} onClick={() => navigate('/musicas')}>Músicas</Button>
      </nav>
    </header>
    <main className="web-main">
      <Routes>
        <Route path="/" element={<section className="welcome-card"><div className="welcome-icon"><Headphones size={42} aria-hidden="true" /></div><h1>Vamos cantar?</h1><p>Escolha uma música deste dispositivo para ouvir. Seus arquivos permanecem no navegador durante esta sessão.</p><Button primary onClick={() => input.current?.click()}><Upload size={18} aria-hidden="true" /> Escolher música</Button></section>} />
        <Route path="/musicas" element={<section className="library-card"><div className="section-heading"><div><h1>Músicas</h1><p>Arquivos escolhidos neste dispositivo</p></div><Button primary onClick={() => input.current?.click()}><Upload size={18} aria-hidden="true" /> Adicionar arquivos</Button></div>
          {songs.length ? <div className="library-layout"><div className="song-list" aria-label="Músicas desta sessão">{songs.map(song => <div className={`song-row ${song.id === selectedId ? 'selected' : ''}`} key={song.id}><Button className="song-choice" onClick={() => setSelectedId(song.id)} aria-current={song.id === selectedId ? 'true' : undefined}>{song.name}</Button><Button className="remove-song" aria-label={`Remover ${song.name}`} onClick={() => removeSong(song.id)}><Trash2 size={17} aria-hidden="true" /></Button></div>)}</div><div className="player-card"><h2>Tocando agora</h2><p>{selected?.name ?? 'Selecione uma música'}</p>{selected && <audio key={selected.id} src={selected.url} controls preload="metadata" aria-label={`Reproduzir ${selected.name}`} />}</div></div>
            : <EmptyState title="Nenhuma música escolhida" description="Adicione um áudio para ouvir neste navegador."><Button onClick={() => input.current?.click()}>Escolher arquivo</Button></EmptyState>}
        </section>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <input ref={input} className="visually-hidden" type="file" accept=".mp3,.wav,.ogg,.m4a,.flac,audio/*" multiple aria-label="Escolher arquivos de áudio" onChange={event => { addFiles(event.currentTarget.files); event.currentTarget.value = ''; }} />
      {message && <p className="web-message" role="status">{message}</p>}
    </main>
    <footer className="web-footer">DoRéMiFode · Seus arquivos permanecem neste dispositivo.</footer>
  </div>;
}
