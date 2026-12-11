const fs = require('node:fs/promises');

// Isolated transport: callers own authentication, selection and persistence.
async function uploadDriveFile({ token, file, name, parentId, fetchImpl = fetch, onProgress = () => {}, sessionUri = '', onSession = () => {}, throwIfCancelled = () => {}, cancelSignal }) {
  if (typeof token !== 'string' || !token || typeof name !== 'string' || !name || typeof parentId !== 'string' || !parentId) throw new Error('Dados de envio inválidos.');
  const handle = await fs.open(file, 'r');
  try {
    const initial = await handle.stat();
    if (!initial.isFile()) throw new Error('O arquivo do backup está indisponível.');
    if (initial.size === 0) {
      const boundary = `doremifode_${require('node:crypto').randomBytes(16).toString('hex')}`;
      const metadata = JSON.stringify({ name, parents: [parentId] });
      const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n\r\n--${boundary}--\r\n`;
      const response = await fetchImpl('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,sha256Checksum', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': `multipart/related; boundary=${boundary}` }, body, signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error('Não foi possível enviar um arquivo vazio ao Google Drive.');
      const data = await response.json(); const after = await handle.stat();
      if (typeof data.id !== 'string' || Number(data.size) !== 0 || after.size !== 0 || initial.mtimeMs !== after.mtimeMs) throw new Error('O arquivo vazio não foi confirmado ou mudou durante o envio.');
      onProgress(0, 0); return data;
    }
    let location = sessionUri;
    if (!location) {
      const url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,sha256Checksum';
      const start = await fetchImpl(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'application/octet-stream', 'X-Upload-Content-Length': String(initial.size) }, body: JSON.stringify({ name, parents: [parentId] }), signal: AbortSignal.timeout(30000) });
      if (!start.ok) throw new Error('Não foi possível iniciar o envio ao Google Drive.');
      location = start.headers.get('location');
    }
    let session;
    try { session = new URL(location); } catch { throw new Error('O Google Drive não retornou uma sessão de envio válida.'); }
    if (session.protocol !== 'https:' || session.hostname !== 'www.googleapis.com' || session.port || session.username || session.password || !session.pathname.startsWith('/upload/drive/v3/')) throw new Error('A sessão de envio do Google Drive é inválida.');
    await onSession(session.toString());
    const chunkSize = 8 * 1024 * 1024;
    let offset = 0; let retries = 0; let probe = !!sessionUri;
    do {
      throwIfCancelled();
      const length = Math.min(chunkSize, initial.size - offset);
      const buffer = Buffer.alloc(length);
      if (length) { const read = await handle.read(buffer, 0, length, offset); if (read.bytesRead !== length) throw new Error('O arquivo mudou durante o envio.'); }
      const range = initial.size ? `bytes ${offset}-${offset + length - 1}/${initial.size}` : 'bytes */0';
      let response;
      try { response = await fetchImpl(session, { method: 'PUT', headers: { 'Content-Length': String(probe ? 0 : length), 'Content-Range': probe ? `bytes */${initial.size}` : range }, body: probe ? undefined : buffer, redirect: 'manual', signal: cancelSignal ? AbortSignal.any([cancelSignal, AbortSignal.timeout(120000)]) : AbortSignal.timeout(120000) }); }
      catch { throwIfCancelled(); if (++retries > 3) throw new Error('O envio ao Google Drive foi interrompido.'); probe = true; continue; }
      if (response.status === 200 || response.status === 201) {
        const after = await handle.stat();
        if (initial.size !== after.size || initial.mtimeMs !== after.mtimeMs) throw new Error('O arquivo mudou durante o envio; o backup precisa ser verificado novamente.');
        const data = await response.json();
        if (typeof data.id !== 'string' || Number(data.size) !== initial.size) throw new Error('O Google Drive não confirmou o tamanho enviado.');
        onProgress(initial.size, initial.size);
        return data;
      }
      if (response.status >= 500 && ++retries <= 3) { probe = true; continue; }
      if (response.status !== 308) throw new Error(response.status === 404 ? 'A sessão de envio expirou. Inicie o backup novamente.' : 'O envio ao Google Drive foi interrompido.');
      const match = /^bytes=0-(\d+)$/.exec(response.headers.get('range') || '');
      const next = match ? Number(match[1]) + 1 : 0;
      if (!Number.isSafeInteger(next) || next < offset || next > initial.size || (!probe && next > offset + length)) throw new Error('O Google Drive não confirmou o progresso do envio.');
      if (!probe && next === offset && ++retries > 3) throw new Error('O Google Drive não confirmou o progresso do envio.');
      if (next > offset) retries = 0;
      offset = next; probe = false; onProgress(offset, initial.size);
    } while (offset < initial.size);
    throw new Error('O Google Drive não confirmou a conclusão do envio.');
  } finally { await handle.close(); }
}

module.exports = { uploadDriveFile };
