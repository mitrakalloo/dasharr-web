import { useEffect, useState } from 'react'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Switch } from '@/components/ui/Switch'
import { AddSeasonPicker } from '@/features/search/AddSeasonPicker'
import { resolveAddOptions } from '@/features/search/addOptions.resolve'
import type { AddOptions, AddOptionsBundle } from '@/features/search/addOptions.types'
import type { DefaultAddPrefs } from '@/lib/prefs/prefs.types'

interface AddOptionsSheetProps {
  open: boolean
  title: string
  bundle: AddOptionsBundle | null
  defaults: DefaultAddPrefs
  onClose: () => void
  onConfirm: (options: AddOptions) => void
}

export function AddOptionsSheet({
  open,
  title,
  bundle,
  defaults,
  onClose,
  onConfirm,
}: AddOptionsSheetProps) {
  const [options, setOptions] = useState<AddOptions | null>(null)

  useEffect(() => {
    setOptions(bundle ? resolveAddOptions(bundle, defaults) : null)
  }, [bundle, defaults])

  if (!bundle || !options) {
    return (
      <BottomSheet open={open} onClose={onClose} title={title}>
        <div className="space-y-3 pb-4">
          <div className="skeleton h-12 rounded-[var(--radius-lg)]" />
          <div className="skeleton h-12 rounded-[var(--radius-lg)]" />
          <div className="skeleton h-11 rounded-[var(--radius-lg)]" />
        </div>
      </BottomSheet>
    )
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <div className="space-y-4 pb-2">
        {bundle.qualityProfiles.length > 0 ? (
          <Select
            label="Quality profile"
            value={String(options.qualityProfileId)}
            options={bundle.qualityProfiles.map((p) => ({ value: String(p.id), label: p.name }))}
            onChange={(e) => setOptions((prev) => (prev ? { ...prev, qualityProfileId: Number(e.target.value) } : prev))}
          />
        ) : null}

        {bundle.rootFolders.length > 0 ? (
          <Select
            label="Root folder"
            value={options.rootFolderPath}
            options={bundle.rootFolders.map((f) => ({ value: f.path ?? f.name, label: f.path ?? f.name }))}
            onChange={(e) => setOptions((prev) => (prev ? { ...prev, rootFolderPath: e.target.value } : prev))}
          />
        ) : null}

        {bundle.servers && bundle.servers.length > 0 ? (
          <Select
            label="Server"
            value={String(options.serverId ?? '')}
            options={bundle.servers.map((s) => ({ value: String(s.id), label: s.is4k ? `${s.name} (4K)` : s.name }))}
            onChange={(e) => {
              const id = Number(e.target.value)
              const server = bundle.servers?.find((s) => Number(s.id) === id)
              setOptions((prev) => (prev ? { ...prev, serverId: id, is4k: server?.is4k ?? prev.is4k } : prev))
            }}
          />
        ) : null}

        {bundle.mode === 'request' && bundle.has4kServer ? (
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1">
            <Switch
              checked={Boolean(options.is4k)}
              onCheckedChange={(checked) => setOptions((prev) => (prev ? { ...prev, is4k: checked } : prev))}
              label="Request in 4K"
              description="Route request to your 4K server instance in Seerr"
            />
          </div>
        ) : null}

        {bundle.mode === 'request' ? (
          <AddSeasonPicker
            seasons={bundle.availableSeasons ?? []}
            value={options.seasons}
            onChange={(seasons) => setOptions((prev) => (prev ? { ...prev, seasons } : prev))}
          />
        ) : (
          <div className="divide-y divide-[var(--color-hairline)] rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1">
            <Switch
              checked={options.monitored}
              onCheckedChange={(checked) => setOptions((prev) => (prev ? { ...prev, monitored: checked } : prev))}
              label="Monitored"
              description="Track future releases and upgrades automatically"
            />
            <Switch
              checked={options.searchNow}
              onCheckedChange={(checked) => setOptions((prev) => (prev ? { ...prev, searchNow: checked } : prev))}
              label="Search immediately"
              description="Trigger an indexer search right after adding"
            />
          </div>
        )}

        <Button className="w-full" onClick={() => onConfirm(options)}>
          {bundle.mode === 'request' ? 'Submit request' : 'Add to library'}
        </Button>
      </div>
    </BottomSheet>
  )
}
