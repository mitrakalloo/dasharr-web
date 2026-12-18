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
  downloading: { label: 'Downloading', tone: 'success', color: '#3EC98F', dot: true },
  monitored: { label: 'Monitored', tone: 'info', dot: true },
  requested: { label: 'Requested', tone: 'primary', color: '#9C8DFF', dot: true },
  requestable: { label: 'Requestable', tone: 'neutral', color: '#9C8DFF' },
}
