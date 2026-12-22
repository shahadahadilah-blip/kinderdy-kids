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

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error: unknown) => {
      console.warn('KINDERDY offline setup failed', error)
    })
  })
}
