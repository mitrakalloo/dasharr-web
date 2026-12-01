import { ExternalLink, Plus, Star } from 'lucide-react'

import {
  AVAILABILITY_STYLE,
  type MediaAvailability,
} from '@/components/media/MediaPosterCard.constants'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PosterThumb } from '@/components/ui/PosterThumb'
import { cn } from '@/lib/cn'
import { serviceAccent } from '@/lib/serviceColors'

export type { MediaAvailability } from '@/components/media/MediaPosterCard.constants'

export interface MediaPosterCardProps {
  title: string
  year?: number | string
  mediaType: 'movie' | 'series' | 'tv' | 'album' | 'book'
  poster?: string
  rating?: number
  source: string
  availability?: MediaAvailability
  layout?: 'row' | 'poster'
  actionLabel?: string
  onOpen?: () => void
  onAction?: () => void
  className?: string
}

export function MediaPosterCard({
  title,
  year,
  mediaType,
  poster,
  rating,
  source,
  availability,
  layout = 'row',
  actionLabel,
  onOpen,
  onAction,
  className,
}: MediaPosterCardProps) {
  const accent = serviceAccent(source)
  const status = availability ? AVAILABILITY_STYLE[availability] : undefined
  const typeLabel = mediaType === 'tv' || mediaType === 'series' ? 'Series' : mediaType === 'movie' ? 'Movie' : mediaType

  if (layout === 'poster') {
    return (
      <button
        type="button"
        onClick={onOpen ?? onAction}
        className={cn(
          'group w-[122px] shrink-0 snap-start cursor-pointer text-left transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] active:scale-[0.97] sm:w-[138px] lg:w-[150px]',
          className,
        )}
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-card)] shadow-[var(--elevation-sm)] transition-[border-color,box-shadow] duration-300 group-hover:border-[var(--color-border-strong)] group-hover:shadow-[var(--elevation-md)]">
          {poster ? (
            <img src={poster} alt="" className="size-full object-cover transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" loading="lazy" />
          ) : (
            <div className="flex size-full items-center justify-center bg-[var(--color-muted)] px-2 text-center font-display text-xs font-semibold text-[var(--color-muted-foreground)]">
              {title}
            </div>
          )}
          {rating && rating > 0 ? (
            <span className="tabular absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              <Star className="size-2.5 fill-amber-400 text-amber-400" aria-hidden />
              {rating.toFixed(1)}
            </span>
          ) : null}
          {status && availability !== 'requestable' ? (
            <span className="absolute bottom-1.5 left-1.5 right-1.5 flex">
              <Badge tone={status.tone} color={status.color} dot={status.dot} className="truncate bg-black/75 backdrop-blur-md">
                {status.label}
              </Badge>
            </span>
          ) : null}
        </div>
        <p className="mt-2 line-clamp-2 text-xs font-semibold leading-snug tracking-tight text-[var(--color-foreground)]">{title}</p>
        <p className="tabular mt-0.5 text-[11px] text-[var(--color-muted-foreground)]">{year || '—'} · {typeLabel}</p>
      </button>
    )
  }

  return (
    <article
      className={cn(
        'magnetic panel flex items-center gap-3 rounded-[var(--radius-2xl)] p-3 hover:bg-[var(--color-card-elevated)]',
        className,
      )}
      style={{ ['--glow' as string]: accent }}
    >
      <button
        type="button"
        onClick={onOpen ?? onAction}
        disabled={!onOpen && !onAction}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] active:scale-[0.985]"
      >
        <PosterThumb src={poster} label={title} accent={accent} className="h-[76px] w-[52px]" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge color={accent}>{source}</Badge>
            {status ? (
              <Badge tone={status.tone} color={status.color} dot={status.dot}>
                {status.label}
              </Badge>
            ) : (
              <Badge>{typeLabel}</Badge>
            )}
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold tracking-tight text-[var(--color-foreground)]">
            {title} <span className="font-normal text-[var(--color-muted-foreground)]">({year || '—'})</span>
          </p>
          <p className="tabular mt-0.5 inline-flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)]">
            <span>{typeLabel}</span>
            {rating && rating > 0 ? (
              <span className="inline-flex items-center gap-0.5">
                · <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
                {rating.toFixed(1)}
              </span>
            ) : null}
          </p>
        </div>
      </button>
      {onAction ? (
        <Button
          variant={availability === 'requestable' ? 'soft' : 'secondary'}
          className="min-h-[var(--tap)] shrink-0 px-3.5 text-xs"
          onClick={onAction}
        >
          {availability === 'requestable' ? <Plus className="size-3.5" aria-hidden /> : <ExternalLink className="size-3.5" aria-hidden />}
          {actionLabel ?? (availability === 'requestable' ? 'Request' : 'Open')}
        </Button>
      ) : null}
    </article>
  )
}
