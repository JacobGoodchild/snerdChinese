import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/snerdChinese/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        print: resolve(__dirname, 'print/index.html'),
        sheet: resolve(__dirname, 'print/sheet.html'),
      },
    },
  },
});
