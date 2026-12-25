import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const about =
  'Crown Symbols, the icon library website of Crown Car Wash & Cafe. Search 135 interface icons in English or Arabic, choose outline or solid, weight, size and background, then copy or download the SVG or PNG. An icon browser like Google Material Symbols.'
const searchTag: Plugin = {
  name: 'claude-search-tag',
  transformIndexHtml: (html) => html.replace('</title>', `</title>\n    <meta name="claude:search" content="${about.replaceAll('&', '&amp;')}" />`),
}

// "vite build --mode claude" makes the private preview that runs inside Claude.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'claude' ? [searchTag] : [])],
  base: mode === 'claude' ? './' : '/',
  build: mode === 'claude' ? { outDir: 'dist-claude' } : {},
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
}))
