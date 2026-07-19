import { useEffect } from 'react'
import type { Recording } from '../types'

interface Props {
  recordings: Recording[]
  onSelect: (recording: Recording) => void
  onClose: () => void
}

export default function RecordingListModal({ recordings, onSelect, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Recordings at this location"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <h2>{recordings.length} recordings at this location</h2>
          <button className="close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        <ul className="recording-list">
          {recordings.map((r, i) => (
            <li key={`${r.id}-${i}`}>
              <button onClick={() => onSelect(r)}>
                <span>{r.name}</span>
                <span className="list-meta">
                  {r.date} · {r.duration}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
