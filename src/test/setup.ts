// Matchers de DOM da Testing Library (toBeInTheDocument, toHaveTextContent...) no Vitest.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// O jsdom não tem object URLs (usados para mostrar a foto do objeto, RN79).
let urlsCriadas = 0
if (!URL.createObjectURL) URL.createObjectURL = () => `blob:teste/${++urlsCriadas}`
if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {}

// Sem `globals: true` no Vitest, a Testing Library não desmonta sozinha entre os testes.
afterEach(() => {
  cleanup()
  try {
    sessionStorage.clear()
    localStorage.clear()
  } catch {
    // ambiente sem storage
  }
  // Pedido atrasado de um teste já encerrado não pode chegar a um servidor de verdade (o próximo teste instala o seu fetch).
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('sem rede nos testes')))
})
