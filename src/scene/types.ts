/** Landmarks along the road, in scroll order. Sections opt in with `data-stop`. */
export const stopIds = ['hero', 'ibm', 'longhorn', 'att', 'lumen', 'uw', 'exact', 'attentioflow', 'fetch', 'sightings', 'excel', 'contact'] as const;

export type StopId = (typeof stopIds)[number];

export interface World {
  /** Send the ship after the nearest cow. */
  abduct: () => void;
  dispose: () => void;
}

export interface WorldOptions {
  reducedMotion: boolean;
  onAbduct: (total: number) => void;
}
