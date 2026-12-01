import { ClipboardPaste, Plus } from 'lucide-react'

import { ConnectionTester } from '@/components/media/ConnectionTester'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useServiceForm } from '@/features/settings/useServiceForm'
import { SERVICE_META, type ServiceType } from '@/types/config'

const typeOptions = (Object.keys(SERVICE_META) as ServiceType[]).map((type) => ({
  value: type,
  label: SERVICE_META[type].label,
}))

export function ServiceForm() {
  const form = useServiceForm()

  return (
    <form onSubmit={form.handleSubmit} className="panel space-y-5 rounded-[var(--radius-2xl)] p-5">
      <div>
        <h2 className="font-display text-base font-semibold tracking-tight text-[var(--color-foreground)]">Add service</h2>
        <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
          Credentials are encrypted on the server and never exposed in client-side requests.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Select
          label="Service type"
          value={form.type}
          options={typeOptions}
          onChange={(event) => form.handleTypeChange(event.target.value as ServiceType)}
        />
        <Input
          label="Display name"
          value={form.name}
          onChange={(e) => form.setName(e.target.value)}
        />
        <Input
          wrapperClassName="md:col-span-2"
          label="Base URL"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={form.baseUrl}
          onChange={(e) => form.setBaseUrl(e.target.value)}
          placeholder={`http://192.168.1.10:${form.meta.defaultPort}`}
          trailing={
            <button
              type="button"
              aria-label="Paste Base URL"
              onClick={() => void form.pasteInto(form.setBaseUrl, 'URL')}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-muted-foreground)] transition-[transform,background-color,color] duration-[var(--duration-fast)] hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)] active:scale-95"
            >
              <ClipboardPaste className="size-4" aria-hidden />
            </button>
          }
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
          placeholder={`http://192.168.1.10:${form.meta.defaultPort}`}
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
          placeholder="https://sonarr.example.com"
        />
        <Select
          wrapperClassName="md:col-span-2"
          label="URL routing mode"
          value={form.urlMode}
          options={[
            { value: 'auto', label: 'Auto (prefer local when reachable)' },
            { value: 'local', label: 'Always local' },
            { value: 'remote', label: 'Always remote' },
          ]}
          onChange={(event) =>
            form.setUrlMode(event.target.value as 'auto' | 'local' | 'remote')
          }
        />
        {form.meta.needsApiKey ? (
          <div className="space-y-1.5 md:col-span-2">
            <Input
              label={form.type === 'deluge' ? 'Web password' : 'API key'}
              type="password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={form.apiKey}
              onChange={(e) => form.setApiKey(e.target.value)}
              placeholder="Paste API key or token"
            />
            <button
              type="button"
              onClick={() => void form.pasteInto(form.setApiKey, 'API key')}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] px-2 text-xs font-medium text-[var(--color-primary)] transition-[transform,background-color] duration-[var(--duration-fast)] hover:bg-[var(--color-primary-muted)] active:scale-95"
            >
              <ClipboardPaste className="size-3.5" aria-hidden />
              Paste API key from clipboard
            </button>
          </div>
        ) : null}
        {form.meta.needsBasicAuth ? (
          <>
            <Input
              label="Username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={form.username}
              onChange={(e) => form.setUsername(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => form.setPassword(e.target.value)}
            />
          </>
        ) : null}
      </div>

      <ConnectionTester state={form.test} onTest={() => void form.handleTest()} />

      <div className="pt-1">
        <Button type="submit" loading={form.busy} className="w-full sm:w-auto">
          <Plus className="size-4" aria-hidden />
          Save service
        </Button>
      </div>
    </form>
  )
}
