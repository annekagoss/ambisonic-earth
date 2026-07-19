import { useEffect } from 'react'
import type { Recording } from '../types'

interface Props {
  recording: Recording
  onClose: () => void
}

export default function RecordingModal({ recording, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const rows: [string, string][] = [
    ['Recording ID', recording.id],
    ['Date', recording.date],
    ['Time', recording.time],
    ['Duration', recording.duration],
    ['Location', recording.location],
    ['Coordinates', `${recording.lat.toFixed(6)}, ${recording.lng.toFixed(6)}`],
    ['Elevation', recording.elevation],
  ]

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={recording.name}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <h2>{recording.name}</h2>
          <button className="close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        <dl className="meta">
          {rows.map(([label, value]) => (
            <div className="meta-row" key={label}>
              <dt>{label}</dt>
              <dd>{value || '—'}</dd>
            </div>
          ))}
          <div className="meta-row">
            <dt>Indigenous territory</dt>
            <dd>
              {recording.territories.length > 0 ? (
                <>
                  {recording.territories.map((t, i) => (
                    <span key={t.name}>
                      {i > 0 && ', '}
                      {t.url ? (
                        <a href={t.url} target="_blank" rel="noreferrer">
                          {t.name}
                        </a>
                      ) : (
                        t.name
                      )}
                    </span>
                  ))}
                  <span className="territory-note">
                    Territory data from{' '}
                    <a href="https://native-land.ca" target="_blank" rel="noreferrer">
                      Native Land Digital
                    </a>
                    ; does not represent official or legal boundaries.
                  </span>
                </>
              ) : (
                'Unknown'
              )}
            </dd>
          </div>
        </dl>

        {recording.zenodoUrl && (
          <a className="zenodo-link" href={recording.zenodoUrl} target="_blank" rel="noreferrer">
            View on Zenodo ↗
          </a>
        )}

        <section className="media">
          <h3>Audio</h3>
          {recording.audioUrl ? (
            <audio controls preload="none" src={recording.audioUrl} />
          ) : (
            <p className="empty">Audio not yet available.</p>
          )}
        </section>

        <section className="media">
          <h3>Video</h3>
          {recording.youtubeId ? (
            <div className="video-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${recording.youtubeId}`}
                title={`${recording.name} video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <p className="empty">Video not yet available.</p>
          )}
        </section>
      </div>
    </div>
  )
}
