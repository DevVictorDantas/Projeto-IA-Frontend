/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 }, // mesma origem liberada no CORS da API (FRONTEND_ORIGENS)
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    env: { VITE_API_URL: 'http://127.0.0.1:1' }, // pedido atrasado de um teste nunca chega a uma API de verdade
  },
})
