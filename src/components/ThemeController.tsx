import { useEffect } from 'react';
import { startTimeTheme } from '../lib/timeTheme';

export const ThemeController: React.FC = () => {
  useEffect(startTimeTheme, []);
  return null;
};
