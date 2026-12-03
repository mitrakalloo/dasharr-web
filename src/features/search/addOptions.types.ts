export interface NamedOption {
  id: number | string
  name: string
  path?: string
  is4k?: boolean
}

export interface AddOptions {
  qualityProfileId: number
  rootFolderPath: string
  monitored: boolean
  searchNow: boolean
  serverId?: number
  is4k?: boolean
  seasons?: number[] | 'all'
}

export interface AddOptionsBundle {
  mode: 'add' | 'request'
  mediaType?: 'movie' | 'tv' | 'album' | 'book'
  qualityProfiles: NamedOption[]
  rootFolders: NamedOption[]
  servers?: NamedOption[]
  defaultServerId?: number
  has4kServer?: boolean
  availableSeasons?: number[]
}
