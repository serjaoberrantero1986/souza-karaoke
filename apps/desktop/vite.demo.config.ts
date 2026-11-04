import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ base: '/', plugins: [react(), { name: 'demo-entry', transformIndexHtml: html => html.replace('/src/main.tsx', '/src/demo/main.tsx').replace(/<title>.*?<\/title>/, '<title>DoRéMiFode — Demonstração</title>') }], build: { outDir: 'dist-demo' }, server: { host: '127.0.0.1', port: 5188, strictPort: true } });
