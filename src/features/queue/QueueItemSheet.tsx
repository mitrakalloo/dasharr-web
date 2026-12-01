import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ExternalLink,
  FolderInput,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react'

import { ActionBottomSheet, type BottomSheetAction } from '@/components/media/ActionBottomSheet'
import { Badge } from '@/components/ui/Badge'
import { PosterThumb } from '@/components/ui/PosterThumb'
import { ProgressBar } from '@/components/ui/ProgressBar'
import type { DemoQueueItem } from '@/data/demoDashboard'
import { titlePath } from '@/data/demoTitles'
import { serviceAccent } from '@/lib/serviceColors'

interface QueueItemSheetProps {
  item: DemoQueueItem | null
  onClose: () => void
  onPause?: () => void
  onRetry?: () => void
  onRemove?: () => void
}

export function QueueItemSheet({ item, onClose, onPause, onRetry, onRemove }: QueueItemSheetProps) {
  const navigate = useNavigate()
  const primaryService = item ? (item.arrService ?? item.service) : undefined
  const accent = primaryService ? serviceAccent(primaryService) : undefined
  const paused = item?.status === 'paused'

  const actions: BottomSheetAction[] = [
    ...(item?.titleId
      ? [{
          id: 'open-title',
          label: 'Open title details',
          icon: <ExternalLink className="size-4" aria-hidden />,
          tone: 'primary' as const,
          onSelect: () => { onClose(); navigate(titlePath(item.titleId!)) },
        }]
      : []),
    ...(item?.warningKind === 'import'
      ? [{
          id: 'manual-import',
          label: 'Open Manual Import',
          description: 'Match completed files directly in *arr',
          icon: <FolderInput className="size-4" aria-hidden />,
          tone: 'accent' as const,
          onSelect: () => { onClose(); navigate('/manual-import') },
        }]
      : []),
    ...(item?.canPause && onPause
      ? [{
          id: 'pause',
          label: paused ? 'Resume transfer' : 'Pause transfer',
          icon: paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />,
          onSelect: () => { onPause(); onClose() },
        }]
      : []),
    ...(item?.canRetry && onRetry
      ? [{
          id: 'retry',
          label: 'Force recheck & reannounce',
          icon: <RotateCcw className="size-4" aria-hidden />,
          onSelect: () => { onRetry(); onClose() },
        }]
      : []),
    ...(item?.canRemove && onRemove
      ? [{
          id: 'remove',
          label: item.arrService ? 'Remove or blocklist release' : 'Remove transfer',
          icon: <Trash2 className="size-4" aria-hidden />,
          tone: 'danger' as const,
          onSelect: () => { onRemove(); onClose() },
        }]
      : []),
  ]

  return (
    <ActionBottomSheet
      open={Boolean(item)}
      onClose={onClose}
      title={item?.title ?? 'Transfer'}
      subtitle={item ? `${primaryService} · ${item.quality}` : undefined}
      actions={actions}
    >
      {item ? (
        <div className="space-y-4">
          <div className="flex gap-3.5">
            <PosterThumb src={item.poster} label={item.title} accent={accent ?? '#38BDF8'} className="h-24 w-16" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-1.5">
                <Badge color={accent}>{primaryService}</Badge>
                {item.clientName ? <Badge color={serviceAccent(item.clientName.toLowerCase())}>{item.clientName}</Badge> : null}
                <Badge>{item.quality}</Badge>
                {item.indexerName ? <Badge>{item.indexerName}</Badge> : null}
              </div>
              <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">{item.subtitle}</p>
              <p className="tabular mt-1.5 flex items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
                <span>{item.size} · {item.speed}</span>
                {typeof item.seeds === 'number' ? (
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3" aria-hidden />
                    {item.seeds}/{item.peers ?? 0}
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          {item.warningMessage ? (
            <div className="flex items-start gap-2 rounded-[var(--radius-xl)] border border-[var(--color-destructive)]/30 bg-[var(--color-destructive-muted)] p-3 text-xs font-medium text-[var(--color-destructive)]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{item.warningMessage}</span>
            </div>
          ) : null}

          <div className="rounded-[var(--radius-xl)] border border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] p-3.5">
            <div className="mb-2 flex justify-between text-xs">
              <span className="tabular font-semibold">{item.progress}%</span>
              <span className="tabular text-[var(--color-muted-foreground)]">ETA {item.eta}</span>
            </div>
            <ProgressBar
              value={item.progress}
              color={item.warningKind ? 'var(--color-destructive)' : accent}
              live={item.status === 'downloading' && !item.warningKind}
            />
          </div>
        </div>
      ) : null}
    </ActionBottomSheet>
  )
}
