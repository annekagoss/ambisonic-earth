import type { StyleSpecification } from 'maplibre-gl'
import type { Theme } from './types'

export interface Palette {
  bg: string
  water: string
  lineFaint: string
  label: string
  labelHalo: string
  marker: string
  markerRing: string
}

export const palettes: Record<Theme, Palette> = {
  light: {
    bg: '#ffffff',
    water: '#f1f1f1',
    lineFaint: '#b9b9b9',
    label: '#6f6f6f',
    labelHalo: '#ffffff',
    marker: '#111111',
    markerRing: '#ffffff',
  },
  dark: {
    bg: '#0b0b0b',
    water: '#161616',
    lineFaint: '#4a4a4a',
    label: '#9a9a9a',
    labelHalo: '#0b0b0b',
    marker: '#f2f2f2',
    markerRing: '#0b0b0b',
  },
}

export function makeStyle(
  theme: Theme,
  projection: 'mercator' | 'globe'
): StyleSpecification {
  const p = palettes[theme]
  return {
    version: 8,
    projection: { type: projection },
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      ofm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
    },
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': p.bg } },
      {
        id: 'water',
        type: 'fill',
        source: 'ofm',
        'source-layer': 'water',
        filter: ['!=', ['get', 'brunnel'], 'tunnel'],
        paint: { 'fill-color': p.water, 'fill-antialias': false },
      },
      {
        id: 'waterway',
        type: 'line',
        source: 'ofm',
        'source-layer': 'waterway',
        minzoom: 8,
        paint: { 'line-color': p.lineFaint, 'line-width': 0.6 },
      },
      {
        id: 'label-city',
        type: 'symbol',
        source: 'ofm',
        'source-layer': 'place',
        minzoom: 4,
        filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
          'text-letter-spacing': 0.05,
        },
        paint: {
          'text-color': p.label,
          'text-halo-color': p.labelHalo,
          'text-halo-width': 1,
        },
      },
    ],
  }
}
