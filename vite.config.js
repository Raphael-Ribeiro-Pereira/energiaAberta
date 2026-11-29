import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import casaDemoApi from './server/casaDemo.js'
export default defineConfig({
  plugins: [react(), tailwindcss(), casaDemoApi()],
  build: { chunkSizeWarningLimit: 1500 }, // a biblioteca de gráficos é grande; o aviso não ajuda num protótipo
})
