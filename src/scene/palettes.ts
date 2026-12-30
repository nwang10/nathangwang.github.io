import { Color } from 'three';
import type { TimeTheme } from '../lib/timeTheme';

const define = (p: {
  colors: Record<ColorKey, string>;
  values: Record<ValueKey, number>;
}) => ({
  colors: Object.fromEntries(
    Object.entries(p.colors).map(([key, hex]) => [key, new Color(hex)])
  ) as Record<ColorKey, Color>,
  values: p.values
});

export type ColorKey =
  | 'skyTop'
  | 'skyMid'
  | 'horizon'
  | 'ground'
  | 'hill'
  | 'tree'
  | 'sun'
  | 'ambientSky'
  | 'ambientGround'
  | 'beam'
  | 'letter';

export type ValueKey = 'sunPower' | 'ambientPower' | 'stars' | 'beamAlpha' | 'spot' | 'sunHeight';

export type Palette = ReturnType<typeof define>;

export const palettes: Record<TimeTheme, Palette> = {
  morning: define({
    colors: {
      skyTop: '#5b9bc0',
      skyMid: '#f3b8a0',
      horizon: '#ffe0a6',
      ground: '#7d9c48',
      hill: '#6d8f57',
      tree: '#3f6b43',
      sun: '#ffc988',
      ambientSky: '#ffe3d0',
      ambientGround: '#6b7a45',
      beam: '#fffbd0',
      letter: '#ffffff'
    },
    values: { sunPower: 2.6, ambientPower: 1.7, stars: 0, beamAlpha: 0.5, spot: 60, sunHeight: 0.16 }
  }),
  day: define({
    colors: {
      skyTop: '#2a84c4',
      skyMid: '#7cc0e2',
      horizon: '#d9f0f2',
      ground: '#7bab3e',
      hill: '#64993f',
      tree: '#2f6b38',
      sun: '#fff4d6',
      ambientSky: '#dff1ff',
      ambientGround: '#7c8f4d',
      beam: '#ffffe0',
      letter: '#ffffff'
    },
    values: { sunPower: 2.9, ambientPower: 1.9, stars: 0, beamAlpha: 0.55, spot: 40, sunHeight: 0.42 }
  }),
  night: define({
    colors: {
      skyTop: '#04192a',
      skyMid: '#12525f',
      horizon: '#e98c58',
      ground: '#2c5a3c',
      hill: '#1b4743',
      tree: '#12362f',
      sun: '#9fd0dc',
      ambientSky: '#3f8791',
      ambientGround: '#24443a',
      beam: '#f3f58f',
      letter: '#fff3dc'
    },
    values: { sunPower: 1.5, ambientPower: 1.9, stars: 1, beamAlpha: 0.42, spot: 520, sunHeight: 0.2 }
  })
};
