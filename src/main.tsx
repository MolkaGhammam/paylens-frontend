import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n'
import './tokens.css'
import './base.css'
import './ui.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
