import { useMemo, useState } from "react";
import tripData from "./data/trip.json";
import type { Trip } from "./types";
import { useTripProgress } from "./hooks/useTripProgress";
import { Itinerary } from "./components/Itinerary";
import { TripMap } from "./components/TripMap";
import "./App.css";

const trip = tripData as Trip;

export default function App() {
  const [selectedDayId, setSelectedDayId] = useState(trip.days[0]?.id ?? "");
  const [showAllDays, setShowAllDays] = useState(false);
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const { percent, doneCount, totalCount, toggleStop, isDone, resetProgress, progress } =
    useTripProgress(trip);

  const selectedDay = useMemo(
    () => trip.days.find((d) => d.id === selectedDayId) ?? trip.days[0],
    [selectedDayId],
  );

  const doneIds = useMemo(
    () => new Set(Object.keys(progress).filter((id) => progress[id])),
    [progress],
  );

  return (
    <div className="app-shell">
      <div className="atmosphere" aria-hidden="true" />

      <header className="topbar">
        <div className="brand-block">
          <p className="brand">{trip.brand}</p>
          <h1>{trip.title}</h1>
          <p className="trip-dates">{trip.dates.label}</p>
        </div>

        <div className="progress-panel">
          <div className="progress-copy">
            <span>Trip progress</span>
            <strong>{percent}%</strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Trip completion"
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <p className="progress-count">
            {doneCount} of {totalCount} stops done
          </p>
          <button type="button" className="ghost-btn" onClick={resetProgress}>
            Reset
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="planner" aria-label="Daily itinerary">
          <div className="day-tabs" role="tablist" aria-label="Trip days">
            {trip.days.map((day) => (
              <button
                key={day.id}
                type="button"
                role="tab"
                aria-selected={selectedDayId === day.id}
                className={`day-tab ${selectedDayId === day.id ? "is-selected" : ""}`}
                onClick={() => {
                  setSelectedDayId(day.id);
                  setShowAllDays(false);
                  setActiveStopId(null);
                }}
              >
                <span>{day.label}</span>
                <small>{day.date.slice(5).replace("-", "/")}</small>
              </button>
            ))}
          </div>

          <div className="day-heading">
            <div>
              <h2>{selectedDay.subtitle}</h2>
              <p>{selectedDay.stops.length} stops planned</p>
            </div>
            <label className="map-toggle">
              <input
                type="checkbox"
                checked={showAllDays}
                onChange={(e) => setShowAllDays(e.target.checked)}
              />
              Map all days
            </label>
          </div>

          <Itinerary
            day={selectedDay}
            isDone={isDone}
            onToggle={toggleStop}
            activeStopId={activeStopId}
            onSelectStop={setActiveStopId}
          />
        </section>

        <section className="map-panel" aria-label="Map of stops">
          <div className="map-heading">
            <h2>{showAllDays ? "All stops" : selectedDay.label + " map"}</h2>
            <p>OpenStreetMap · MapLibre</p>
          </div>
          <TripMap
            days={trip.days}
            selectedDayId={selectedDay.id}
            showAllDays={showAllDays}
            doneIds={doneIds}
            activeStopId={activeStopId}
          />
        </section>
      </main>
    </div>
  );
}
