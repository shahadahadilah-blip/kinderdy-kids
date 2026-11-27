import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './lib/devSeed'
import './index.css'
import './styles/parental.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
