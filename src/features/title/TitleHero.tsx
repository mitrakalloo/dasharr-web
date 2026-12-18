import { Link } from 'react-router-dom'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { ArrowUpRight, ExternalLink, Star } from 'lucide-react'

import { PosterThumb } from '@/components/ui/PosterThumb'
import type { DemoTitle } from '@/data/demoTitles'
import { serviceAccent } from '@/lib/serviceColors'
import { useConfigStore } from '@/stores/configStore'
import { effectiveServiceUrl } from '@/types/config'

interface TitleHeroProps {
  title: DemoTitle
  scrollY: MotionValue<number>
}

export function TitleHero({ title, scrollY }: TitleHeroProps) {
  const accent = serviceAccent(title.service)
  const service = useConfigStore((state) =>
    state.services.find((entry) => entry.enabled && entry.type === title.service),
  )

  const backdropY = useTransform(scrollY, [0, 280], [0, 72])
  const backdropOpacity = useTransform(scrollY, [0, 220], [1, 0.3])
  const posterY = useTransform(scrollY, [0, 200], [0, 20])
  const posterOpacity = useTransform(scrollY, [0, 180], [1, 0.55])

  const nativeUrl = service
    ? (() => {
        const base = effectiveServiceUrl(service).replace(/\/+$/, '')
        if (title.service === 'sonarr' && title.titleSlug) return `${base}/series/${title.titleSlug}`
        if (title.service === 'radarr' && (title.tmdbId || title.titleSlug)) {
          return `${base}/movie/${title.titleSlug || title.tmdbId}`
        }
        return base
      })()
    : undefined

  const imdbUrl = title.imdbId ? `https://www.imdb.com/title/${title.imdbId}` : undefined
  const tmdbUrl = title.tmdbId
    ? `https://www.themoviedb.org/${title.kind === 'movie' ? 'movie' : 'tv'}/${title.tmdbId}`
    : undefined
  const tvdbUrl = title.tvdbId
    ? `https://thetvdb.com/dereferrer/series/${title.tvdbId}`
    : undefined

  const externalLinks = [
    nativeUrl ? { label: `Open in ${service?.name || title.service}`, href: nativeUrl } : null,
    imdbUrl ? { label: 'IMDb', href: imdbUrl } : null,
    tmdbUrl ? { label: 'TMDb', href: tmdbUrl } : null,
    tvdbUrl ? { label: 'TVDB', href: tvdbUrl } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>

  return (
    <div className="relative -mt-14 overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-card)]">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-top will-change-transform"
        style={{
          y: backdropY,
          opacity: backdropOpacity,
          background: `linear-gradient(125deg, color-mix(in srgb, ${accent} 14%, var(--color-card)) 0%, var(--color-card) 58%, var(--color-background) 100%)`,
        }}
      />

      <div className="relative mx-auto max-w-[var(--content-max)] px-4 pb-7 pt-[calc(60px+max(12px,env(safe-area-inset-top,0px)))] sm:px-6 lg:px-8">
        <div className="flex items-end gap-5 sm:gap-7">
          <motion.div style={{ y: posterY, opacity: posterOpacity }} className="shrink-0">
            <PosterThumb
              src={title.poster}
              label={title.title}
              accent={accent}
              className="h-42 w-[112px] rounded-[var(--radius-md)] shadow-[var(--elevation-lg)] sm:h-52 sm:w-[138px]"
            />
          </motion.div>
          <div className="min-w-0 flex-1 pb-0.5">
            <Link
              to={service ? `/service/${service.id}` : `/library?service=${title.service}`}
              className="inline-flex items-center gap-1 text-xs font-semibold capitalize hover:underline"
              style={{ color: accent }}
            >
              <span>
                {title.service} {title.kind}
              </span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            <h1 className="font-display mt-1 text-2xl font-bold leading-tight tracking-tight text-[var(--color-foreground)] sm:text-4xl">
              {title.title}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--color-muted-foreground)] tabular">
              {title.year ? <span>{title.year}</span> : null}
              <span>{title.runtime}</span>
              {title.rating > 0 ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-foreground)]">
                  <Star className="size-3.5 fill-[var(--color-primary)] text-[var(--color-primary)]" aria-hidden="true" />
                  {title.rating.toFixed(1)}
                </span>
              ) : null}
            </div>
            {title.genres.length > 0 || title.network ? (
              <p className="mt-1.5 text-xs text-[var(--color-muted-foreground)]">
                {[...title.genres, ...(title.network ? [title.network] : [])].join('  /  ')}
              </p>
            ) : null}
            {externalLinks.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {externalLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 text-xs font-medium text-[var(--color-muted-foreground)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
                  >
                    {link.label}
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
