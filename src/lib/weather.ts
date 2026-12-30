export interface Weather {
  temperature: number;
  description: string;
}

const describe = (code: number): string => {
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly cloudy';
  if (code === 3) return 'overcast';
  if (code <= 48) return 'foggy';
  if (code <= 57) return 'drizzling';
  if (code <= 67) return 'raining';
  if (code <= 77) return 'snowing';
  if (code <= 82) return 'showers';
  if (code <= 86) return 'snow showers';
  return 'thunderstorms';
};

/** Current conditions in Durham, from Open-Meteo (no key needed). */
export const fetchDurhamWeather = async (): Promise<Weather> => {
  const response = await fetch(
    'https://api.open-meteo.com/v1/forecast?latitude=35.99&longitude=-78.9&current=temperature_2m,weather_code&temperature_unit=fahrenheit'
  );
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
  const { current } = await response.json();
  return { temperature: Math.round(current.temperature_2m), description: describe(current.weather_code) };
};
