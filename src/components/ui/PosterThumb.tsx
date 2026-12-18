import { useEffect, useState } from 'react'

import { cn } from '@/lib/cn'
import { withAlpha } from '@/lib/serviceColors'

interface PosterThumbProps {
  src?: string
  label: string
  accent?: string
  className?: string
}

export function PosterThumb({ src, label, accent = '#E5A93B', className }: PosterThumbProps) {
  const [failed, setFailed] = useState(!src)

  useEffect(() => {
    setFailed(!src)
  }, [src])

  const initial = label.trim().charAt(0).toUpperCase() || '?'

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] font-display text-sm font-bold',
          className,
        )}
        style={{
          color: accent,
          background: `linear-gradient(155deg, ${withAlpha(accent, '22')}, ${withAlpha(accent, '08')})`,
        }}
        aria-hidden="true"
      >
        {initial}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt=""
      className={cn(
        'shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-muted)] object-cover',
        className,
      )}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
