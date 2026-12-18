import { AnimatePresence, motion, type PanInfo, useDragControls, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

import { IconButton } from '@/components/ui/IconButton'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/cn'
import { useSheetStore } from '@/stores/sheetStore'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  /** Desktop presentation: centered modal (default) or right slide-over inspector. */
  desktop?: 'modal' | 'drawer'
  size?: 'md' | 'lg'
}

const DISMISS_OFFSET = 120
const DISMISS_VELOCITY = 800

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  desktop = 'modal',
  size = 'md',
}: BottomSheetProps) {
  const reduced = useReducedMotion()
  const isDesktop = useIsDesktop()
  const dragControls = useDragControls()
  const registerOpen = useSheetStore((state) => state.open)
  const registerClose = useSheetStore((state) => state.close)
  const asDrawer = isDesktop && desktop === 'drawer'
  const asModal = isDesktop && desktop === 'modal'
  const canDrag = !reduced && !isDesktop

  useEffect(() => {
    if (!open) return
    registerOpen()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      registerClose()
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, registerOpen, registerClose])

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.y > DISMISS_OFFSET || info.velocity.y > DISMISS_VELOCITY) {
      onClose()
    }
  }

  const sizeClass = size === 'lg' ? 'md:max-w-2xl' : 'md:max-w-lg'
  const motionStates = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : asDrawer
      ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }
      : asModal
        ? {
            initial: { opacity: 0, y: 12, scale: 0.985 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 8, scale: 0.985 },
          }
        : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          className={cn(
            'fixed inset-0 z-[80] flex justify-center',
            asDrawer ? 'items-stretch justify-end' : 'items-end md:items-center md:p-4',
          )}
        >
          <motion.button
            type="button"
            aria-label="Dismiss"
            className="absolute inset-0 cursor-default bg-[var(--color-overlay)] backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              'relative z-10 flex max-h-[88dvh] w-full flex-col border border-[var(--color-border-strong)] bg-[var(--color-card)] shadow-[var(--elevation-float)]',
              asDrawer
                ? 'h-full max-h-none w-full max-w-[400px] rounded-none border-y-0 border-r-0'
                : cn(
                    'max-w-[var(--sheet-max)] rounded-t-[var(--radius-2xl)] md:rounded-[var(--radius-2xl)]',
                    sizeClass,
                  ),
            )}
            initial={motionStates.initial}
            animate={motionStates.animate}
            exit={motionStates.exit}
            transition={spring}
            drag={canDrag ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.55 }}
            onDragEnd={handleDragEnd}
          >
            <div
              onPointerDown={(event) => {
                if (canDrag) dragControls.start(event)
              }}
              className="shrink-0 touch-pan-x select-none"
            >
              <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-[var(--color-handle)] md:hidden" />
              <div className="flex items-center justify-between gap-3 border-b border-[var(--color-hairline)] px-5 py-3.5">
                <div className="min-w-0">
                  <h2 className="font-display truncate text-base font-bold tracking-tight">
                    {title}
                  </h2>
                  {subtitle ? (
                    <p className="mt-0.5 truncate text-xs text-[var(--color-muted-foreground)]">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
                <IconButton label="Close" size="sm" onClick={onClose}>
                  <X className="size-4" aria-hidden="true" />
                </IconButton>
              </div>
            </div>
            <div className="custom-scrollbar overflow-y-auto overscroll-contain px-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] pt-4">
              {children}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
