'use client';

import { useEffect, useRef, useState } from 'react';
import { SELECTION, startDesk, type Mode } from '@/lib/desk';
import { usePictures } from '@/lib/usePictures';
import { Keys } from './Keys';
import { Card, Stack } from './Stack';
import { Toolbar } from './Toolbar';

const MODES: { mode: Mode; name: string; keys: string; what: string }[] = [
  {
    mode: 'page',
    name: 'Entire page',
    keys: 'Shift Cmd 1',
    what: 'All of the page in the active window, from top to bottom.',
  },
  {
    mode: 'window',
    name: 'Active window',
    keys: 'Shift Cmd 2',
    what: 'The window you’re in, as it looks now. A setting leaves out browser tabs.',
  },
  {
    mode: 'selection',
    name: 'Selection',
    keys: 'Shift Cmd 6',
    what: 'A rectangle that you drag. Esc cancels.',
  },
];

export function Modes() {
  const [mode, setMode] = useState<Mode>('page');
  const [desk, setDesk] = useState<ReturnType<typeof startDesk>>();
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const size = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLCanvasElement>(null);

  usePictures((pictures) => {
    const started = startDesk(
      {
        source: source.current!,
        area: area.current!,
        picture: picture.current!,
        result: result.current!,
        map: map.current!,
        size: size.current!,
        card: card.current!,
      },
      pictures,
    );
    setDesk(started);
    return () => {
      started.stop();
      setDesk(undefined);
    };
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setSeen(true);
      },
      { threshold: 0.5 },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  // `seen` plays it again when it is first scrolled into view.
  useEffect(() => {
    desk?.show(mode);
  }, [desk, mode, seen]);

  return (
    <section className="modes wrap" aria-labelledby="modes-title">
      <h2 id="modes-title">Three ways to capture</h2>
      <fieldset>
        <legend className="hidden">Show a kind of capture</legend>
        {MODES.map((item) => (
          <label key={item.mode}>
            <input
              type="radio"
              name="mode"
              value={item.mode}
              checked={mode === item.mode}
              onChange={() => setMode(item.mode)}
            />{' '}
            <span className="name">{item.name}</span>{' '}
            <span className="keys">
              <Keys>{item.keys}</Keys>
            </span>{' '}
            <span className="what">{item.what}</span>
          </label>
        ))}
      </fieldset>
      <figure>
        <div className="desk" data-mode={mode} aria-hidden="true" ref={root}>
          <div className="menubar">
            <i />
            <i />
            <i />
            {/* The app's icon, as in its src/look.rs. */}
            <svg viewBox="0 0 18 18">
              <g fill="none" stroke="currentColor" strokeWidth="1.4">
                <rect x="2.7" y="2.2" width="8.6" height="8.1" rx="1.8" />
                <rect x="6.7" y="7.7" width="8.6" height="8.1" rx="1.8" />
              </g>
              <path d="M6 7h6v4H6z" fill="currentColor" />
            </svg>
            <b />
          </div>
          <div className="window front">
            <div className="bar">
              <i />
            </div>
            <canvas ref={source} />
            <div className="pick">
              <span>{SELECTION}</span>
            </div>
          </div>
          <div className="window preview">
            <Toolbar sizeRef={size} />
            <div className="inside">
              <Stack
                first={
                  <Card when="Not saved" on>
                    <canvas ref={card} />
                  </Card>
                }
                captures={['bus', 'umbrella', 'rain', 'teacup']}
              />
              <div className="shown" ref={area}>
                <div className="picture" ref={picture}>
                  <canvas ref={result} />
                </div>
                {/* The whole page at a glance, next to long captures. */}
                <div className="map">
                  <div>
                    <canvas ref={map} />
                    <i />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <figcaption>
          You can change these shortcuts in Settings, or turn them off. A capture opens on top of
          your other ones, where <Keys>Cmd C</Keys> copies it and <Keys>Cmd S</Keys> saves a
          full-resolution PNG. Or have it copied or saved to a folder straight away. This is an
          illustration, not a screenshot of the app.
        </figcaption>
      </figure>
    </section>
  );
}
