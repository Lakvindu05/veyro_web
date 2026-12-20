import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import type { ViteSSGOptions } from 'vite-ssg'

// Frappe serves veyro_web/public/ at /assets/veyro_web/
const FRAPPE_ASSETS_PATH = '/assets/veyro_web/frontend/'
const OUT_DIR = '../veyro_web/public/frontend'

// The bench the site's data comes from, while developing and at build time
const API = (process.env.VEYRO_API || 'http://127.0.0.1:8007').replace(/\/$/, '')
const SITE = process.env.VEYRO_SITE || 'veyro.localhost'

// Product and category pages to pre-render. The renderer serves an app shell for any page not
// built here, so a bench that's offline at build time just means fewer pre-rendered pages
async function fetchSlugs(): Promise<{ products: string[], categories: string[] }> {
  try {
    const response = await fetch(`${API}/api/method/shoe_store.api.catalogue.get_slugs`, {
      headers: { 'Accept': 'application/json', 'X-Frappe-Site-Name': SITE },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const { message } = await response.json() as { message?: { products?: string[], categories?: string[] } }
    return { products: message?.products ?? [], categories: message?.categories ?? [] }
  }
  catch (error) {
    console.warn(`[veyro] Couldn't fetch product slugs from ${API} (${(error as Error).message}); building without product pages`)
    return { products: [], categories: [] }
  }
}

const safeSlug = (slug: string) => /^[\w-]+$/.test(slug)

// The client template (index.html with the built scripts), kept for the app shell
let shellTemplate = ''

export default defineConfig(({ command }) => ({
  base: command === 'build' ? FRAPPE_ASSETS_PATH : '/',
  plugins: [
    vue(),
    tailwindcss(),
  ],
  define: {
    // Only read by the server render during `vite-ssg build`, to fetch catalogue data
    __VEYRO_API__: JSON.stringify(API),
    __VEYRO_SITE__: JSON.stringify(SITE),
  },
  build: {
    outDir: OUT_DIR,
    emptyOutDir: true,
  },
  ssgOptions: {
    async includedRoutes(paths) {
      const { products, categories } = await fetchSlugs()
      return [
        ...paths.filter(path => !path.includes(':')),
        ...products.filter(safeSlug).map(slug => `/products/${slug}`),
        ...categories.filter(safeSlug).map(slug => `/shop/${slug}`),
      ]
    },
    onBeforePageRender(_route, indexHTML) {
      shellTemplate ||= indexHTML
      return undefined
    },
    // An empty page that loads the app: the renderer sends it for products and categories
    // added since the last build, and the app renders them in the browser
    async onFinished() {
      const template = shellTemplate || await readFile(resolve(import.meta.dirname, OUT_DIR, 'index.html'), 'utf-8')
      await writeFile(resolve(import.meta.dirname, OUT_DIR, '_shell.html'), template, 'utf-8')
    },
  } satisfies ViteSSGOptions,
  server: {
    // Forward API calls and Frappe Files (product photos) to the bench during `npm run dev`
    proxy: {
      '/files': {
        target: 'http://127.0.0.1:8007',
        headers: { 'X-Frappe-Site-Name': 'veyro.localhost' },
      },
      '/api': {
        target: 'http://127.0.0.1:8007',
        headers: { 'X-Frappe-Site-Name': 'veyro.localhost' },
      },
    },
  },
}))
