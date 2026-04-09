import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LiveAnnouncerProvider } from './components/LiveAnnouncer/LiveAnnouncer'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LiveAnnouncerProvider>
      <App />
    </LiveAnnouncerProvider>
  </StrictMode>,
)
