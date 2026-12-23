'use client';

import { useEffect, useRef, useState } from 'react';
import { startDesk, type Mode } from '@/lib/desk';
import { usePictures } from '@/lib/usePictures';
import { Keys } from './Keys';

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
    what: 'The window you’re in, just as it looks now.',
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
  const picture = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLCanvasElement>(null);
  const size = useRef<HTMLSpanElement>(null);

  usePictures((pictures) => {
    const started = startDesk(
      {
        source: source.current!,
        picture: picture.current!,
        result: result.current!,
        size: size.current!,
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
            <svg viewBox="0 0 20 20">
              <path
                d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="10" cy="10" r="3.2" fill="currentColor" />
            </svg>
            <b />
          </div>
          <div className="window front">
            <div className="bar">
              <i />
            </div>
            <canvas ref={source} />
            <div className="pick" />
          </div>
          <div className="window preview">
            <div className="bar">
              <i />
              <span>Jhotpot</span>
            </div>
            <div className="picture" ref={picture}>
              <canvas ref={result} />
            </div>
            <div className="buttons">
              <span ref={size} />
              <b>Copy</b>
              <b>Save PNG</b>
              <b>Save PDF</b>
              <b>Close</b>
            </div>
          </div>
        </div>
        <figcaption>
          Each capture opens in a preview. <Keys>Cmd C</Keys> copies it and <Keys>Cmd S</Keys> saves
          a full-resolution PNG. This is an illustration, not a screenshot of the app.
        </figcaption>
      </figure>
    </section>
  );
}
