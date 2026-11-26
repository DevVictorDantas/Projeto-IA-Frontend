// Matchers de DOM da Testing Library (toBeInTheDocument, toHaveTextContent...) no Vitest.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Sem `globals: true` no Vitest, a Testing Library não desmonta sozinha entre os testes.
afterEach(() => {
  cleanup()
  try {
    sessionStorage.clear()
    localStorage.clear()
  } catch {
    // ambiente sem storage
  }
})
