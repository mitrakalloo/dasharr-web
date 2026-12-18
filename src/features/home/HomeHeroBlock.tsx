import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Film, SlidersHorizontal } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { useOverviewSections } from '@/features/overview/useOverviewSections'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { useDiscoverShelves } from '@/hooks/useDiscoverShelves'

interface HomeHeroBlockProps {
  name: string
  tagline?: string
  isDemo: boolean
}

export function HomeHeroBlock({ name, tagline, isDemo }: HomeHeroBlockProps) {
  const { has } = useConfiguredStack()
  const overview = useOverviewSections()
  const discover = useDiscoverShelves(!isDemo && has('seerr'))

  const posters = useMemo(() => {
    const urls: string[] = []
    for (const release of overview.upcoming) {
      if (release.poster) urls.push(release.poster)
    }
    for (const shelf of discover.shelves) {
      for (const item of shelf.items) {
        if (item.poster) urls.push(item.poster)
      }
    }
    return [...new Set(urls)].slice(0, 4)
  }, [discover.shelves, overview.upcoming])

  return (
    <section className="panel relative overflow-hidden rounded-[var(--radius-2xl)]">
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[var(--color-primary)]"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 items-center gap-6 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-muted-foreground)]">
            <span
              className="size-2 rounded-full bg-[var(--color-primary)]"
              aria-hidden="true"
            />
            <span>{isDemo ? 'Interactive demo desk' : 'Live home cinema stack'}</span>
          </div>

          <h1 className="font-display mt-2.5 text-3xl font-bold leading-[1.1] tracking-tight text-[var(--color-foreground)] sm:text-[2.25rem]">
            {name}
          </h1>

          <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-[var(--color-muted-foreground)]">
            {tagline?.trim() ||
              (isDemo
                ? 'Explore the interactive preview console, or connect your *arr stack and download clients in Settings.'
                : 'Live transfer telemetry, household requests, and upcoming releases across your media library.')}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link to="/search">
              <Button variant="primary" size="sm" className="min-h-10 px-4">
                <Compass className="size-4" aria-hidden="true" />
                <span>Find & request</span>
              </Button>
            </Link>
            <Link to={isDemo ? '/settings?focus=services' : '/edit-home'}>
              <Button variant="secondary" size="sm" className="min-h-10 px-3.5">
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                <span>{isDemo ? 'Connect services' : 'Edit widgets'}</span>
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          {posters.length > 0 ? (
            <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
              {posters.map((src, idx) => (
                <div
                  key={src}
                  className="aspect-[2/3] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-muted)] shadow-[var(--elevation-sm)]"
                  style={{
                    transform: idx % 2 === 1 ? 'translateY(6px)' : undefined,
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    className="size-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-36 items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border)] bg-[var(--color-muted)]/60">
              <div className="flex flex-col items-center gap-2 text-center text-xs text-[var(--color-muted-foreground)]">
                <Film className="size-5 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Upcoming posters appear here</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
