import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App'
import './shared/lib/i18n'
import './index.css'
import './design-system/tokens.css'

async function enableMocking() {
  if (import.meta.env.VITE_ENABLE_MOCK_API !== 'true') return
  const { worker } = await import('./mocks/browser')
  return worker.start({ onUnhandledRequest: 'bypass' })
}

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
})
