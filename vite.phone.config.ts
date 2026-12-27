import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ root: 'phone', base: './', plugins: [react(), tailwindcss()], build: { outDir: '../dist-phone', emptyOutDir: true, chunkSizeWarningLimit: 900 } });
