import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'

import { PageSkeleton } from '@/components/ui/PageSkeleton'
import { HomeDashboardSwitcher } from '@/features/home/HomeDashboardSwitcher'
import { HomeWidgetRenderer } from '@/features/home/HomeWidgetRenderer'
import { OnboardingHome } from '@/features/home/OnboardingHome'
import { useHomePage } from '@/features/home/useHomePage'
import { AttentionHero } from '@/features/overview/AttentionHero'
import { ServiceHealthStrip } from '@/features/overview/ServiceHealthStrip'
import { useAttentionItems } from '@/features/overview/useAttentionItems'
import { QueueItemSheet } from '@/features/queue/QueueItemSheet'
import { SeerrRequestSheet } from '@/features/seerr/SeerrRequestSheet'
import { useConfiguredStack } from '@/hooks/useConfiguredStack'
import { titlePath } from '@/data/demoTitles'
import { staggerContainer, staggerItem } from '@/lib/motion'

export function OverviewPage() {
  const navigate = useNavigate()
  const { needsSetup, hydrated } = useConfiguredStack()
  const home = useHomePage()
  const o = home.overview
  const attention = useAttentionItems({
    isDemo: o.isDemo,
    queueItems: o.queueItems,
    seerrRequests: home.seerr.status === 'success' ? home.seerr.data : [],
    onRetryQueue: (item) => o.retryItem(item),
    onBlocklistQueue: (item) => o.removeItem(item, { blocklist: true, searchAgain: true }),
    onApproveRequest: home.seerr.approve,
    onDeclineRequest: home.seerr.decline,
  })

  if (!hydrated || !home.ready || !home.active) {
    return <PageSkeleton variant="dashboard" />
  }

  if (needsSetup) {
    return (
      <div className="page-pad space-y-5">
        <OnboardingHome />
      </div>
    )
  }

  return (
    <motion.div
      className="page-pad space-y-6"
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      <motion.div variants={staggerItem}>
        <ServiceHealthStrip />
      </motion.div>

      {attention.items.length > 0 ? (
        <motion.div variants={staggerItem}>
          <AttentionHero items={attention.items} busyId={attention.busyId} />
        </motion.div>
      ) : null}

      <motion.div variants={staggerItem}>
        <HomeDashboardSwitcher
          dashboards={home.dashboards}
          activeId={home.active.id}
          onSelect={home.setActiveDashboard}
        />
      </motion.div>

      {home.enabledWidgets.map((widget) => (
        <motion.div key={`${home.active!.id}-${widget.id}`} variants={staggerItem}>
          <HomeWidgetRenderer
            widgetId={widget.id}
            dashboard={home.active!}
            overview={o}
            ribbon={home.ribbon}
            serviceFilter={home.serviceFilter}
            onServiceSelect={home.handleServiceSelect}
            onOpenQueueItem={home.openItem}
            onOpenSeerr={home.setSeerrRequest}
          />
        </motion.div>
      ))}

      <QueueItemSheet
        item={home.selected}
        onClose={() => home.setSelected(null)}
        onPause={
          home.selected?.canPause
            ? () => void o.pauseOrResume(home.selected!, home.selected!.status === 'paused')
            : undefined
        }
        onRetry={
          home.selected?.canRetry ? () => void o.retryItem(home.selected!) : undefined
        }
        onRemove={
          home.selected?.canRemove ? () => void o.removeItem?.(home.selected!) : undefined
        }
      />
      <SeerrRequestSheet
        request={home.seerrRequest}
        onClose={() => home.setSeerrRequest(null)}
        onOpenTitle={(titleId) => navigate(titlePath(titleId))}
        onApprove={home.seerr.approve}
        onDecline={home.seerr.decline}
      />
    </motion.div>
  )
}
