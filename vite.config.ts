import { defineConfig } from 'vite';
// Static build; private previews only (no public deployment — AGENTS.md).
export default defineConfig({ server: { host: '127.0.0.1', port: 5173 }, preview: { host: '127.0.0.1', port: 4173 } });
