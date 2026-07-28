import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import ErrorBoundary from '@/components/ErrorBoundary'
import './index.css'

// When a new deploy replaces /assets/* with newly-hashed filenames, any tab
// that still has the *previous* index.html open (or a CDN edge that served a
// cached one) will try to dynamically import a JS chunk that no longer
// exists — Vite fires `vite:preloadError` for this. Instead of showing the
// user an error page, reload once to fetch the current index.html and its
// correct asset references. The sessionStorage flag stops an infinite
// reload loop if the deploy is genuinely broken.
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
