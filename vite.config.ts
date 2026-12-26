import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    dts({
      include: ['src'],
      // CommonJS consumers need their own declarations: the package is `type: module`,
      // so TypeScript treats every `.d.ts` file as an ES module.
      afterBuild: async (emittedFiles) => {
        for (const file of emittedFiles.keys()) {
          if (!file.endsWith('.d.ts')) continue;
          const content = await readFile(file, 'utf8');
          await writeFile(file.replace(/\.d\.ts$/, '.d.cts'), content.replace(/(from '\.\/[^']+)\.js'/g, "$1.cjs'"));
        }
      },
    }),
  ],
  build: {
    target: 'es2020',
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    sourcemap: true,
  },
});
