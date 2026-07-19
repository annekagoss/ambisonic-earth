import { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { makeStyle, palettes } from '../map-style'
import type { Projection, Recording, Theme } from '../types'

interface Props {
  recordings: Recording[]
  theme: Theme
  projection: Projection
  onSelect: (recording: Recording) => void
  onSelectGroup: (recordings: Recording[]) => void
}

function toGeoJSON(recordings: Recording[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: recordings.map((r, i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [r.lng, r.lat] },
      properties: { index: i, name: r.name },
    })),
  }
}

export default function MapView({ recordings, theme, projection, onSelect, onSelectGroup }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const themeRef = useRef(theme)
  const projectionRef = useRef(projection)
  const callbacksRef = useRef({ recordings, onSelect, onSelectGroup })
  callbacksRef.current = { recordings, onSelect, onSelectGroup }

  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      style: makeStyle(themeRef.current, projectionRef.current),
      center: [-40, 25],
      zoom: 1.6,
      attributionControl: { compact: true },
    })
    mapRef.current = map
    if (import.meta.env.DEV) (window as unknown as { __map: maplibregl.Map }).__map = map

    const addDataLayers = () => {
      const p = palettes[themeRef.current]
      if (!map.getSource('recordings')) {
        map.addSource('recordings', {
          type: 'geojson',
          data: toGeoJSON(callbacksRef.current.recordings),
          cluster: true,
          clusterRadius: 42,
          clusterMaxZoom: 22,
        })
      }
      map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'recordings',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': p.bg,
          'circle-stroke-color': p.marker,
          'circle-stroke-width': 1,
          'circle-radius': ['step', ['get', 'point_count'], 11, 10, 15, 50, 20],
        },
      })
      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'recordings',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
        },
        paint: { 'text-color': p.marker },
      })
      map.addLayer({
        id: 'points',
        type: 'circle',
        source: 'recordings',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': p.marker,
          'circle-radius': 4.5,
          'circle-stroke-color': p.markerRing,
          'circle-stroke-width': 1.5,
        },
      })
    }

    map.on('style.load', addDataLayers)

    map.on('click', 'clusters', async (e) => {
      const feature = e.features?.[0]
      if (!feature) return
      const source = map.getSource('recordings') as maplibregl.GeoJSONSource
      const clusterId = feature.properties.cluster_id
      const zoom = await source.getClusterExpansionZoom(clusterId)
      if (zoom > 15) {
        // co-located recordings never de-cluster; show a picker instead
        const leaves = (await source.getClusterLeaves(clusterId, 1000, 0)) as GeoJSON.Feature[]
        const { recordings, onSelectGroup } = callbacksRef.current
        onSelectGroup(leaves.map((l) => recordings[l.properties!.index]).filter(Boolean))
        return
      }
      map.easeTo({
        center: (feature.geometry as GeoJSON.Point).coordinates as [number, number],
        zoom: zoom + 0.5,
      })
    })

    map.on('click', 'points', (e) => {
      const feature = e.features?.[0]
      if (!feature) return
      const { recordings, onSelect } = callbacksRef.current
      const recording = recordings[feature.properties.index]
      if (recording) onSelect(recording)
    })

    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 10,
      className: 'hover-popup',
    })
    for (const layer of ['points', 'clusters']) {
      map.on('mouseenter', layer, () => {
        map.getCanvas().style.cursor = 'pointer'
      })
      map.on('mouseleave', layer, () => {
        map.getCanvas().style.cursor = ''
        popup.remove()
      })
    }
    map.on('mousemove', 'points', (e) => {
      const feature = e.features?.[0]
      if (!feature) return
      popup
        .setLngLat((feature.geometry as GeoJSON.Point).coordinates as [number, number])
        .setText(feature.properties.name)
        .addTo(map)
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const source = mapRef.current?.getSource('recordings') as maplibregl.GeoJSONSource | undefined
    source?.setData(toGeoJSON(recordings))
  }, [recordings])

  useEffect(() => {
    themeRef.current = theme
    mapRef.current?.setStyle(makeStyle(theme, projectionRef.current))
  }, [theme])

  useEffect(() => {
    projectionRef.current = projection
    const map = mapRef.current
    if (!map) return
    if (map.isStyleLoaded()) map.setProjection({ type: projection })
    else map.once('style.load', () => map.setProjection({ type: projection }))
  }, [projection])

  return <div ref={containerRef} className="map" />
}
