// @ts-check
import { defineConfig } from 'astro/config'
import React from '@astrojs/react'
import tailwind from '@astrojs/tailwind'

export default defineConfig({
    integrations: [
        React(),
        tailwind({
            configFile: '../package/styles/tailwind-flash.config.js',
        }),
    ],
    devToolbar: {
        enabled: false,
    },
})
