'use client';

import { useRef, useState } from 'react';
import { startBench, type Readout } from '@/lib/bench';
import { usePictures } from '@/lib/usePictures';

export function Bench() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const bench = useRef<ReturnType<typeof startBench>>(null);
  const [readout, setReadout] = useState<Readout>();
  const [blocked, setBlocked] = useState(false);
  const [tooFar, setTooFar] = useState(false);

  usePictures((pictures) => {
    // It would find that nothing matches, so leave it out.
    if (!pictures.compared) return setBlocked(true);
    const started = startBench(canvas.current!, slider.current!, setReadout, pictures);
    bench.current = started;
    return () => {
      started.stop();
      bench.current = null;
    };
  });

  return (
    <section className="wrap bench-wrap" aria-labelledby="try-title" hidden={blocked}>
      <div className="bench">
        <div className="try-text">
          <h2 id="try-title">Line one up yourself</h2>
          <p>
            Two pictures of the same page, one scroll apart. Slide the second until the rows agree.
            A long green bar is a match, a short red one isn’t.
          </p>
        </div>
        <div className="table">
          <canvas
            role="img"
            aria-label="Two overlapping pictures of the recipe page, with a bar beside each overlapping row that shows whether it matches."
            ref={canvas}
          />
        </div>
        <div className="controls">
          <label htmlFor="offset">Distance scrolled</label>
          {/* Not controlled by React: it moves on every frame while looking for the match. */}
          <input
            id="offset"
            type="range"
            min={240}
            max={540}
            defaultValue={330}
            onInput={() => bench.current?.slide()}
            ref={slider}
          />
          <p className="readout" role="status">
            {readout?.strong && (
              <>
                <b>{readout.strong}</b>
                <br />
              </>
            )}
            {readout?.text}
          </p>
          <p className="actions">
            <button className="button" type="button" onClick={() => bench.current?.find()}>
              Find the match
            </button>
            <button
              className="plain"
              type="button"
              aria-pressed={tooFar}
              onClick={() => {
                if (!bench.current) return;
                bench.current.scrollTooFar(!tooFar);
                setTooFar(!tooFar);
              }}
            >
              Scroll too far
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
