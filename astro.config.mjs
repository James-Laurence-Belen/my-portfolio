// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

// Dev server only: open a demo folder's index.html, as the live site does.
// (Project demos are ready-built files in public/demos/.)
const demoFolders = {
  name: 'demo-folders',
  /** @param {any} server */
  configureServer(server) {
    server.middlewares.use((/** @type {any} */ req, /** @type {any} */ _res, /** @type {() => void} */ next) => {
      req.url = req.url?.replace(/^(\/demos\/[^?]*\/)(?=\?|$)/, '$1index.html');
      next();
    });
  }
};

const host = /** @type {any} */ (globalThis).process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = host ? `https://${host}` : 'http://localhost:4321';

// https://astro.build/config
export default defineConfig({
  // The public address, used for the canonical link and share preview.
  // Vercel provides it while building.
  site: siteUrl,

  integrations: [react()],

  vite: {
    plugins: [tailwindcss(), demoFolders]
  },

  // Fonts are downloaded at build time and served from this site.
  // Each cssVariable is mapped to a Tailwind class in src/styles/global.css.
  fonts: [
    {
      // Logo and headings (Tailwind: font-display)
      provider: fontProviders.fontsource(),
      name: 'Climate Crisis',
      cssVariable: '--font-climate-crisis',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif']
    },
    {
      // Project and award titles (Tailwind: font-title)
      provider: fontProviders.fontsource(),
      name: 'BBH Bogle',
      cssVariable: '--font-bbh-bogle',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif']
    },
    {
      // Everything else, including the italic tech stack and award tracks (Tailwind: font-serif)
      provider: fontProviders.fontsource(),
      name: 'IBM Plex Serif',
      cssVariable: '--font-ibm-plex-serif',
      weights: [400],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['serif']
    }
  ]
});
