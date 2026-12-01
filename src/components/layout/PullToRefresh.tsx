import { AnimatePresence, motion } from 'motion/react'
import { RefreshCw } from 'lucide-react'

import { cn } from '@/lib/cn'

interface PullToRefreshProps {
  pullDistance: number
  refreshing: boolean
  ready: boolean
}

export function PullToRefresh({ pullDistance, refreshing, ready }: PullToRefreshProps) {
  const visible = refreshing || pullDistance > 12

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          aria-live="polite"
          initial={{ opacity: 0, y: -18, scale: 0.9 }}
          animate={{ opacity: 1, y: Math.max(8, pullDistance - 24), scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.9 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none sticky top-2 z-20 -mb-9 flex justify-center lg:hidden"
        >
          <span
            className={cn(
              'glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--color-foreground)]',
              ready && !refreshing && 'border-[var(--color-primary)]/45 text-[var(--color-primary)]',
            )}
          >
            <RefreshCw
              className={cn('size-3.5', refreshing && 'animate-spin')}
              style={
                !refreshing
                  ? { transform: `rotate(${Math.min(180, pullDistance * 3)}deg)` }
                  : undefined
              }
              aria-hidden
            />
            <span>{refreshing ? 'Syncing stack…' : ready ? 'Release to sync' : 'Pull to sync'}</span>
          </span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
