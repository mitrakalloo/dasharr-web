import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { toast } from 'sonner'

import { MediaPosterCard, type MediaAvailability } from '@/components/media/MediaPosterCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { titlePath } from '@/data/demoTitles'
import type { MediaSearchItem } from '@/hooks/useMediaSearch'

interface SearchResultListProps {
  items: MediaSearchItem[]
  emptyTitle: string
  emptyDescription: string
  emptyActionLabel?: string
  emptyActionTo?: string
  onAdd?: (item: MediaSearchItem) => void
}

function resolveAvailability(item: MediaSearchItem): MediaAvailability {
  if (item.availability) return item.availability
  if (item.titleId || item.alreadyAdded) return 'available'
  return 'requestable'
}

export function SearchResultList({
  items,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  emptyActionTo,
  onAdd,
}: SearchResultListProps) {
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        actionTo={emptyActionTo}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {items.map((item, index) => {
        const availability = resolveAvailability(item)
        const canAdd = Boolean(!item.alreadyAdded && onAdd)
        const actionLabel = canAdd
          ? item.source === 'seerr'
            ? 'Request'
            : 'Add'
          : item.titleId
            ? 'Open'
            : undefined

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: Math.min(index, 8) * 0.025,
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <MediaPosterCard
              layout="row"
              title={item.title}
              year={item.year}
              mediaType={item.type}
              poster={item.poster}
              rating={item.rating}
              source={item.source}
              availability={availability}
              actionLabel={actionLabel}
              onOpen={() => {
                if (item.titleId) {
                  navigate(titlePath(item.titleId))
                  return
                }
                if (canAdd) {
                  onAdd?.(item)
                  return
                }
                toast.message('Add or request this title to inspect details')
              }}
              onAction={
                canAdd
                  ? () => onAdd?.(item)
                  : item.titleId
                    ? () => navigate(titlePath(item.titleId!))
                    : undefined
              }
            />
          </motion.div>
        )
      })}
    </div>
  )
}
