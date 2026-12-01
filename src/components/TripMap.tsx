import { useEffect, useRef } from "react";
import {
  GeoJSONSource,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
} from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Day, Stop } from "../types";

setWorkerUrl(maplibreWorkerUrl);

const OSM_STYLE = {
  version: 8 as const,
  name: "OSM Raster",
  glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
  sources: {
    osm: {
      type: "raster" as const,
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster" as const,
      source: "osm",
    },
  ],
};

interface TripMapProps {
  days: Day[];
  selectedDayId: string;
  showAllDays: boolean;
  doneIds: Set<string>;
  activeStopId: string | null;
}

function collectStops(days: Day[], selectedDayId: string, showAllDays: boolean): Stop[] {
  if (showAllDays) return days.flatMap((d) => d.stops);
  return days.find((d) => d.id === selectedDayId)?.stops ?? [];
}

function lineGeoJSON(stops: Stop[]) {
  return {
    type: "Feature" as const,
    geometry: {
      type: "LineString" as const,
      coordinates: stops.map((s) => [s.lng, s.lat]),
    },
    properties: {},
  };
}

function makeMarkerEl(order: number, done: boolean, active: boolean): HTMLDivElement {
  const el = document.createElement("div");
  el.className = `map-marker${done ? " is-done" : ""}${active ? " is-active" : ""}`;
  el.textContent = String(order);
  return el;
}

export function TripMap({
  days,
  selectedDayId,
  showAllDays,
  doneIds,
  activeStopId,
}: TripMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const readyRef = useRef(false);

  // Create map once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new MapLibreMap({
      container,
      style: OSM_STYLE,
      center: [121.55, 25.04],
      zoom: 11,
      attributionControl: { compact: true },
    });

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");
    mapRef.current = map;

    const onLoad = () => {
      if (!map.getSource("route")) {
        map.addSource("route", {
          type: "geojson",
          data: lineGeoJSON([]),
        });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          paint: {
            "line-color": "#0f766e",
            "line-width": 4,
            "line-opacity": 0.9,
            "line-dasharray": [1.5, 1.2],
          },
        });
      }
      readyRef.current = true;
      // Custom event so the sync effect can re-run after readiness
      container.dispatchEvent(new Event("map-ready"));
    };

    map.on("load", onLoad);

    return () => {
      readyRef.current = false;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync stops whenever inputs change (and when map becomes ready)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const apply = () => {
      const map = mapRef.current;
      if (!map || !readyRef.current) return;

      const stops = collectStops(days, selectedDayId, showAllDays);
      const routeSource = map.getSource("route") as GeoJSONSource | undefined;
      routeSource?.setData(lineGeoJSON(stops));

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = stops.map((stop, index) =>
        new Marker({
          element: makeMarkerEl(index + 1, doneIds.has(stop.id), stop.id === activeStopId),
          anchor: "center",
        })
          .setLngLat([stop.lng, stop.lat])
          .setPopup(new Popup({ offset: 16, closeButton: false }).setText(stop.name))
          .addTo(map),
      );

      if (stops.length === 0) return;
      const bounds = new LngLatBounds();
      stops.forEach((s) => bounds.extend([s.lng, s.lat]));
      // Avoid over-zooming a single-day Taipei cluster; allow wider for HK→TPE day 1
      map.fitBounds(bounds, {
        padding: 64,
        maxZoom: showAllDays || selectedDayId === "day-1" ? 8.5 : 12.5,
        duration: 650,
      });
    };

    apply();
    container.addEventListener("map-ready", apply);
    return () => container.removeEventListener("map-ready", apply);
  }, [days, selectedDayId, showAllDays, doneIds, activeStopId]);

  return <div className="trip-map" ref={containerRef} role="img" aria-label="Trip map" />;
}
