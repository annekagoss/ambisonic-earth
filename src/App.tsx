import { useEffect, useMemo, useState } from 'react'
import FilterBar from './components/FilterBar'
import ListPanel from './components/ListPanel'
import MapView from './components/MapView'
import RecordingListModal from './components/RecordingListModal'
import RecordingModal from './components/RecordingModal'
import ViewControls from './components/ViewControls'
import recordingsData from './data/recordings.json'
import { countryOf, filterRecordings, yearOf, type Filters } from './search'
import type { Projection, Recording, Theme } from './types'

const recordings = recordingsData as Recording[]
const countries = [...new Set(recordings.map(countryOf))].filter(Boolean).sort()
const years = [...new Set(recordings.map(yearOf))].filter(Boolean).sort()

export default function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  )
  const [projection, setProjection] = useState<Projection>('mercator')
  const [listOpen, setListOpen] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    query: '',
    country: '',
    year: '',
    media: 'any',
  })
  const [selected, setSelected] = useState<Recording | null>(null)
  const [group, setGroup] = useState<Recording[] | null>(null)

  const filtered = useMemo(() => filterRecordings(recordings, filters), [filters])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <>
      <MapView
        recordings={filtered}
        theme={theme}
        projection={projection}
        onSelect={setSelected}
        onSelectGroup={setGroup}
      />
      <div className="side">
        <header className="site-title">
          <h1>Ambisonic Earth</h1>
          <p>{recordings.length} field recordings</p>
        </header>
        <FilterBar
          filters={filters}
          countries={countries}
          years={years}
          onChange={setFilters}
        />
        <button
          className="list-toggle"
          aria-expanded={listOpen}
          onClick={() => setListOpen(!listOpen)}
        >
          {filtered.length} recording{filtered.length === 1 ? '' : 's'}
          <span>{listOpen ? '▴' : '▾'}</span>
        </button>
        {listOpen && <ListPanel recordings={filtered} onSelect={setSelected} />}
      </div>
      <ViewControls
        projection={projection}
        theme={theme}
        onProjectionChange={setProjection}
        onThemeChange={setTheme}
      />
      {group && !selected && (
        <RecordingListModal
          recordings={group}
          onSelect={setSelected}
          onClose={() => setGroup(null)}
        />
      )}
      {selected && (
        <RecordingModal
          recording={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
