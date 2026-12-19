import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './lib/devSeed'
import './index.css'
import './styles/parental.css'
import { UpdateGate } from './components/UpdateGate'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UpdateGate />
  </StrictMode>,
)
