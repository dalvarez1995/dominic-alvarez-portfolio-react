import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The build-time prerender (scripts/prerender.mjs) imports the SSR bundle in Node.
  // CommonJS packages whose default export Node would hand over as a namespace object are bundled.
  ssr: { noExternal: ['react-country-flag'] },
})
