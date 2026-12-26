'use client';

import { useRef } from 'react';
import { startMarks } from '@/lib/marks';
import { usePictures } from '@/lib/usePictures';
import { Stack } from './Stack';
import { Toolbar } from './Toolbar';

export function Drawing() {
  const canvas = useRef<HTMLCanvasElement>(null);
  usePictures((pictures) => startMarks(canvas.current!, pictures));

  return (
    <section className="drawing wrap" aria-labelledby="drawing-title">
      <figure>
        <div
          className="window"
          role="img"
          aria-label="Illustration: a red rectangle, an arrow and the words “Two will do!” point out the chilies in the recipe, and a black box covers the amount of ghee."
        >
          <Toolbar size="720 × 2,700 px" tool="hide" />
          <div className="inside" aria-hidden="true">
            <Stack captures={['recipe', 'bus', 'umbrella', 'rain']} />
            <canvas className="marks" ref={canvas} />
          </div>
        </div>
        <figcaption>An illustration, not a screenshot of the app.</figcaption>
      </figure>
      <div>
        <h2 id="drawing-title">Point it out, or black it out</h2>
        <p>
          Draw on a capture before you share it, with arrows, rectangles, a pen and text. Whatever
          you draw can still be moved or changed afterwards.
        </p>
        <p>
          The black box is for what nobody else should see. It replaces the pixels under it, so what
          it hides isn’t in the picture you copy or save.
        </p>
      </div>
    </section>
  );
}
