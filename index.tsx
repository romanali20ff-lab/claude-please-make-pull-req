import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './src/App'
import { AuthProvider } from './src/contexts/AuthContext'
import { ThemeProvider } from './src/contexts/ThemeContext'
import { NotificationProvider } from './src/contexts/NotificationContext'
import ErrorBoundary from './src/components/ErrorBoundary'
import './src/index.css'

window.addEventListener('vite:preloadError', () => {
  const key = 'yourpage_reloaded_after_preload_error'
  if (sessionStorage.getItem(key)) return
  sessionStorage.setItem(key, '1')
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <NotificationProvider>
              <App />
            </NotificationProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)

setTimeout(() => sessionStorage.removeItem('yourpage_reloaded_after_preload_error'), 5000)
