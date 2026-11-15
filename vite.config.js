import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Relative URLs support both an account-root site and /repository-name/.
// After choosing a repository, an explicit '/repository-name/' base also works.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        portfolio: fileURLToPath(new URL('./index.html', import.meta.url)),
        adiatelier: fileURLToPath(new URL('./projects/adiatelier.html', import.meta.url)),
        bobaPlanet: fileURLToPath(new URL('./projects/boba-planet.html', import.meta.url)),
        libraryLove: fileURLToPath(new URL('./projects/library-love.html', import.meta.url)),
        pandoraCreate: fileURLToPath(new URL('./projects/pandora-create.html', import.meta.url)),
      },
    },
  },
});
