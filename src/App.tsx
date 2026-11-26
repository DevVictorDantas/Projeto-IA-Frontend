import { BrowserRouter } from 'react-router-dom'
import { Rotas } from './Rotas'
import { SessaoProvider } from './sessao/SessaoProvider'

export default function App() {
  return (
    <SessaoProvider>
      <BrowserRouter>
        <Rotas />
      </BrowserRouter>
    </SessaoProvider>
  )
}
