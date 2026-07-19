import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const recordingsPath = join(root, 'src', 'data', 'recordings.json')
const cachePath = join(root, 'scripts', '.territory-cache.json')

function loadApiKey() {
  if (process.env.NATIVE_LAND_API_KEY) return process.env.NATIVE_LAND_API_KEY
  const envPath = join(root, '.env')
  if (existsSync(envPath)) {
    const m = readFileSync(envPath, 'utf8').match(/^NATIVE_LAND_API_KEY=(.+)$/m)
    if (m) return m[1].trim()
  }
  return null
}

const key = loadApiKey()
if (!key) {
  console.error(
    'NATIVE_LAND_API_KEY not set. Sign up at https://native-land.ca/auth/signup, ' +
      'then add NATIVE_LAND_API_KEY=<key> to .env'
  )
  process.exit(1)
}

const recordings = JSON.parse(readFileSync(recordingsPath, 'utf8'))
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {}

const coordKey = (r) => `${r.lat.toFixed(5)},${r.lng.toFixed(5)}`
const pending = [...new Set(recordings.map(coordKey))].filter((k) => !(k in cache))
console.log(
  `${recordings.length} recordings, ${new Set(recordings.map(coordKey)).size} unique locations, ${pending.length} to fetch`
)

const sleep = (ms) => new Promise((res) => setTimeout(res, ms))

for (const [i, pos] of pending.entries()) {
  const url = `https://native-land.ca/api/index.php?maps=territories&position=${pos}&key=${key}`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`)
    const data = await res.json()
    if (!Array.isArray(data)) throw new Error(`Unexpected response: ${JSON.stringify(data).slice(0, 200)}`)
    cache[pos] = data.map((f) => ({
      name: f.properties?.Name ?? '',
      url: f.properties?.description ?? '',
    }))
    console.log(`[${i + 1}/${pending.length}] ${pos} -> ${cache[pos].map((t) => t.name).join(', ') || '(none)'}`)
  } catch (err) {
    console.error(`[${i + 1}/${pending.length}] ${pos} FAILED: ${err.message}`)
  }
  writeFileSync(cachePath, JSON.stringify(cache, null, 2))
  await sleep(700)
}

let updated = 0
for (const r of recordings) {
  const territories = cache[coordKey(r)]
  if (territories && territories.length && r.territories.length === 0) {
    r.territories = territories
    updated++
  }
}
writeFileSync(recordingsPath, JSON.stringify(recordings, null, 2))
console.log(`Merged territories into ${updated} recordings -> ${recordingsPath}`)
