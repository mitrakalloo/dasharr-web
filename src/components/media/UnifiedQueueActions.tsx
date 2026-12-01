import { Check, Pause, Play, RotateCcw, Trash2, X } from 'lucide-react'

import { IconButton } from '@/components/ui/IconButton'

interface UnifiedQueueActionsProps {
  paused: boolean
  onPause?: () => void
  onRetry?: () => void
  onRemove?: () => void
  onApprove?: () => void
  onDecline?: () => void
}

export function UnifiedQueueActions({
  paused,
  onPause,
  onRetry,
  onRemove,
  onApprove,
  onDecline,
}: UnifiedQueueActionsProps) {
  if (!onPause && !onRetry && !onRemove && !onApprove && !onDecline) return null

  return (
    <div className="flex items-center gap-0.5">
      {onApprove ? (
        <IconButton label="Approve request" tone="success" onClick={onApprove}>
          <Check className="size-4" />
        </IconButton>
      ) : null}
      {onDecline ? (
        <IconButton label="Decline request" tone="danger" onClick={onDecline}>
          <X className="size-4" />
        </IconButton>
      ) : null}
      {onPause ? (
        <IconButton label={paused ? 'Resume download' : 'Pause download'} onClick={onPause}>
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </IconButton>
      ) : null}
      {onRetry ? (
        <IconButton label="Force recheck & retry" onClick={onRetry}>
          <RotateCcw className="size-4" />
        </IconButton>
      ) : null}
      {onRemove ? (
        <IconButton label="Remove download" tone="danger" onClick={onRemove}>
          <Trash2 className="size-4" />
        </IconButton>
      ) : null}
    </div>
  )
}
