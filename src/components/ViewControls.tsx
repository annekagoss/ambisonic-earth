import type { Projection, Theme } from '../types'

interface Props {
  projection: Projection
  theme: Theme
  onProjectionChange: (p: Projection) => void
  onThemeChange: (t: Theme) => void
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="segmented" role="group">
      {options.map((o) => (
        <button
          key={o.value}
          className={o.value === value ? 'active' : ''}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function ViewControls({
  projection,
  theme,
  onProjectionChange,
  onThemeChange,
}: Props) {
  return (
    <div className="view-controls">
      <Segmented
        value={projection}
        options={[
          { value: 'mercator', label: '2D' },
          { value: 'globe', label: 'Globe' },
        ]}
        onChange={onProjectionChange}
      />
      <Segmented
        value={theme}
        options={[
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
        onChange={onThemeChange}
      />
    </div>
  )
}
