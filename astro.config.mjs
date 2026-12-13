// @ts-check
import { defineConfig } from 'astro/config';
import { loadAndValidate } from './src/lib/validate.mjs';

// Check the business data file first. If anything is missing, this stops
// the build (and the preview server) and lists every problem.
loadAndValidate();

export default defineConfig({
  // Where the site is published. Change these two lines when a site moves
  // to its own domain (then site becomes the domain and base becomes '/').
  site: 'https://mickrenton.github.io',
  base: '/renovator-sites',
  build: { inlineStylesheets: 'always' },
});
