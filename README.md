# Ambisonic Archive

SPA map of the [Ambisonic Earth](https://www.google.com/maps/d/u/0/viewer?mid=1-GRE1QsbZWooy2rGRFl0S8ryXhEKwxQ) field recordings. React + Vite + MapLibre GL, with 2D/globe projections and light/dark themes. Clicking a recording opens a modal with metadata, Indigenous territory, a Zenodo link, and audio/video players.

## Run

```sh
npm install
npm run dev
```

## Data pipeline

Recording data lives in `src/data/recordings.json` (committed). Regenerate/enrich with:

- `npm run data:kml` — re-fetches the Google My Maps KML and rebuilds the base records. Existing territories and media links are preserved (matched by placemark name).
- `npm run data:territories` — queries [Native Land Digital](https://native-land.ca) for the Indigenous territory at each unique location and bakes the names into the data. Requires a free API key: sign up at native-land.ca, then put `NATIVE_LAND_API_KEY=<key>` in `.env`. Results are cached in `scripts/.territory-cache.json`, so reruns only fetch missing locations.
- `npm run data:media` — merges `data/media-links.json` into the records. This is how Zenodo/audio/video links get attached as they become available:

```json
{
  "0002": {
    "zenodoUrl": "https://doi.org/10.5281/zenodo.XXXXXXX",
    "audioUrl": "https://example.com/0002-binaural.mp3",
    "youtubeId": "abc123XYZ"
  }
}
```

All three fields are optional per entry; the modal shows an empty state for anything missing.

Territory data is from Native Land Digital and does not represent official or legal boundaries (their disclaimer is shown in the modal).
