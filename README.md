# Travel Planner

Browser app for a template **Hong Kong → Taipei** trip (Dec 17–19, 2026).

## Stack

- Vite + React + TypeScript
- MapLibre GL with free OpenStreetMap raster tiles
- Trip template in JSON; stop progress in `localStorage`
- No backend or API keys

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Features

- Daily itinerary with day tabs
- Map markers + route line for the selected day (or all days)
- Transport between stops (mode, label, estimated time)
- Mark stops done / not done with a trip progress %
