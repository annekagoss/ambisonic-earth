import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const recordingsPath = join(root, 'src', 'data', 'recordings.json')
const mediaPath = join(root, 'data', 'media-links.json')

if (!existsSync(mediaPath)) {
  console.error(
    `No ${mediaPath} found. Create it with entries like:\n` +
      `{ "0002": { "zenodoUrl": "https://doi.org/...", "audioUrl": "https://.../0002.mp3", "youtubeId": "dQw4w9WgXcQ" } }`
  )
  process.exit(1)
}

const media = JSON.parse(readFileSync(mediaPath, 'utf8'))
const recordings = JSON.parse(readFileSync(recordingsPath, 'utf8'))

let updated = 0
for (const r of recordings) {
  const m = media[r.id]
  if (!m) continue
  if (m.zenodoUrl !== undefined) r.zenodoUrl = m.zenodoUrl
  if (m.audioUrl !== undefined) r.audioUrl = m.audioUrl
  if (m.youtubeId !== undefined) r.youtubeId = m.youtubeId
  updated++
}

writeFileSync(recordingsPath, JSON.stringify(recordings, null, 2))
const unknown = Object.keys(media).filter((id) => !recordings.some((r) => r.id === id))
if (unknown.length) console.warn(`Media entries with no matching recording: ${unknown.join(', ')}`)
console.log(`Applied media links to ${updated} recordings -> ${recordingsPath}`)
