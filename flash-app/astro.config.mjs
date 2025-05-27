// @ts-check
import { defineConfig, envField } from 'astro/config';
import React from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [
    React(),
    tailwind({
      configFile: '../package/styles/tailwind-flash.config.js',
    }),
  ],
  site: 'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/Style%20Library/home',
  build: {
    assetsPrefix:
      'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/Style%20Library/home',
  },
  env: {
    schema: {
      SITE_URL: envField.string({
        context: 'client',
        access: 'public',
        default: '/',
      }),
      TALK_URL: envField.string({
        context: 'client',
        access: 'public',
        default: '/',
      }),
      ENCRYPTION_KEY: envField.string({
        context: 'client',
        access: 'public',
        default: '/',
      }),
    },
  },
  devToolbar: {
    enabled: false,
  },
});
