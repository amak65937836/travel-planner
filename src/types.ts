export type StopCategory =
  | "airport"
  | "transit"
  | "stay"
  | "food"
  | "sight";

export type TransportMode = "flight" | "mrt" | "walk" | "taxi" | "bus";

export interface Stop {
  id: string;
  name: string;
  time: string;
  category: StopCategory;
  note: string;
  lat: number;
  lng: number;
}

export interface Leg {
  from: string;
  to: string;
  mode: TransportMode;
  label: string;
  durationMin: number;
}

export interface Day {
  id: string;
  date: string;
  label: string;
  subtitle: string;
  stops: Stop[];
  legs: Leg[];
}

export interface Trip {
  id: string;
  title: string;
  brand: string;
  dates: {
    start: string;
    end: string;
    label: string;
  };
  origin: string;
  destination: string;
  days: Day[];
}

export type ProgressMap = Record<string, boolean>;
