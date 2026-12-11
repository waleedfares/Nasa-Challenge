import { defineConfig } from 'vite'

export default defineConfig({
  css: {
    // Use plain CSS regardless of a containing repository's PostCSS config.
    postcss: { plugins: [] },
  },
})
