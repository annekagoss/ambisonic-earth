import type { Recording } from '../types'

interface Props {
  recordings: Recording[]
  onSelect: (recording: Recording) => void
}

export default function ListPanel({ recordings, onSelect }: Props) {
  return (
    <div className="list-panel">
      {recordings.length === 0 ? (
        <p className="empty">No recordings match.</p>
      ) : (
        <ul>
          {recordings.map((r, i) => (
            <li key={`${r.id}-${i}`}>
              <button onClick={() => onSelect(r)}>
                <span className="list-name">
                  {r.name}
                  {(r.youtubeId || r.audioUrl) && (
                    <span className="badges">
                      {r.audioUrl && <span className="badge">audio</span>}
                      {r.youtubeId && <span className="badge">video</span>}
                    </span>
                  )}
                </span>
                <span className="list-sub">{r.location}</span>
                <span className="list-sub">
                  {r.date} · {r.duration}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
