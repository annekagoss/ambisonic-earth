export interface Territory {
  name: string
  url: string
}

export interface Recording {
  id: string
  name: string
  date: string
  time: string
  duration: string
  location: string
  elevation: string
  lng: number
  lat: number
  territories: Territory[]
  zenodoUrl: string | null
  audioUrl: string | null
  youtubeId: string | null
}

export type Theme = 'light' | 'dark'
export type Projection = 'mercator' | 'globe'
