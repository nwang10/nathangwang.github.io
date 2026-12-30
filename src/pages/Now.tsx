import { useEffect, useState } from 'react';
import { onRepeat, reading } from '../data/now';
import { fetchLatestCommit, type LatestCommit } from '../lib/github';
import { fetchDurhamWeather, type Weather } from '../lib/weather';

type Loaded<T> = T | 'loading' | 'failed';

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const timeAgo = (timestamp: string) => {
  const minutes = (Date.parse(timestamp) - Date.now()) / 60_000;
  if (minutes > -60) return relative.format(Math.round(minutes), 'minute');
  if (minutes > -1440) return relative.format(Math.round(minutes / 60), 'hour');
  return relative.format(Math.round(minutes / 1440), 'day');
};

const durhamTime = () => new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });

const useLoaded = <T,>(load: () => Promise<T>) => {
  const [value, setValue] = useState<Loaded<T>>('loading');
  useEffect(() => {
    let current = true;
    load().then(
      (result) => current && setValue(result),
      () => current && setValue('failed')
    );
    return () => {
      current = false;
    };
  }, [load]);
  return value;
};

export const Now: React.FC = () => {
  const commit = useLoaded<LatestCommit>(fetchLatestCommit);
  const weather = useLoaded<Weather>(fetchDurhamWeather);
  const [clock, setClock] = useState(durhamTime);

  useEffect(() => {
    window.scrollTo(0, 0);
    const interval = setInterval(() => setClock(durhamTime()), 10_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="now">
      <h1>Right now</h1>
      <div className="now-grid">
        <section>
          <h2>Latest commit</h2>
          {commit === 'loading' && <p className="muted">Asking GitHub…</p>}
          {commit === 'failed' && (
            <p>
              GitHub isn't answering. See it all on <a href="https://github.com/nwang10">my profile</a>.
            </p>
          )}
          {typeof commit === 'object' && (
            <>
              <p className="now-big">{commit.message}</p>
              <p>
                <a href={commit.url} target="_blank" rel="noopener noreferrer">
                  {commit.repo}
                </a>
                , {timeAgo(commit.timestamp)}
              </p>
            </>
          )}
        </section>
        <section>
          <h2>Durham, North Carolina</h2>
          <p className="now-big">{clock}</p>
          {typeof weather === 'object' && (
            <p>
              {weather.temperature}°F and {weather.description}. Weather from <a href="https://open-meteo.com/">Open-Meteo</a>.
            </p>
          )}
        </section>
        <section>
          <h2>Reading</h2>
          <ul>
            {reading.map((book) => (
              <li key={book.title}>
                <a href={book.url} target="_blank" rel="noopener noreferrer">
                  {book.title}
                </a>
                , {book.author}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>On repeat</h2>
          <ul>
            {onRepeat.map((song) => (
              <li key={song.track}>
                {song.track}, {song.artist}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
};
