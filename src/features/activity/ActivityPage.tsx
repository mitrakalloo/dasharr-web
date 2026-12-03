import { useState } from 'react'
import { Activity, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSkeleton } from '@/components/ui/PageSkeleton'
import type { DemoQueueItem } from '@/data/demoDashboard'
import { TautulliHighlights } from '@/features/activity/TautulliHighlights'
import { TautulliHistoryList } from '@/features/activity/TautulliHistoryList'
import { TautulliLiveStreams } from '@/features/activity/TautulliLiveStreams'
import { TautulliUserStats } from '@/features/activity/TautulliUserStats'
import { useTautulliActivity } from '@/features/activity/useTautulliActivity'

export function ActivityPage() {
  const s = useTautulliActivity()
  const [terminateTarget, setTerminateTarget] = useState<DemoQueueItem | null>(null)

  if (!s.hydrated) return <PageSkeleton variant="grid" />

  return (
    <div className="page-pad space-y-6">
      <PageHeader
        eyebrow="Tautulli"
        title="Streams & User Stats"
        description={
          s.hasTautulli
            ? `${s.sessions.items.length} active ${s.sessions.items.length === 1 ? 'stream' : 'streams'} · ${s.users.length} users · 30-day insights`
            : 'Monitor live Plex streams, per-user watch history, and server analytics'
        }
        actions={
          s.hasTautulli ? (
            <Button
              variant="secondary"
              size="sm"
              loading={s.loadingExtra}
              onClick={s.refreshAll}
            >
              <RefreshCw className="size-3.5" aria-hidden />
              Refresh
            </Button>
          ) : undefined
        }
      />

      {!s.hasTautulli ? (
        <EmptyState
          icon={<Activity className="size-5" aria-hidden />}
          title="Connect Tautulli"
          description="Add Tautulli in Settings to monitor live streams, transcode states, user watch history, and 30-day stats."
          actionLabel="Open Settings"
          actionTo="/settings?focus=services"
        />
      ) : (
        <>
          <TautulliLiveStreams
            items={s.sessions.items}
            destinationForTitle={s.destinationForTitle}
            onRequestTerminate={setTerminateTarget}
          />

          <TautulliUserStats
            users={s.users}
            selectedUserKey={s.selectedUser?.key ?? null}
            onSelectUser={s.selectUser}
          />

          <TautulliHistoryList
            entries={s.visibleHistory}
            selectedUser={s.selectedUser}
            loading={s.loadingExtra || s.loadingUserHistory}
            destinationForTitle={s.destinationForTitle}
            onClearUser={() => s.selectUser(null)}
          />

          <TautulliHighlights
            stats={s.stats}
            destinationForTitle={s.destinationForTitle}
            onSelectUserByName={s.selectUserByName}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(terminateTarget)}
        title="Terminate stream"
        description={
          terminateTarget
            ? `Stop active Plex playback of “${terminateTarget.title}”?`
            : ''
        }
        confirmLabel="Terminate"
        tone="danger"
        onClose={() => setTerminateTarget(null)}
        onConfirm={() => {
          if (terminateTarget) {
            void s.sessions.terminate(terminateTarget).then(() => s.sessions.refresh())
          }
        }}
      />
    </div>
  )
}
