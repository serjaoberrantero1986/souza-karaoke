export const studioStemLabels = { vocals: 'Voz', drums: 'Bateria', bass: 'Baixo', other: 'Outros instrumentos' } as const;
export type StudioStemKey = keyof typeof studioStemLabels;
export type StudioManifest = { status: 'completed'; source: string; durationSeconds?: number; instrumentStems?: Record<StudioStemKey, string>; stems?: Record<string, string> };
export type StudioProjectFiles = { manifest: StudioManifest; tracks: Array<{ key: string; label: string; file: File }> };
export type LyricsWord = { text: string; start_ms: number; end_ms: number; timing_source?: string };
export type LyricsLine = { text: string; start_ms: number; end_ms: number; words: LyricsWord[]; syllables?: LyricsWord[] };
export type PreparedPlayback = { lyrics: { format: 'word'; lines: LyricsLine[] }; tracks: Array<{ key: string; label: string; url: string }> };
export type ProcessedStudioProject = { status: 'completed'; reused?: boolean; lyricsStatus?: string; lyricsDiagnostic?: string; playable?: boolean; manifest: StudioManifest; tracks: Array<{ key: string; label: string; url: string }> };

function relativePath(file: File) {
  const path = file.webkitRelativePath || file.name;
  return path.includes('/') ? path.slice(path.indexOf('/') + 1).replaceAll('\\', '/') : path.replaceAll('\\', '/');
}

export async function readStudioProject(files: File[]): Promise<StudioProjectFiles> {
  const byPath = new Map(files.map(file => [relativePath(file), file]));
  const manifestFile = byPath.get('manifest.json');
  if (!manifestFile) throw new Error('Escolha a pasta de um projeto processado pelo AI Studio.');
  let manifest: Partial<StudioManifest>;
  try { manifest = JSON.parse(await manifestFile.text()) as Partial<StudioManifest>; }
  catch { throw new Error('O manifesto deste projeto não é válido.'); }
  if (manifest.status !== 'completed' || typeof manifest.source !== 'string') throw new Error('O projeto ainda não possui uma separação concluída.');
  const definitions = manifest.instrumentStems
    ? (Object.keys(studioStemLabels) as StudioStemKey[]).map(key => ({ key, label: studioStemLabels[key], path: manifest.instrumentStems?.[key] }))
    : ['Instrumental', 'Voz principal (candidata)', 'Coral (candidato)'].map(label => ({ key: label, label, path: manifest.stems?.[label] }));
  const tracks = definitions.map(({ key, label, path }) => {
    const file = typeof path === 'string' ? byPath.get(path.replaceAll('\\', '/')) : undefined;
    if (!file) throw new Error(`A faixa “${label}” não foi encontrada na pasta escolhida.`);
    return { key, label, file };
  });
  return { manifest: manifest as StudioManifest, tracks };
}
