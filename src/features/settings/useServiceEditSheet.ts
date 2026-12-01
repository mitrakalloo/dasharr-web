import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import {
  diagnoseConnectionError,
  type ConnectionTestState,
} from '@/components/media/ConnectionTester.helpers'
import { probeService } from '@/lib/services/probe'
import { useConfigStore } from '@/stores/configStore'
import { SERVICE_META, type ServiceConfig, type ServiceUrlMode } from '@/types/config'

export function useServiceEditSheet(service: ServiceConfig | null, onClose: () => void) {
  const settings = useConfigStore((s) => s.settings)
  const updateService = useConfigStore((s) => s.updateService)
  const [name, setName] = useState('')
  const [baseUrl, setBaseUrl] = useState('')
  const [localUrl, setLocalUrl] = useState('')
  const [remoteUrl, setRemoteUrl] = useState('')
  const [urlMode, setUrlMode] = useState<ServiceUrlMode>('auto')
  const [apiKey, setApiKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [test, setTest] = useState<ConnectionTestState>({ status: 'idle' })

  useEffect(() => {
    if (!service) return
    setName(service.name)
    setBaseUrl(service.baseUrl)
    setLocalUrl(service.localUrl ?? '')
    setRemoteUrl(service.remoteUrl ?? '')
    setUrlMode(service.urlMode ?? 'auto')
    setApiKey('')
    setTest({ status: 'idle' })
  }, [service])

  const meta = service ? SERVICE_META[service.type] : undefined

  async function handleTest() {
    if (!service) return
    setTest({ status: 'loading' })
    const started = performance.now()
    try {
      const version = await probeService(settings, {
        ...service,
        baseUrl: baseUrl.trim().replace(/\/+$/, ''),
        localUrl: localUrl.trim().replace(/\/+$/, '') || undefined,
        remoteUrl: remoteUrl.trim().replace(/\/+$/, '') || undefined,
        urlMode,
      })
      const latencyMs = Math.max(1, Math.round(performance.now() - started))
      setTest({ status: 'success', version, latencyMs })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unreachable'
      setTest({ status: 'error', message, hint: diagnoseConnectionError(message, baseUrl) })
    }
  }

  async function handleSave() {
    if (!service || !baseUrl.trim()) {
      toast.error('Base URL is required')
      return
    }
    setBusy(true)
    try {
      await updateService(service.id, {
        name: name.trim() || meta?.label || service.type,
        baseUrl: baseUrl.trim().replace(/\/+$/, ''),
        localUrl: localUrl.trim().replace(/\/+$/, '') || undefined,
        remoteUrl: remoteUrl.trim().replace(/\/+$/, '') || undefined,
        urlMode,
        ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
      })
      toast.success(`Updated ${name.trim() || service.name}`)
      onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return {
    meta,
    name,
    setName,
    baseUrl,
    setBaseUrl,
    localUrl,
    setLocalUrl,
    remoteUrl,
    setRemoteUrl,
    urlMode,
    setUrlMode,
    apiKey,
    setApiKey,
    busy,
    test,
    handleTest,
    handleSave,
  }
}
