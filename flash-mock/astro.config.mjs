// @ts-check
import { defineConfig } from 'astro/config';
import React from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [
    React(),
    tailwind({
      configFile: '../package/styles/tailwind-flash.config.js',
    }),
  ],
  site: 'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/Style%20Library',
  build: {
    assetsPrefix:
      'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/Style%20Library',
  },
  devToolbar: {
    enabled: false,
  },
});
