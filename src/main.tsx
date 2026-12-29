/* Main entry point for the application - renders the root React component */
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { installSingleSession } from './lib/session'
import './main.css'

// Sessão única anti-rateio: header X-JV-Session em toda request + detecção de derrubada
installSingleSession()

// @skip-protected: Do not remove. Required for React rendering.
createRoot(document.getElementById('root')!).render(<App />)
