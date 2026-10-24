import { defineConfig } from 'astro/config';

// Static multi-page site (PRD §15.1, D-05). Domain is a placeholder until LG-01.
export default defineConfig({
  site: 'https://example.invalid',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never' // keeps a strict CSP possible later (PRD §15.8)
  }
});
