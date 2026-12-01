export type ConnectionTestState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; version: string; latencyMs: number }
  | { status: 'error'; message: string; hint?: string }

export function diagnoseConnectionError(message: string, targetUrl?: string): string | undefined {
  const lower = message.toLowerCase()
  const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:'
  const isHttpTarget = Boolean(targetUrl?.trim().toLowerCase().startsWith('http://'))

  if (lower.includes('cors') || lower.includes('failed to fetch') || lower.includes('networkerror')) {
    if (isHttpsPage && isHttpTarget) {
      return 'Mixed content blocked: switch Connection Mode to Proxy or use an HTTPS service URL.'
    }
    return 'Request blocked or unreachable: verify the host/port is reachable from the server or enable Proxy mode.'
  }
  if (lower.includes('401') || lower.includes('403') || lower.includes('unauthorized')) {
    return 'Authentication rejected — double-check the API key or username/password.'
  }
  if (lower.includes('econnrefused') || lower.includes('timed out') || lower.includes('502')) {
    return 'Host refused connection or timed out — check IP, port, and container network.'
  }
  return undefined
}
