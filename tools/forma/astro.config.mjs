import {defineConfig} from 'astro/config'
import tailwind from '@tailwindcss/vite'
import react from '@astrojs/react'
export default defineConfig({
 integrations:[react()],
 build:{assets:'static',inlineStylesheets:'always'},
 vite:{plugins:[tailwind()]}
})
