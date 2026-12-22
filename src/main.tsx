import * as React from 'react'
import { createRoot } from 'react-dom/client'

const App = React.lazy(() =>
  new URLSearchParams(location.search).get('preview') === 'theme-config'
    ? import('./ThemeConfigDemo')
    : import('./App').then((module) => ({ default: module.App })),
)

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      <App />
    </React.Suspense>
  </React.StrictMode>,
)
