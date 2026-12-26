import { INK, SOFT, box, dot, lines, text, type Context } from './draw';
import type { Pictures } from './pictures';
import { PAGE } from './recipe';

// The other captures in the illustrations. All of them are made up, and drawn here.

const W = PAGE.width;
const H = 560;
const BLUE = '#1f4e8c';

const STOPS: [string, string, string, string][] = [
  ['River Road', '6:10', '6:40', '22:10'],
  ['Mango Lane', '6:18', '6:48', '22:18'],
  ['Post Office', '6:25', '6:55', '22:25'],
  ['Teacup Corner', '6:31', '7:01', '22:31'],
  ['Old Market', '6:42', '7:12', '22:42'],
];
/** The timetable as text, the way it is pasted. */
export const TIMETABLE = [['Stop', 'First', 'Next', 'Last'], ...STOPS];

function bus(c: Context) {
  box(c, 0, 0, W, H, '#fff');
  box(c, 0, 0, W, 132, BLUE);
  box(c, 40, 34, 92, 64, '#ffce4a', 12);
  text(c, '27', 86, 82, 44, 800, INK, 'center');
  text(c, 'River Road to Old Market', 158, 66, 32, 800, '#fff');
  text(c, 'Every 30 minutes, also in the rain', 158, 98, 19, 500, '#c9dcf2');
  TIMETABLE.forEach(([stop, ...times], i) => {
    const y = 192 + i * 60;
    text(c, stop, 40, y, i ? 24 : 18, i ? 600 : 500, i ? INK : SOFT);
    times.forEach((time, k) =>
      text(c, time, 430 + k * 125, y, i ? 24 : 18, i ? 400 : 500, i ? INK : SOFT, 'right'),
    );
    box(c, 40, y + 20, W - 80, 1.5, '#dfe5ec');
  });
}

function umbrella(c: Context) {
  box(c, 0, 0, W, H, '#ffce4a');
  text(c, 'LOST', 44, 168, 158, 800);
  lines(c, ['One blue umbrella,', 'last seen on bus 27.'], 48, 238, 33, 42, 600);
  lines(c, ['It has a wooden handle and', 'opens when it feels like it.'], 48, 336, 24, 33, 400);
  box(c, 48, 430, 268, 64, INK, 10);
  text(c, 'Ask at Teacup Corner', 182, 470, 24, 700, '#fff', 'center');
  c.save();
  c.translate(548, 300);
  c.rotate(0.28);
  c.strokeStyle = '#7a4a1e';
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, -150);
  c.lineTo(0, 140);
  c.arc(-24, 140, 24, 0, Math.PI);
  c.stroke();
  c.fillStyle = BLUE;
  c.beginPath();
  c.arc(0, 0, 150, Math.PI, 0);
  for (const x of [100, 0, -100]) c.arc(x, 0, 50, 0, Math.PI, true);
  c.fill();
  c.restore();
}

function rain(c: Context) {
  box(c, 0, 0, W, H, '#28465c');
  text(c, 'Rain', 44, 128, 104, 800, '#fff');
  text(c, 'until Friday, then more rain', 48, 176, 30, 500, '#a9cde2');
  const days: [string, number][] = [
    ['Mon', 34],
    ['Tue', 61],
    ['Wed', 88],
    ['Thu', 52],
    ['Fri', 20],
    ['Sat', 73],
    ['Sun', 95],
  ];
  days.forEach(([day, amount], i) => {
    const x = 48 + i * 91;
    const height = amount * 2.1;
    box(c, x, 470 - height, 66, height, i === 4 ? '#ffce4a' : '#a9cde2', 8);
    text(c, `${amount}`, x + 33, 458 - height, 22, 700, '#fff', 'center');
    text(c, day, x + 33, 506, 21, 500, '#a9cde2', 'center');
  });
}

function teacup(c: Context) {
  box(c, 0, 0, W, H, '#f3e9dc');
  dot(c, 250, 432, 190, 'rgba(60,20,0,.13)', 26);
  dot(c, 240, 418, 178, '#fff', 28);
  dot(c, 240, 414, 118, '#e4d9c4', 15);
  c.strokeStyle = '#c8331f';
  c.lineWidth = 24;
  c.beginPath();
  c.arc(362, 290, 50, -1.7, 1.75);
  c.stroke();
  c.fillStyle = '#c8331f';
  c.beginPath();
  c.moveTo(108, 206);
  c.bezierCurveTo(112, 360, 160, 412, 240, 412);
  c.bezierCurveTo(320, 412, 368, 360, 372, 206);
  c.fill();
  dot(c, 240, 206, 132, '#a32615', 26);
  dot(c, 240, 210, 116, '#8a4a1c', 19);
  text(c, 'Teacup', 452, 200, 54, 800);
  text(c, 'large, red', 454, 238, 26, 500, SOFT);
  lines(c, ['Also good for', 'measuring rice.'], 454, 300, 24, 33, 400);
  box(c, 452, 372, 176, 60, '#2f6b43', 10);
  text(c, 'Sold out', 540, 410, 24, 700, '#fff', 'center');
}

const DRAWN = { bus, umbrella, rain, teacup };
export type Capture = 'recipe' | keyof typeof DRAWN;

export const CAPTURES: Record<Capture, { name: string; when: string; height: number }> = {
  recipe: { name: 'Khichuri recipe', when: 'Not saved', height: PAGE.height },
  bus: { name: 'Bus timetable', when: 'Today at 11:47', height: H },
  umbrella: { name: 'Lost umbrella', when: 'Today at 9:12', height: H },
  rain: { name: 'Weather', when: 'Yesterday at 18:30', height: H },
  teacup: { name: 'Teacup', when: 'Yesterday at 10:05', height: H },
};

/** What a card shows: the full width, from the top. Width divided by height, as in the app. */
export const CARD = 148 / 104;

/**
 * Draws a capture from its top into a canvas, `width` pixels wide. `ratio` is the shape of the part
 * that is shown.
 */
export function drawCapture(
  el: HTMLCanvasElement,
  capture: Capture,
  { scale, tall }: Pictures,
  width: number,
  ratio: number,
) {
  el.width = Math.round(width);
  el.height = Math.round(width / ratio);
  const c = el.getContext('2d')!;
  c.scale(width / W, width / W);
  if (capture === 'recipe') {
    const rows = W / ratio;
    c.drawImage(tall(), 0, 0, W * scale, rows * scale, 0, 0, W, rows);
  } else {
    DRAWN[capture](c);
  }
}
