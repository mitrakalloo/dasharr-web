import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Inbox, Search } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSkeleton } from '@/components/ui/PageSkeleton'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { SeerrIssuesSection } from '@/features/seerr/SeerrIssuesSection'
import { SeerrRequestCard } from '@/features/seerr/SeerrRequestCard'
import { SeerrRequestSheet } from '@/features/seerr/SeerrRequestSheet'
import { useSeerrRequestsPage } from '@/features/seerr/useSeerrRequestsPage'

export function SeerrRequestsPage() {
  const s = useSeerrRequestsPage()

  if (!s.hydrated) return <PageSkeleton variant="grid" />

  if (!s.isDemo && !s.hasSeerr) {
    return (
      <div className="page-pad space-y-5">
        <PageHeader eyebrow="Moderation" title="Requests" />
        <EmptyState
          icon={<Inbox className="size-5" aria-hidden="true" />}
          title="Seerr not configured"
          description="Connect Seerr, Overseerr, or Jellyseerr in Settings to review and moderate household requests."
          actionLabel="Open Settings"
          actionTo="/settings?focus=services"
        />
      </div>
    )
  }

  return (
    <div className="page-pad space-y-5">
      <PageHeader
        eyebrow={s.isDemo ? 'Demo workspace' : 'Seerr'}
        title="Requests"
        description={`${s.counts.pending} pending · ${s.counts.all} total`}
        actions={
          <Link to="/search">
            <Button size="sm" variant="soft">
              <Search className="size-3.5" aria-hidden />
              Search &amp; request
            </Button>
          </Link>
        }
      />

      <SegmentedControl
        ariaLabel="Filter requests"
        variant="pills"
        value={s.filter}
        onChange={s.setFilter}
        options={s.filterOptions}
      />

      {!s.isDemo && s.live.status === 'loading' ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="panel flex gap-3 rounded-[var(--radius-2xl)] p-3.5">
              <div className="skeleton h-[76px] w-[52px] shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2 py-1">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-4 w-44" />
                <div className="skeleton h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!s.isDemo && s.live.status === 'error' ? (
        <EmptyState title="Couldn’t load requests" description={s.live.error} />
      ) : null}

      {s.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 pb-2 md:grid-cols-2">
          {s.items.map((request, index) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: Math.min(index, 8) * 0.03,
                duration: 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <SeerrRequestCard
                request={request}
                onOpen={() => s.setSelected(request)}
                onApprove={s.isDemo ? undefined : s.live.approve}
                onDecline={s.isDemo ? undefined : s.live.decline}
              />
            </motion.div>
          ))}
        </div>
      ) : !(!s.isDemo && s.live.status === 'loading') && !(!s.isDemo && s.live.status === 'error') ? (
        <EmptyState
          icon={<Inbox className="size-5" aria-hidden="true" />}
          title={`No ${s.filter === 'all' ? '' : `${s.filter} `}requests`}
          description="Requests from your Seerr users will appear here."
        />
      ) : null}

      <SeerrIssuesSection enabled={!s.isDemo && s.hasSeerr} />

      <SeerrRequestSheet
        request={s.selected}
        onClose={() => s.setSelected(null)}
        onOpenTitle={s.openTitle}
        onApprove={s.isDemo ? undefined : s.live.approve}
        onDecline={s.isDemo ? undefined : s.live.decline}
      />
    </div>
  )
}
