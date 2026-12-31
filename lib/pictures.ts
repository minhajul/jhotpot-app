import { nextTask } from './motion';
import { PAGE, drawFooter, drawHeader, drawPage } from './recipe';
import { align, signature, type Signature } from './stitch';

const { width: W, height: H, view: V, header: TOP, footer: BOTTOM } = PAGE;

/** One picture of the page, and how it joins the one before it. */
export type Shot = { y: number; seam: number; moved: number };

/** Everything the illustrations share. Made once, in the browser. */
export type Pictures = {
  /** Sharpness of the pictures that are shown. The comparison always runs at 1. */
  scale: number;
  page: HTMLCanvasElement;
  header: HTMLCanvasElement;
  footer: HTMLCanvasElement;
  shots: Shot[];
  /** Whether the browser let us read the pictures, so that they were really compared. */
  compared: boolean;
  /** What a window shows when the page is scrolled to `y`. */
  view: (y: number) => HTMLCanvasElement;
  /** All pictures joined. */
  tall: () => HTMLCanvasElement;
};

export function makeCanvas(
  width: number,
  height: number,
  scale: number,
  draw: (c: CanvasRenderingContext2D) => void,
  options?: CanvasRenderingContext2DSettings,
) {
  const el = document.createElement('canvas');
  el.width = Math.round(width * scale);
  el.height = Math.round(height * scale);
  const c = el.getContext('2d', options)!;
  c.scale(scale, scale);
  draw(c);
  return el;
}

/** The window at `y` as numbers, for the comparison. */
export function readView(y: number): Signature {
  const el = makeCanvas(
    W,
    V,
    1,
    (c) => {
      c.save();
      c.translate(0, -y);
      drawPage(c);
      c.restore();
      drawHeader(c);
      c.translate(0, V - BOTTOM);
      drawFooter(c);
    },
    { willReadFrequently: true },
  );
  return signature(el.getContext('2d')!.getImageData(0, 0, W, V));
}

// How far the page is asked to move, and how far it "really" moves. As in the app, the request is
// 70% of the height, not counting sticky bars once they are known.
const FIRST = Math.round(V * 0.7);
export const STEP = Math.round((V - TOP - BOTTOM) * 0.7);
const MOVES = [417, 344, 339, 341, 342, 317];
/** Where the comparison finds the seams, for browsers that do not let us read the pictures. */
const SEAMS = [99, 130, 129, 131, 131, 143];

/** Reads and compares the pictures, in short tasks so that the page stays responsive. */
async function capture() {
  await nextTask(); // Drawing the page itself was a task.
  let y = 0;
  let last = readView(0);
  const shots: Shot[] = [{ y: 0, seam: 0, moved: 0 }];
  for (const move of MOVES) {
    await nextTask();
    const now = readView(y + move);
    await nextTask();
    const match = align(last, now, shots.length > 1 ? STEP : FIRST);
    if (!match) break; // Same rule as the app: keep what fits, never guess.
    y += match.offset;
    shots.push({ y, seam: match.seam, moved: match.offset });
    last = now;
  }
  return shots;
}

/** The same result without comparing anything. */
function knownShots() {
  let y = 0;
  const shots: Shot[] = [{ y: 0, seam: 0, moved: 0 }];
  MOVES.forEach((moved, i) => {
    y += moved;
    shots.push({ y, seam: SEAMS[i], moved });
  });
  return shots;
}

/** Some privacy settings block reading a canvas, or return noise. Then nothing fits together. */
async function captureOrKnown() {
  const shots = await capture().catch(() => []);
  const compared = MOVES.every((move, i) => shots[i + 1]?.moved === move);
  return { shots: compared ? shots : knownShots(), compared };
}

async function build(): Promise<Pictures> {
  await document.fonts.load('800 40px Anek').catch(() => {});
  const scale = innerWidth < 700 ? 1.5 : 2;
  const page = makeCanvas(W, H, scale, drawPage);
  const header = makeCanvas(W, TOP, scale, drawHeader);
  const footer = makeCanvas(W, BOTTOM, scale, drawFooter);

  const drawView = (c: CanvasRenderingContext2D, y: number, at = 0) => {
    c.drawImage(page, 0, y * scale, W * scale, V * scale, 0, at, W, V);
    c.drawImage(header, 0, at, W, TOP);
    c.drawImage(footer, 0, at + V - BOTTOM, W, BOTTOM);
  };

  const { shots, compared } = await captureOrKnown();
  tellCompared(compared);
  let tall: HTMLCanvasElement | undefined;
  return {
    scale,
    page,
    header,
    footer,
    shots,
    compared,
    view: (y) => makeCanvas(W, V, scale, (c) => drawView(c, y)),
    tall: () =>
      (tall ??= makeCanvas(W, shots[shots.length - 1].y + V, scale, (c) => {
        for (const { y, seam } of shots) {
          c.save();
          c.beginPath();
          c.rect(0, y + seam, W, V - seam);
          c.clip();
          drawView(c, y, y);
          c.restore();
        }
      })),
  };
}

let tellCompared: (compared: boolean) => void;
/** Whether the browser let us read the pictures. Waits until something needs them, but does not ask for them. */
export const wereCompared = new Promise<boolean>((done) => (tellCompared = done));

let pictures: Promise<Pictures> | undefined;
/** Makes the pictures when they are first needed. */
export const loadPictures = () => (pictures ??= build());
