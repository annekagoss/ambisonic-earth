import type { Recording } from './types'

export type MediaFilter = 'any' | 'video' | 'audio'

export interface Filters {
  query: string
  country: string
  year: string
  media: MediaFilter
}

export const countryOf = (r: Recording) => r.location.split(',').pop()?.trim() ?? ''

export const yearOf = (r: Recording) => r.date.match(/\d{4}/)?.[0] ?? ''

export function filterRecordings(recordings: Recording[], f: Filters): Recording[] {
  const q = f.query.trim().toLowerCase()
  return recordings.filter((r) => {
    if (f.country && countryOf(r) !== f.country) return false
    if (f.year && yearOf(r) !== f.year) return false
    if (f.media === 'video' && !r.youtubeId) return false
    if (f.media === 'audio' && !r.audioUrl) return false
    if (!q) return true
    const haystack = [r.id, r.name, r.location, r.date, ...r.territories.map((t) => t.name)]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}
