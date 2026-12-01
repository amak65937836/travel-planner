import type { Day, Leg, TransportMode } from "../types";

const modeLabel: Record<TransportMode, string> = {
  flight: "Flight",
  mrt: "MRT",
  walk: "Walk",
  taxi: "Taxi",
  bus: "Bus",
};

function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function legFor(legs: Leg[], fromId: string, toId: string): Leg | undefined {
  return legs.find((l) => l.from === fromId && l.to === toId);
}

interface ItineraryProps {
  day: Day;
  isDone: (stopId: string) => boolean;
  onToggle: (stopId: string) => void;
  activeStopId: string | null;
  onSelectStop: (stopId: string) => void;
}

export function Itinerary({
  day,
  isDone,
  onToggle,
  activeStopId,
  onSelectStop,
}: ItineraryProps) {
  return (
    <ol className="itinerary">
      {day.stops.map((stop, index) => {
        const next = day.stops[index + 1];
        const leg = next ? legFor(day.legs, stop.id, next.id) : undefined;
        const done = isDone(stop.id);
        const active = activeStopId === stop.id;

        return (
          <li key={stop.id} className="itinerary-block">
            <article
              className={`stop ${done ? "is-done" : ""} ${active ? "is-active" : ""}`}
            >
              <button
                type="button"
                className="stop-check"
                aria-pressed={done}
                aria-label={done ? `Mark ${stop.name} not done` : `Mark ${stop.name} done`}
                onClick={() => onToggle(stop.id)}
              >
                <span className="stop-check-mark" aria-hidden="true">
                  {done ? "✓" : ""}
                </span>
              </button>

              <button
                type="button"
                className="stop-body"
                onClick={() => onSelectStop(stop.id)}
              >
                <div className="stop-meta">
                  <time dateTime={`${day.date}T${stop.time}`}>{stop.time}</time>
                  <span className={`stop-cat cat-${stop.category}`}>{stop.category}</span>
                </div>
                <h3>{stop.name}</h3>
                <p>{stop.note}</p>
              </button>
            </article>

            {leg && (
              <div className="transport" aria-label={`${modeLabel[leg.mode]} ${formatDuration(leg.durationMin)}`}>
                <span className="transport-line" aria-hidden="true" />
                <span className="transport-chip">
                  <strong>{modeLabel[leg.mode]}</strong>
                  <span>{leg.label}</span>
                  <em>{formatDuration(leg.durationMin)}</em>
                </span>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
