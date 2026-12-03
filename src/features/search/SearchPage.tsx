import { Search } from 'lucide-react'

import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSkeleton } from '@/components/ui/PageSkeleton'
import { AddMediaSheet } from '@/features/search/AddMediaSheet'
import { AddOptionsSheet } from '@/features/search/AddOptionsSheet'
import { DiscoverShelves } from '@/features/search/DiscoverShelves'
import { PendingRequestsBanner } from '@/features/search/PendingRequestsBanner'
import { SearchControls } from '@/features/search/SearchControls'
import { SearchHeaderActions } from '@/features/search/SearchHeaderActions'
import { SearchResultList } from '@/features/search/SearchResultList'
import { useSearchPage } from '@/features/search/useSearchPage'

export function SearchPage() {
  const s = useSearchPage()

  if (!s.hydrated) return <PageSkeleton variant="grid" rows={4} />

  if (s.needsSetup) {
    return (
      <div className="page-pad space-y-5">
        <PageHeader title="Search" description="Search your library and request new titles" />
        <EmptyState
          icon={<Search className="size-5" aria-hidden />}
          title="Connect a search source"
          description="Add Seerr, Sonarr, or Radarr in Settings to search and request media."
          actionLabel="Add service"
          actionTo="/settings?focus=services"
        />
      </div>
    )
  }

  const canSearch = s.isDemo || s.live.canSearch || s.has('seerr')
  const itemsToShow = s.isDemo ? s.demoItems : s.liveItems

  return (
    <div className="page-pad space-y-5">
      <PageHeader
        title="Search"
        description={
          s.isDemo
            ? 'Unified library & Seerr request search · demo'
            : s.has('seerr')
              ? 'Search Seerr to request & review Radarr/Sonarr availability'
              : 'Search Radarr & Sonarr libraries'
        }
        actions={
          <SearchHeaderActions
            hasSeerr={s.has('seerr')}
            isDemo={s.isDemo}
            canQuickAdd={!s.isDemo && s.live.canSearch}
            pendingCount={s.pendingRequests.length}
            onQuickAdd={() => s.setSheetOpen(true)}
          />
        }
      />

      {!canSearch ? (
        <EmptyState
          icon={<Search className="size-5" aria-hidden />}
          title="Nothing to search"
          description="Add Seerr, Sonarr, or Radarr in Settings."
          actionLabel="Open Settings"
          actionTo="/settings?focus=services"
        />
      ) : (
        <>
          <SearchControls
            query={s.query}
            onQueryChange={s.setQuery}
            scope={s.scope}
            onScopeChange={s.setScope}
            availableScopes={s.availableScopes}
            serviceFilter={s.serviceFilter}
            onServiceFilterChange={s.setServiceFilter}
            serviceChips={s.serviceChips}
          />

          {!s.query.trim() && s.pendingRequests.length > 0 ? (
            <PendingRequestsBanner
              requests={s.pendingRequests}
              onApprove={s.approveRequest}
              onDecline={s.declineRequest}
            />
          ) : null}

          {s.showDiscover ? (
            <DiscoverShelves
              shelves={s.discover.shelves}
              status={s.discover.status === 'idle' ? 'loading' : s.discover.status}
              error={s.discover.status === 'error' ? s.discover.error : undefined}
              onSelect={s.handleDiscoverSelect}
            />
          ) : null}

          {s.isDemo || s.query.trim() ? (
            !s.isDemo && s.live.status === 'loading' ? (
              <div className="grid gap-3 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="skeleton h-24 rounded-[var(--radius-2xl)]" />
                ))}
              </div>
            ) : !s.isDemo && s.live.status === 'error' ? (
              <EmptyState title="Search failed" description={s.live.error} />
            ) : (
              <SearchResultList
                items={itemsToShow}
                emptyTitle="No matches"
                emptyDescription="Try another title, keyword, or media scope."
                onAdd={s.isDemo ? undefined : (item) => void s.live.beginAdd(item)}
              />
            )
          ) : !s.showDiscover ? (
            <EmptyState
              icon={<Search className="size-5" aria-hidden />}
              title="Start typing to search"
              description="Search across Seerr, Radarr, and Sonarr."
            />
          ) : null}
        </>
      )}

      <AddMediaSheet open={s.sheetOpen} onClose={() => s.setSheetOpen(false)} />
      <AddOptionsSheet
        open={Boolean(s.live.pendingItem)}
        title={s.live.pendingItem ? `Add · ${s.live.pendingItem.title}` : 'Add options'}
        bundle={s.live.addBundle}
        defaults={s.live.defaultAdd}
        onClose={s.live.cancelAdd}
        onConfirm={(options) => void s.live.confirmAdd(options)}
      />
    </div>
  )
}
