// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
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
