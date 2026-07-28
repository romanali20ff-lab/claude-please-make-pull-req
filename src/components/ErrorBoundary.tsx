import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

/**
 * Last-resort safety net. Without this, an uncaught error anywhere in the
 * component tree unmounts the whole app and leaves only the black
 * (bg-base-950) page background visible, with no clue why.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error('Uncaught error rendering the app:', error, info.componentStack)
    const isStaleChunk = /dynamically imported module|Failed to fetch dynamically imported module|Loading chunk/i.test(error.message)
    if (isStaleChunk) {
      const key = 'yourpage_reloaded_after_preload_error'
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1')
        window.location.reload()
      }
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-base-950 text-white flex items-center justify-center px-6">
          <div className="max-w-md text-center">
            <img src="/logo.png" alt="yourpage" className="h-14 w-14 mx-auto mb-6 opacity-90" />
            <h1 className="font-display text-xl font-semibold mb-2">Something went wrong</h1>
            <p className="text-sm text-white/50">{this.state.error.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-white/10 hover:bg-white/20 px-5 py-2.5 text-sm font-medium transition-colors"
            >
              Reload page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
