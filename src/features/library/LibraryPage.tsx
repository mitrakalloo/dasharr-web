import { Link } from 'react-router-dom'
import { LayoutGrid, Library, List, Plus } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSkeleton } from '@/components/ui/PageSkeleton'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { LibraryCard } from '@/features/library/LibraryCard'
import { LibraryFilters } from '@/features/library/LibraryFilters'
import { LibraryRow } from '@/features/library/LibraryRow'
import { useLibraryPage } from '@/features/library/useLibraryPage'
import { ReleasePickerSheet } from '@/features/title/ReleasePickerSheet'

export function LibraryPage() {
  const s = useLibraryPage()

  if (!s.hydrated) return <PageSkeleton variant="grid" />

  return (
    <div className="page-pad space-y-5">
      <PageHeader
        eyebrow="Collection"
        title="Library"
        description={
          s.library.status === 'success'
            ? `${s.filtered.length} of ${s.library.items.length} titles · manual grab or auto-search`
            : 'Review Radarr and Sonarr titles to grab releases or trigger search'
        }
        actions={
          <div className="flex items-center gap-2">
            <SegmentedControl
              ariaLabel="Library view mode"
              size="sm"
              value={s.view}
              onChange={(next) => s.updateParam('view', next, 'grid')}
              options={[
                { value: 'grid', label: 'Grid', icon: <LayoutGrid className="size-3.5" aria-hidden /> },
                { value: 'list', label: 'List', icon: <List className="size-3.5" aria-hidden /> },
              ]}
            />
            <Link to="/search">
              <Button size="sm" variant="soft">
                <Plus className="size-4" aria-hidden />
                Add title
              </Button>
            </Link>
          </div>
        }
      />

      {!s.isDemo && s.library.hasSources ? (
        <LibraryFilters
          query={s.query}
          sort={s.sort}
          statusFilter={s.statusFilter}
          serviceFilter={s.serviceFilter}
          serviceOptions={s.serviceOptions}
          onUpdate={s.updateParam}
        />
      ) : null}

      {s.isDemo ? (
        <EmptyState
          icon={<Library className="size-5" aria-hidden="true" />}
          title="Demo mode"
          description="Connect Sonarr or Radarr in Settings to browse and search your live library."
          actionLabel="Open Settings"
          actionTo="/settings?focus=services"
        />
      ) : !s.library.hasSources ? (
        <EmptyState
          icon={<Library className="size-5" aria-hidden="true" />}
          title="No library sources"
          description="Configure Sonarr or Radarr in Settings to index your library."
          actionLabel="Add service"
          actionTo="/settings?focus=services"
        />
      ) : s.library.status === 'loading' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="panel flex gap-3 rounded-[var(--radius-2xl)] p-3.5">
              <div className="skeleton h-[76px] w-[52px] shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2 py-1">
                <div className="skeleton h-4 w-16" />
                <div className="skeleton h-4 w-36" />
                <div className="skeleton h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : s.library.status === 'error' ? (
        <EmptyState title="Couldn’t load library" description={s.library.error} />
      ) : s.filtered.length === 0 ? (
        <EmptyState
          title="No matching titles"
          description="Try clearing your search or adjusting filters."
          actionLabel={s.hasActiveFilters ? 'Reset filters' : undefined}
          onAction={s.hasActiveFilters ? s.resetFilters : undefined}
        />
      ) : s.view === 'grid' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {s.filtered.map((item) => (
            <LibraryCard
              key={item.id}
              item={item}
              busyAuto={s.busyAutoId === item.id}
              onOpen={s.openTitle}
              onManualSearch={s.handleManualSearch}
              onAutoSearch={(entry) => void s.handleAutoSearch(entry)}
            />
          ))}
        </div>
      ) : (
        <div className="panel divide-y divide-[var(--color-hairline)] overflow-hidden rounded-[var(--radius-2xl)]">
          {s.filtered.map((item) => (
            <LibraryRow
              key={item.id}
              item={item}
              busyAuto={s.busyAutoId === item.id}
              onOpen={s.openTitle}
              onManualSearch={s.handleManualSearch}
              onAutoSearch={(entry) => void s.handleAutoSearch(entry)}
            />
          ))}
        </div>
      )}

      <ReleasePickerSheet
        open={Boolean(s.pickerItem)}
        title={s.pickerItem ? `Releases · ${s.pickerItem.title}` : 'Releases'}
        onClose={() => s.setPickerItem(null)}
        loadReleases={s.loadPickerReleases}
        onGrab={s.grabPickerRelease}
        onAutoSearch={s.pickerItem ? () => s.handleAutoSearch(s.pickerItem!) : undefined}
      />
    </div>
  )
}
