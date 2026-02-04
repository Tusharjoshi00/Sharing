import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// ✅ CRITICAL: Import storage helper FIRST to override localStorage methods
import './utils/storage.js';
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
