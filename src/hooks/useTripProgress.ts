import { useCallback, useEffect, useMemo, useState } from "react";
import type { ProgressMap, Trip } from "../types";

const storageKey = (tripId: string) => `travel-planner:progress:${tripId}`;

function loadProgress(tripId: string): ProgressMap {
  try {
    const raw = localStorage.getItem(storageKey(tripId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProgressMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function useTripProgress(trip: Trip) {
  const [progress, setProgress] = useState<ProgressMap>(() =>
    loadProgress(trip.id),
  );

  useEffect(() => {
    setProgress(loadProgress(trip.id));
  }, [trip.id]);

  useEffect(() => {
    localStorage.setItem(storageKey(trip.id), JSON.stringify(progress));
  }, [trip.id, progress]);

  const allStopIds = useMemo(
    () => trip.days.flatMap((day) => day.stops.map((stop) => stop.id)),
    [trip.days],
  );

  const doneCount = useMemo(
    () => allStopIds.filter((id) => progress[id]).length,
    [allStopIds, progress],
  );

  const totalCount = allStopIds.length;
  const percent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const toggleStop = useCallback((stopId: string) => {
    setProgress((prev) => ({ ...prev, [stopId]: !prev[stopId] }));
  }, []);

  const isDone = useCallback(
    (stopId: string) => Boolean(progress[stopId]),
    [progress],
  );

  const resetProgress = useCallback(() => {
    setProgress({});
  }, []);

  return {
    progress,
    doneCount,
    totalCount,
    percent,
    toggleStop,
    isDone,
    resetProgress,
  };
}
