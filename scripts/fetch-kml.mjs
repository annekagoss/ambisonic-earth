import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const KML_URL =
  'https://www.google.com/maps/d/kml?mid=1-GRE1QsbZWooy2rGRFl0S8ryXhEKwxQ&forcekml=1'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const res = await fetch(KML_URL)
if (!res.ok) throw new Error(`KML fetch failed: ${res.status}`)
const kml = await res.text()

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const field = (desc, label) => {
  const m = desc.match(new RegExp(`${label}: ([^<]*)`))
  return m ? m[1].trim() : ''
}

const recordings = []
for (const [, block] of kml.matchAll(/<Placemark>([\s\S]*?)<\/Placemark>/g)) {
  const name = decode(block.match(/<name>([\s\S]*?)<\/name>/)?.[1] ?? '').trim()
  const desc = block.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/)?.[1] ?? ''
  const coords = block.match(/<coordinates>\s*([\-\d.]+),([\-\d.]+)(?:,([\-\d.]+))?\s*<\/coordinates>/)
  if (!coords) continue

  recordings.push({
    id: field(desc, 'Recording ID') || name.split(':')[0].trim(),
    name,
    date: field(desc, 'Date'),
    time: field(desc, 'Time'),
    duration: field(desc, 'Duration'),
    location: field(desc, 'Location'),
    elevation: field(desc, 'Elevation'),
    lng: Number(coords[1]),
    lat: Number(coords[2]),
    territories: [],
    zenodoUrl: null,
    audioUrl: null,
    youtubeId: null,
  })
}

if (recordings.length === 0) throw new Error('No placemarks parsed')
const bad = recordings.filter(
  (r) => !r.id || Math.abs(r.lat) > 90 || Math.abs(r.lng) > 180 || Number.isNaN(r.lat)
)
if (bad.length) throw new Error(`Bad records: ${JSON.stringify(bad.slice(0, 3))}`)

const out = join(root, 'src', 'data', 'recordings.json')
mkdirSync(dirname(out), { recursive: true })

// preserve enrichment (territories, media links) across re-fetches
if (existsSync(out)) {
  const prev = new Map(JSON.parse(readFileSync(out, 'utf8')).map((r) => [r.name, r]))
  for (const r of recordings) {
    const old = prev.get(r.name)
    if (!old) continue
    r.territories = old.territories ?? []
    r.zenodoUrl = old.zenodoUrl ?? null
    r.audioUrl = old.audioUrl ?? null
    r.youtubeId = old.youtubeId ?? null
  }
}

writeFileSync(out, JSON.stringify(recordings, null, 2))
console.log(`Wrote ${recordings.length} recordings to ${out}`)
