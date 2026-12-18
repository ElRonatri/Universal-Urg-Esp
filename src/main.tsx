import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { sembrarEjemplos } from './plantillas/repositorio'

void sembrarEjemplos()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
