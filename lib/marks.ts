import { clamp, isCalm, smooth } from './motion';
import type { Pictures } from './pictures';
import { PAGE } from './recipe';

const W = PAGE.width;
// The rows of the page that are shown.
const [TOP, HEIGHT] = [1077, 323];
const RED = '#e62924'; // The app's first colour.

/** How far a mark is drawn when `t` goes from 0 to 1. Each has its own turn. */
const turn = (t: number, from: number, to: number) => smooth(clamp((t - from) / (to - from)));

/** Draws the marks in page coordinates. */
function drawMarks(c: CanvasRenderingContext2D, t: number) {
  c.strokeStyle = c.fillStyle = RED;
  c.lineWidth = 5;
  c.lineCap = c.lineJoin = 'round';

  const box = turn(t, 0, 0.2);
  if (box) c.strokeRect(62, 1270, 182 * box, 38 * box);

  const arrow = turn(t, 0.22, 0.42);
  const [x0, y0, x1, y1] = [402, 1196, 262, 1274];
  if (arrow) {
    const [x, y] = [x0 + (x1 - x0) * arrow, y0 + (y1 - y0) * arrow];
    const angle = Math.atan2(y1 - y0, x1 - x0);
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x - Math.cos(angle) * 12, y - Math.sin(angle) * 12);
    c.stroke();
    c.beginPath();
    c.moveTo(x, y);
    for (const side of [-0.5, 0.5]) {
      c.lineTo(x - Math.cos(angle + side) * 24, y - Math.sin(angle + side) * 24);
    }
    c.fill();
  }

  const text = 'Two will do!';
  c.font = '700 30px "Anek", system-ui, sans-serif';
  c.textAlign = 'left';
  c.fillText(text.slice(0, Math.round(text.length * clamp((t - 0.44) / 0.2))), 412, 1200);

  const hide = turn(t, 0.72, 0.9);
  c.fillStyle = '#000';
  if (hide) c.fillRect(546, 1312, 140 * hide, 32);

  // The box has just been drawn, so it is still selected.
  c.globalAlpha = turn(t, 0.9, 1);
  c.lineWidth = 2.5;
  c.strokeStyle = '#0a66e8';
  c.fillStyle = '#fff';
  for (const x of [546, 686]) {
    for (const y of [1312, 1344]) {
      c.beginPath();
      c.arc(x, y, 6, 0, 7);
      c.fill();
      c.stroke();
    }
  }
  c.globalAlpha = 1;
}

/** Shows a capture that is being drawn on, once, when it is first seen. */
export function startMarks(el: HTMLCanvasElement, { scale: S, tall }: Pictures) {
  const whole = tall();
  el.width = W * S;
  el.height = HEIGHT * S;
  const c = el.getContext('2d')!;
  const draw = (t: number) => {
    c.setTransform(S, 0, 0, S, 0, -TOP * S);
    c.drawImage(whole, 0, TOP * S, W * S, HEIGHT * S, 0, TOP, W, HEIGHT);
    drawMarks(c, t);
  };

  let request = 0;
  const play = () => {
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const t = clamp((now - start) / 4200);
      draw(t);
      if (t < 1) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
  };
  draw(isCalm() ? 1 : 0);
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (!isCalm()) play();
    },
    { threshold: 0.7 },
  );
  observer.observe(el);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(request);
  };
}
