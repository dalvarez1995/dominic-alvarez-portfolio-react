import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import { Root } from './Root'
import { localeFromPath } from './i18n/routes'

const container = document.getElementById('root')!
// Production pages are prerendered (scripts/prerender.mjs): hydrate them. The dev server serves an empty root.
const hydrating = container.hasChildNodes()
const app = (
  <StrictMode>
    <Root locale={localeFromPath(window.location.pathname)} hydrating={hydrating} />
  </StrictMode>
)

if (hydrating) hydrateRoot(container, app)
else createRoot(container).render(app)

// Icon font (~300 KB of woff2) is decorative: load it after the first render so it does not compete
// with the text, the app bundle and the LCP paint. Icons sit in fixed-size boxes, so nothing shifts.
import('@fortawesome/fontawesome-free/css/all.min.css')
