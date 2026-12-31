'use client';

import { useRef } from 'react';
import { AFTER, BEFORE, WIDTH, drawCuts } from '@/lib/cuts';
import { usePictures } from '@/lib/usePictures';

/** Two empty pieces of paper that keep the room until the real ones are drawn. */
const PAPER = (
  <>
    <canvas width={WIDTH} height={BEFORE} />
    <canvas width={WIDTH} height={AFTER} />
  </>
);

export function PdfCuts() {
  const plain = useRef<HTMLDivElement>(null);
  const clean = useRef<HTMLDivElement>(null);

  usePictures(plain, (pictures) => {
    const cuts = drawCuts(pictures);
    plain.current!.replaceChildren(...cuts.plain);
    clean.current!.replaceChildren(...cuts.clean);
  });

  return (
    <section className="cuts wrap" aria-labelledby="cuts-title">
      <div>
        <h2 id="cuts-title">PDF pages that end between lines</h2>
        <p>
          Saved as a PDF, a tall capture is split into pages. Where it can, Jhotpot ends a page a
          little early, so the cut doesn’t go through a line of text. Pages are A4, but you can
          choose US Letter or one long page.
        </p>
      </div>
      <figure>
        <div
          className="cut"
          role="img"
          aria-label="Illustration: a page break that slices through a line of the ingredients list."
          ref={plain}
        >
          {PAPER}
        </div>
        <figcaption>Cut at exactly A4</figcaption>
      </figure>
      <figure>
        <div
          className="cut"
          role="img"
          aria-label="Illustration: the same page break, moved up into the space above that line."
          ref={clean}
        >
          {PAPER}
        </div>
        <figcaption>Cut by Jhotpot</figcaption>
      </figure>
    </section>
  );
}
