import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'

const steps = [
  { label: 'Add Sonarr or Radarr', hint: 'Index your TV series, movies, and upcoming schedule' },
  { label: 'Connect a download client', hint: 'Monitor and control SABnzbd, qBittorrent, or Transmission' },
  { label: 'Optional: Connect Seerr or Tautulli', hint: 'Manage household requests and live streams' },
]

export function OnboardingHome() {
  return (
    <section className="panel mx-auto max-w-xl space-y-6 rounded-[var(--radius-2xl)] p-6 sm:p-8">
      <div>
        <p className="text-xs font-medium text-[var(--color-primary)]">Getting started</p>
        <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
          Connect your media stack
        </h1>
        <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--color-muted-foreground)]">
          Dasharr stays empty until you connect a service. API keys and credentials are stored on
          your server and never exposed to the browser.
        </p>
      </div>
      <ol className="divide-y divide-[var(--color-hairline)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-muted)]/60">
        {steps.map((step, index) => (
          <li key={step.label} className="flex items-start gap-3.5 px-4 py-3.5 text-sm">
            <span className="tabular flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-xs font-bold text-[var(--color-on-primary)]">
              {index + 1}
            </span>
            <div>
              <p className="font-semibold tracking-tight text-[var(--color-foreground)]">
                {step.label}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">{step.hint}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link to="/settings?focus=services" className="block">
        <Button className="w-full">Add your first service</Button>
      </Link>
    </section>
  )
}
