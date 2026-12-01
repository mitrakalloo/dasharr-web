import { useEffect, useState } from 'react'
import { Toaster } from 'sonner'

import { AppRouter } from '@/app/AppRouter'
import { AccountGate } from '@/features/auth/AccountGate'
import { useQueueNotifications } from '@/hooks/useQueueNotifications'
import { useStateSync } from '@/hooks/useStateSync'
import { usePrefsStore } from '@/stores/prefsStore'

function PrefsEffects({ onResolvedTheme }: { onResolvedTheme: (theme: 'dark' | 'light') => void }) {
  const experience = usePrefsStore((state) => state.experience)
  const hydrated = usePrefsStore((state) => state.hydrated)
  useQueueNotifications()
  useStateSync(hydrated)

  useEffect(() => {
    if (!hydrated) return
    document.documentElement.dataset.density = experience.uiDensity
  }, [experience.uiDensity, hydrated])

  useEffect(() => {
    if (!hydrated) return
    const root = document.documentElement
    const preferLight = () => window.matchMedia('(prefers-color-scheme: light)').matches
    const apply = () => {
      const light =
        experience.themePreference === 'light' ||
        (experience.themePreference === 'system' && preferLight())
      const resolved = light ? 'light' : 'dark'
      root.dataset.theme = resolved
      root.style.colorScheme = resolved
      onResolvedTheme(resolved)
      const lightMeta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"][media*="light"]',
      )
      const darkMeta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"][media*="dark"]',
      )
      if (experience.themePreference === 'system') {
        if (lightMeta) lightMeta.content = '#f4f6fa'
        if (darkMeta) darkMeta.content = '#0b0e14'
      } else {
        const color = light ? '#f4f6fa' : '#0b0e14'
        if (lightMeta) lightMeta.content = color
        if (darkMeta) darkMeta.content = color
      }
    }
    apply()
    if (experience.themePreference !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: light)')
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [experience.themePreference, hydrated, onResolvedTheme])

  return null
}

export function App() {
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark')

  return (
    <>
      <AccountGate>
        <PrefsEffects onResolvedTheme={setResolvedTheme} />
        <AppRouter />
      </AccountGate>
      <Toaster
        theme={resolvedTheme}
        richColors
        position="bottom-right"
        mobileOffset={{
          bottom: 'calc(5.5rem + env(safe-area-inset-bottom, 0px))',
          top: 'calc(1rem + env(safe-area-inset-top, 0px))',
          left: 'max(1rem, env(safe-area-inset-left, 0px))',
          right: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
        toastOptions={{
          className:
            '!rounded-[var(--radius-lg)] !border !border-[var(--color-border)] !bg-[var(--color-card)] !text-[var(--color-foreground)] !shadow-[var(--elevation-float)] !backdrop-blur-xl',
        }}
      />
    </>
  )
}
