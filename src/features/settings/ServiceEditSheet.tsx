import { Save } from 'lucide-react'

import { ActionBottomSheet } from '@/components/media/ActionBottomSheet'
import { ConnectionTester } from '@/components/media/ConnectionTester'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useServiceEditSheet } from '@/features/settings/useServiceEditSheet'
import type { ServiceConfig, ServiceUrlMode } from '@/types/config'

interface ServiceEditSheetProps {
  service: ServiceConfig | null
  onClose: () => void
}

export function ServiceEditSheet({ service, onClose }: ServiceEditSheetProps) {
  const form = useServiceEditSheet(service, onClose)

  return (
    <ActionBottomSheet
      open={Boolean(service)}
      onClose={onClose}
      title={service ? `Edit ${service.name}` : 'Edit service'}
      subtitle={form.meta?.label}
      actions={[
        {
          id: 'save',
          label: 'Save changes',
          icon: <Save className="size-4" aria-hidden />,
          tone: 'primary',
          loading: form.busy,
          onSelect: () => void form.handleSave(),
        },
      ]}
    >
      <div className="space-y-3.5">
        <Input label="Display name" value={form.name} onChange={(e) => form.setName(e.target.value)} />
        <Input
          label="Base URL"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={form.baseUrl}
          onChange={(e) => form.setBaseUrl(e.target.value)}
        />
        <Input
          label="Local URL (optional)"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={form.localUrl}
          onChange={(e) => form.setLocalUrl(e.target.value)}
        />
        <Input
          label="Remote URL (optional)"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={form.remoteUrl}
          onChange={(e) => form.setRemoteUrl(e.target.value)}
        />
        <Select
          label="URL routing mode"
          value={form.urlMode}
          options={[
            { value: 'auto', label: 'Auto (prefer local when reachable)' },
            { value: 'local', label: 'Always local' },
            { value: 'remote', label: 'Always remote' },
          ]}
          onChange={(e) => form.setUrlMode(e.target.value as ServiceUrlMode)}
        />
        {form.meta?.needsApiKey ? (
          <Input
            label="Replace API key (leave blank to keep)"
            type="password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={form.apiKey}
            onChange={(e) => form.setApiKey(e.target.value)}
            placeholder="••••••••"
          />
        ) : null}
        <ConnectionTester state={form.test} onTest={() => void form.handleTest()} />
      </div>
    </ActionBottomSheet>
  )
}
