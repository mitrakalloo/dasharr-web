export type MediaAvailability =
  | 'available'
  | 'downloading'
  | 'monitored'
  | 'requested'
  | 'requestable'

export const AVAILABILITY_STYLE: Record<
  MediaAvailability,
  {
    label: string
    tone: 'success' | 'info' | 'warning' | 'primary' | 'neutral'
    color?: string
    dot?: boolean
  }
> = {
  available: { label: 'Available', tone: 'success', dot: true },
  downloading: { label: 'Downloading', tone: 'info', color: '#10B981', dot: true },
  monitored: { label: 'Monitored', tone: 'info', dot: true },
  requested: { label: 'Requested', tone: 'primary', color: '#A855F7', dot: true },
  requestable: { label: 'Available to Request', tone: 'neutral', color: '#A855F7' },
}
