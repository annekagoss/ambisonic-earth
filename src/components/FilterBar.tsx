import type { Filters, MediaFilter } from '../search'

interface Props {
  filters: Filters
  countries: string[]
  years: string[]
  onChange: (filters: Filters) => void
}

export default function FilterBar({ filters, countries, years, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })

  return (
    <div className="filter-bar">
      <input
        type="search"
        className="search-input"
        placeholder="Search recordings, places, territories…"
        aria-label="Search recordings"
        value={filters.query}
        onChange={(e) => set({ query: e.target.value })}
      />
      <div className="filter-row">
        <select
          aria-label="Country"
          value={filters.country}
          onChange={(e) => set({ country: e.target.value })}
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Year"
          value={filters.year}
          onChange={(e) => set({ year: e.target.value })}
        >
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          aria-label="Media"
          value={filters.media}
          onChange={(e) => set({ media: e.target.value as MediaFilter })}
        >
          <option value="any">Any media</option>
          <option value="video">Has video</option>
          <option value="audio">Has audio</option>
        </select>
      </div>
    </div>
  )
}
