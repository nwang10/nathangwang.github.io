import { useSyncExternalStore } from 'react';

export type TimeTheme = 'morning' | 'day' | 'night';

export const timeThemes: TimeTheme[] = ['morning', 'day', 'night'];

export const getTimeTheme = (hour = new Date().getHours()): TimeTheme => {
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 17) return 'day';
  return 'night';
};

// The visitor's clock decides until they pick a time themselves.
let override: TimeTheme | null = null;
let current: TimeTheme = getTimeTheme();
const listeners = new Set<() => void>();

const refresh = () => {
  const next = override ?? getTimeTheme();
  document.documentElement.classList.remove(...timeThemes);
  document.documentElement.classList.add(next);
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
};

export const startTimeTheme = (): (() => void) => {
  refresh();
  const interval = setInterval(refresh, 60_000);
  return () => clearInterval(interval);
};

export const cycleTimeTheme = (): void => {
  override = timeThemes[(timeThemes.indexOf(current) + 1) % timeThemes.length];
  refresh();
};

export const currentTimeTheme = (): TimeTheme => current;

export const subscribeTimeTheme = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useTimeTheme = (): TimeTheme =>
  useSyncExternalStore(subscribeTimeTheme, currentTimeTheme);
