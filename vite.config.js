import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite: React + Tailwind. Sem backend: tudo roda no navegador.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1500 }, // a biblioteca de gráficos é grande; o aviso não ajuda num protótipo
})
