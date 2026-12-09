import { MotionConfig } from 'framer-motion'
import App from './App'
import { PreferencesProvider } from './context/PreferencesProvider'
import type { Locale } from './i18n/ui'

export function Root({ locale, hydrating }: { locale: Locale; hydrating?: boolean }) {
  return (
    <PreferencesProvider locale={locale} hydrating={hydrating}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </PreferencesProvider>
  )
}
