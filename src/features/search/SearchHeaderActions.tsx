import { Link } from 'react-router-dom'
import { Compass, Inbox, SlidersHorizontal } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { serviceAccent } from '@/lib/serviceColors'

interface SearchHeaderActionsProps {
  hasSeerr: boolean
  isDemo: boolean
  canQuickAdd: boolean
  pendingCount: number
  onQuickAdd: () => void
}

export function SearchHeaderActions({
  hasSeerr,
  isDemo,
  canQuickAdd,
  pendingCount,
  onQuickAdd,
}: SearchHeaderActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasSeerr || isDemo ? (
        <Link to="/requests">
          <Button variant={pendingCount > 0 ? 'soft' : 'secondary'} size="sm">
            <Inbox className="size-3.5" aria-hidden />
            Requests
            {pendingCount > 0 ? (
              <Badge color={serviceAccent('seerr')} className="tabular ml-0.5">
                {pendingCount}
              </Badge>
            ) : null}
          </Button>
        </Link>
      ) : null}
      {hasSeerr && !isDemo ? (
        <Link to="/discover">
          <Button variant="secondary" size="sm">
            <Compass className="size-3.5" aria-hidden />
            Discover
          </Button>
        </Link>
      ) : null}
      {canQuickAdd ? (
        <Button variant="secondary" size="sm" onClick={onQuickAdd}>
          <SlidersHorizontal className="size-3.5" aria-hidden />
          Quick add
        </Button>
      ) : null}
    </div>
  )
}
