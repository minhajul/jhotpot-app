'use client';

import { useEffect, useRef, useState } from 'react';
import { sizeScene, startScene } from '@/lib/scene';
import { usePictures } from '@/lib/usePictures';

const CAPTIONS = [
  {
    title: 'It does the scrolling',
    text: 'Jhotpot goes to the top, takes a picture, and moves down by about 70% of the visible height. Then it waits for the page to settle and goes again, while a small panel shows the image growing.',
  },
  {
    title: 'It checks how far it got',
    text: 'Pages don’t always scroll as far as they’re asked to. So each new picture is compared with the last one. Thousands of small pieces have to agree on how far they moved. Green is where the two were joined.',
  },
  {
    title: 'Sticky bars show up once',
    text: 'The cut goes where nothing stays put or moves by itself. A menu or cookie bar stays put while the rest scrolls, so it isn’t repeated down the page.',
  },
  {
    title: 'Seven pictures, one image',
    text: 'The recipe site is made up, but the joining is real. Your browser compared these pictures when you opened this page, in a simpler way than the app does.',
  },
];

/** Instead of the last text, if the browser did not let us read the pictures. */
const NOT_COMPARED =
  'The recipe site is made up. Your browser keeps this page from reading pictures, so these were joined at distances worked out before. The app compares the real ones.';

/** `lib/scene.ts` moves everything in here, and changes which text is `on`. React only changes the last text. */
export function CaptureScene() {
  const scene = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const captions = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const flight = useRef<HTMLDivElement>(null);
  const [compared, setCompared] = useState(true);

  useEffect(() => sizeScene(scene.current!), []);

  usePictures(scene, (pictures) => {
    setCompared(pictures.compared);
    return startScene(
      {
        scene: scene.current!,
        stage: stage.current!,
        captions: [...captions.current!.children] as HTMLElement[],
        view: view.current!,
        progress: progress.current!,
        pile: pile.current!,
        flight: flight.current!,
      },
      pictures,
    );
  });

  return (
    <section className="scene" id="how" aria-label="How it captures an entire page" ref={scene}>
      <div className="stage wrap" ref={stage}>
        <div className="captions" ref={captions}>
          {CAPTIONS.map(({ title, text }, i) => (
            <div key={title} className={i ? undefined : 'on'}>
              <h2>{title}</h2>
              <p>{compared || i < CAPTIONS.length - 1 ? text : NOT_COMPARED}</p>
            </div>
          ))}
        </div>
        <div className="mac" aria-hidden="true">
          <div className="window">
            <div className="bar">
              <i />
            </div>
            <div className="view" ref={view} />
          </div>
        </div>
        {/* The app's own panel, larger than it is. */}
        <div className="panel">
          <div
            className="pile"
            role="img"
            aria-label="Illustration of the app’s progress panel: overlapping pictures of a long recipe page are joined into one tall image."
            ref={pile}
          >
            <noscript>
              <img src="/capture.webp" alt="" width={720} height={2700} />
            </noscript>
          </div>
          <div className="status" aria-hidden="true">
            <span ref={progress}>Finding the page…</span>
            <b>Stop</b>
          </div>
        </div>
        <div className="flight" aria-hidden="true" ref={flight} />
      </div>
    </section>
  );
}
