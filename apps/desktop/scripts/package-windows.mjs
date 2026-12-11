import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rm, unlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import path from 'node:path';

const desktop = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(desktop, '../..');
const data = path.join(root, '.studio-data');
const inputs = path.join(data, 'release-inputs');
const sourceEnvs = { studio: '.studio-venv312', lyrics: '.studio-venv-lyrics', syllables: '.studio-venv-syllables' };
const args = process.argv.slice(2);
const previous = args.find(arg => arg.startsWith('--use-stage='))?.slice('--use-stage='.length);
const resume = args.find(arg => arg.startsWith('--resume-stage='))?.slice('--resume-stage='.length);
const { readDriveClientConfig } = createRequire(import.meta.url)('../electron/google-drive-client-config.cjs');

function run(program, args, options = {}) {
  const result = spawnSync(program, args, { stdio: 'inherit', windowsHide: true, ...options });
  if (result.error || result.status !== 0) throw result.error || new Error(`${program} terminou com código ${result.status}.`);
}
async function checkFile(file, expectedHash, algorithm = 'sha256') {
  const contents = await readFile(file);
  if (createHash(algorithm).update(contents).digest('hex') !== expectedHash) throw new Error(`Verificação falhou: ${path.basename(file)}`);
}
async function copySafe(source, destination) {
  await cp(source, destination, { recursive: true, force: false, errorOnExist: true, filter: async item => {
    const base = path.basename(item).toLowerCase();
    if (base === '__pycache__' || base === '.git' || base.endsWith('.pyc') || base === '.env' || base === 'direct_url.json') return false;
    const stat = await lstat(item);
    if (stat.isSymbolicLink()) throw new Error(`Atalho não permitido nos recursos: ${base}`);
    return true;
  } });
}
async function stage(existing) {
  const zip = path.join(inputs, 'python-3.12.10-embed-amd64.zip');
  const deno = path.join(inputs, 'deno-x86_64-pc-windows-msvc.zip');
  const checksum = await readFile(path.join(inputs, 'deno-x86_64-pc-windows-msvc.zip.sha256sum'), 'utf8');
  const denoHash = /Hash\s*:\s*([a-f\d]{64})/i.exec(checksum)?.[1]?.toLowerCase();
  if (!denoHash) throw new Error('Resumo do Deno indisponível.');
  await checkFile(zip, 'fe8ef205f2e9c3ba44d0cf9954e1abd3', 'md5');
  await checkFile(deno, denoHash);
  const out = existing || await mkdtemp(path.join(data, 'release-stage-'));
  if (!existing) {
    await writeFile(path.join(out, '.doremifode-runtime-stage'), '1\n');
    await mkdir(path.join(out, 'tools'), { recursive: true });
    await copySafe(path.join(root, 'tools', 'studio'), path.join(out, 'tools', 'studio'));
    for (const [name, folder] of Object.entries(sourceEnvs)) {
      console.log(`Preparando mecanismo ${name}...`);
      const target = path.join(out, 'python', name);
      await mkdir(target, { recursive: true });
      run('tar.exe', ['-xf', zip, '-C', target]);
      await copySafe(path.join(root, folder, 'Lib', 'site-packages'), path.join(target, 'Lib', 'site-packages'));
      await writeFile(path.join(target, 'python312._pth'), 'python312.zip\n.\nLib/site-packages\n../../tools/studio\nimport site\n');
    }
  }
  for (const name of await readdir(path.join(inputs, 'ejs'))) await copySafe(path.join(inputs, 'ejs', name), path.join(out, 'python', 'studio', 'Lib', 'site-packages', name));
  const modelRoot = path.join(out, 'models');
  await mkdir(path.join(modelRoot, 'whisper'), { recursive: true });
  for (const name of ['UVR-MDX-NET-Inst_HQ_3.onnx', 'UVR_MDXNET_KARA_2.onnx', '955717e8-8726e21a.th', 'mdx_model_data.json', 'vr_model_data.json', 'download_checks.json']) await copySafe(path.join(data, 'models', name), path.join(modelRoot, name));
  await copySafe(path.join(data, 'models', 'whisper', 'base.pt'), path.join(modelRoot, 'whisper', 'base.pt'));
  await copySafe(path.join(data, 'syllable-runtime'), path.join(out, 'syllable'));
  const googleClient = await readDriveClientConfig({ root });
  await writeFile(path.join(out, 'google-oauth.json'), JSON.stringify({ installed: { client_id: googleClient.clientId } }));
  await mkdir(path.join(out, 'bin'), { recursive: true });
  await copySafe(path.join(data, 'bin', 'ffmpeg.exe'), path.join(out, 'bin', 'ffmpeg.exe'));
  run('tar.exe', ['-xf', deno, '-C', path.join(out, 'bin')]);
  for (const [name, modules] of [['studio', 'import torch, audio_separator, yt_dlp, soundfile'], ['lyrics', 'import torch, stable_whisper'], ['syllables', 'import torch, transformers, echora_kara']]) {
    console.log(`Verificando mecanismo ${name}...`);
    run(path.join(out, 'python', name, 'python.exe'), ['-c', modules], { cwd: out });
  }
  run(path.join(out, 'bin', 'deno.exe'), ['--version']);
  await writeFile(path.join(out, '.ready'), '1\n');
  return out;
}

async function cleanGeneratedPythonFiles(stageRoot) {
  const pythonRoot = path.join(stageRoot, 'python');
  async function visit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const item = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) throw new Error('Atalho inesperado no ambiente preparado.');
      if (entry.isDirectory()) await visit(item);
      else if (entry.isFile() && (entry.name.endsWith('.pyc') || entry.name === 'direct_url.json')) await unlink(item);
    }
  }
  await visit(pythonRoot);
}

let staged;
if (previous) {
  staged = path.resolve(previous);
  const relative = path.relative(data, staged);
  if (relative.startsWith('..') || path.isAbsolute(relative) || !path.basename(staged).startsWith('release-stage-') || !existsSync(path.join(staged, '.ready'))) throw new Error('Pasta de montagem inválida.');
} else if (resume) {
  const candidate = path.resolve(resume);
  const relative = path.relative(data, candidate);
  if (relative.startsWith('..') || path.isAbsolute(relative) || !path.basename(candidate).startsWith('release-stage-') || !existsSync(path.join(candidate, '.doremifode-runtime-stage')) || existsSync(path.join(candidate, '.ready')) || Object.keys(sourceEnvs).some(name => !existsSync(path.join(candidate, 'python', name, 'python312._pth')))) throw new Error('Pasta de retomada inválida.');
  staged = await stage(candidate);
} else staged = await stage();
console.log(`Recursos preparados: ${staged}`);
if (!args.includes('--stage-only')) {
  const oauth = JSON.parse(await readFile(path.join(staged, 'google-oauth.json'), 'utf8'));
  if (typeof oauth.installed?.client_id !== 'string' || !oauth.installed.client_id.endsWith('.apps.googleusercontent.com') || Object.keys(oauth.installed).some(key => key !== 'client_id')) throw new Error('Configuração Google portátil inválida.');
  const packageJson = JSON.parse(await readFile(path.join(desktop, 'package.json'), 'utf8'));
  const releaseRoot = path.join(desktop, 'release');
  await mkdir(releaseRoot, { recursive: true });
  const output = await mkdtemp(path.join(releaseRoot, 'completo-'));
  const config = { ...packageJson.build, directories: { ...packageJson.build.directories, output }, extraResources: [{ from: staged, to: 'karaoke-runtime', filter: ['**/*', '!**/.doremifode-runtime-stage', '!**/.ready'] }] };
  await cleanGeneratedPythonFiles(staged);
  if (config.win?.icon && !existsSync(path.resolve(desktop, config.win.icon))) {
    if (!existsSync(path.join(root, 'logo1.png'))) throw new Error('O arquivo de logotipo para o instalador não foi encontrado.');
    config.win.icon = '../../logo1.png';
  }
  run(process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm', ['build'], { cwd: desktop, shell: process.platform === 'win32' });
  const { build, Platform, Arch } = await import('electron-builder');
  // A pasta completa evita depender do instalador monolítico que falhou ao
  // empacotar o conjunto de modelos. A causa exata ainda requer investigação.
  await build({ projectDir: desktop, targets: Platform.WINDOWS.createTarget(['dir'], Arch.x64), config });
  console.log(`Aplicativo portátil completo: ${path.join(output, 'win-unpacked')}`);
  if (!previous) {
    const relative = path.relative(data, staged);
    if (!relative.startsWith('..') && !path.isAbsolute(relative) && path.basename(staged).startsWith('release-stage-') && existsSync(path.join(staged, '.doremifode-runtime-stage'))) await rm(staged, { recursive: true });
  }
}
