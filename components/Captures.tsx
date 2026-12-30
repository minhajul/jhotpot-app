'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CAPTURES, CARD, type Capture } from '@/lib/captures';
import { isCalm } from '@/lib/motion';
import { useSeen } from '@/lib/useSeen';
import { CapturePicture } from './CapturePicture';
import { Card } from './Stack';
import { Toolbar } from './Toolbar';

const ORDER: Capture[] = ['bus', 'umbrella', 'rain', 'teacup'];
/** When a card's picture was taken: how many days ago, and the time. The same as `when` on the card. */
const TAKEN: Partial<Record<Capture, [days: number, time: string]>> = {
  bus: [0, '11.47.00'],
  umbrella: [0, '09.12.31'],
  rain: [1, '18.30.08'],
  teacup: [1, '10.05.44'],
};

/** The file that a card gives away, with the name that Jhotpot suggests. Only call it in the browser. */
function fileName(capture: Capture) {
  const [days, time] = TAKEN[capture] ?? [0, '12.00.00'];
  const day = new Date();
  day.setDate(day.getDate() - days);
  const two = (n: number) => `${n}`.padStart(2, '0');
  const date = `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
  return `Jhotpot ${date} at ${time}.png`;
}

export function Captures() {
  const [selected, setSelected] = useState<Capture>('umbrella');
  const [attached, setAttached] = useState<Capture>();
  const [over, setOver] = useState(false);
  const [drawn, setDrawn] = useState(0); // How many cards have their picture.
  const desk = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const seen = useSeen(desk, 0.6);

  // Shows once how a card is dragged out. A card without its picture would fly blank.
  const ready = seen && drawn >= ORDER.length;
  useEffect(() => {
    if (!ready) return;
    const from = cards.current!.querySelector('[data-on] canvas');
    if (isCalm() || !from) return setAttached('umbrella');
    const flight = fly(from, desk.current!, slot.current!, () =>
      setAttached((now) => now ?? 'umbrella'),
    );
    return () => flight.cancel();
  }, [ready]);

  /** Dragging with a mouse. On touch screens it would get in the way of scrolling. */
  const drag = (e: PointerEvent<HTMLElement>, capture: Capture) => {
    if (e.pointerType === 'touch' || e.button) return;
    const card = e.currentTarget.querySelector('canvas')!;
    const [x, y] = [e.clientX, e.clientY];
    const done = new AbortController();
    let ghost: HTMLElement | undefined;
    const isOver = (m: { clientX: number; clientY: number }) => {
      const box = slot.current!.getBoundingClientRect();
      const inX = m.clientX > box.left && m.clientX < box.right;
      return inX && m.clientY > box.top && m.clientY < box.bottom;
    };
    const move = (m: globalThis.PointerEvent) => {
      // A click is never quite still.
      if (!ghost && Math.hypot(m.clientX - x, m.clientY - y) < 5) return;
      if (!ghost) {
        ghost = makeGhost(card, desk.current!);
        setSelected(capture);
      }
      ghost.style.translate = `${m.clientX - x}px ${m.clientY - y}px`;
      setOver(isOver(m));
    };
    const end = (m: globalThis.PointerEvent) => {
      done.abort();
      ghost?.remove();
      setOver(false);
      if (ghost && m.type === 'pointerup' && isOver(m)) setAttached(capture);
    };
    const { signal } = done;
    addEventListener('pointermove', move, { signal });
    addEventListener('pointerup', end, { signal });
    addEventListener('pointercancel', end, { signal });
  };

  return (
    <section className="captures wrap" aria-labelledby="captures-title">
      <h2 id="captures-title">Your captures, in one stack</h2>
      <div className="columns">
        <p>
          Choose <strong>Captures…</strong> in the menu to see what you saved, with the newest on
          top. Click a card, or go through them with the up and down arrow keys. You can draw on
          each one, copy it or save it again. The original stays as it is.
        </p>
        <p>
          To share one, drag its card into a folder, a mail or a chat. That gives away what you see,
          also before you save it. The captures stay ordinary files in your own folders. PDFs don’t
          show up here.
        </p>
      </div>
      <figure>
        <div className="desk sunny" ref={desk}>
          <div className="window app">
            <div aria-hidden="true">
              <Toolbar size="720 × 560 px" />
            </div>
            <div className="inside">
              <div className="stack">
                <div role="radiogroup" aria-label="Captures in the illustration" ref={cards}>
                  {ORDER.map((capture) => (
                    <label key={capture} onPointerDown={(e) => drag(e, capture)}>
                      <input
                        type="radio"
                        name="capture"
                        value={capture}
                        checked={selected === capture}
                        onChange={() => setSelected(capture)}
                      />
                      <span className="hidden">{CAPTURES[capture].name}</span>
                      <Card when={CAPTURES[capture].when} on={selected === capture}>
                        <CapturePicture
                          capture={capture}
                          onDrawn={() => setDrawn((n) => n + 1)}
                        />
                      </Card>
                    </label>
                  ))}
                </div>
              </div>
              <div className="page" aria-hidden="true">
                <CapturePicture capture={selected} width={1100} ratio={720 / 560} />
              </div>
            </div>
          </div>
          <div className="window message" aria-hidden="true">
            <div className="bar">
              <i />
              <span>New message</span>
            </div>
            <p>
              <span>To</span> Nadia
            </p>
            <p>Is this the one you lost?</p>
            <div className="slot" data-over={over || undefined} ref={slot}>
              {attached && (
                <>
                  <CapturePicture capture={attached} width={360} ratio={CARD} />
                  <span>{fileName(attached)}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <figcaption>
          An illustration with made-up captures. <span>Go on, drag a card into the message.</span>
        </figcaption>
      </figure>
    </section>
  );
}

/** A copy of a card, at the same place in the illustration. */
function makeGhost(card: HTMLCanvasElement, desk: HTMLElement) {
  const [a, b] = [card.getBoundingClientRect(), desk.getBoundingClientRect()];
  const ghost = document.createElement('canvas');
  ghost.className = 'ghost';
  ghost.width = card.width;
  ghost.height = card.height;
  ghost.getContext('2d')!.drawImage(card, 0, 0);
  ghost.style.left = `${a.left - b.left}px`;
  ghost.style.top = `${a.top - b.top}px`;
  ghost.style.width = `${a.width}px`;
  desk.append(ghost);
  return ghost;
}

/** Moves a copy of a card to the message, and calls `landed` there. */
function fly(card: Element, desk: HTMLElement, slot: HTMLElement, landed: () => void) {
  const ghost = makeGhost(card as HTMLCanvasElement, desk);
  const [a, b] = [ghost.getBoundingClientRect(), slot.getBoundingClientRect()];
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.top + b.height / 2 - a.top - a.height / 2;
  const animation = ghost.animate(
    [
      { translate: '0 0', scale: 1 },
      { translate: '0 0', scale: 1.08, offset: 0.2 },
      { translate: `${x}px ${y}px`, scale: 1.08 },
    ],
    { duration: 1700, delay: 500, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'backwards' },
  );
  animation.onfinish = () => {
    ghost.remove();
    landed();
  };
  animation.oncancel = () => ghost.remove();
  return animation;
}
