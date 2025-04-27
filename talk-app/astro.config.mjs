// @ts-check
import { defineConfig, envField } from 'astro/config'
import React from '@astrojs/react'
import tailwind from '@astrojs/tailwind'

export default defineConfig({
    integrations: [
        React(),
        tailwind({
            configFile: '../package/styles/tailwind-talk.config.js',
        }),
    ],
    devToolbar: {
        enabled: false,
    },
    env: {
        schema: {
            OPENAI_API_KEY: envField.string({
                context: 'client',
                access: 'public',
            }),
            GEMINI_API_KEY: envField.string({
                context: 'client',
                access: 'public',
            }),
        },
    },
})
