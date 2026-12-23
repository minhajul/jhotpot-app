import { makeCanvas, type Pictures } from './pictures';
import { PAGE } from './recipe';
import { splitPages } from './stitch';

const W = PAGE.width;
// The part that is shown: its width, and the rows before and after the page break.
const [WIDTH, BEFORE, AFTER] = [330, 140, 120];

/** The first page break of the PDF, cut at the exact height and as the app does it. */
export function drawCuts({ scale: S, tall }: Pictures) {
  const whole = tall();
  const height = whole.height / S;
  const small = makeCanvas(W, height, 1, (c) => c.drawImage(whole, 0, 0, W, height), {
    willReadFrequently: true,
  });
  const pixels = small.getContext('2d')!.getImageData(0, 0, W, height);
  const [first] = splitPages(pixels, Math.floor((W * 841.89) / 595.28));

  const piece = (from: number, rows: number, size: number) =>
    makeCanvas(WIDTH, size, S, (c) =>
      c.drawImage(whole, 0, from * S, WIDTH * S, rows * S, 0, 0, WIDTH, rows),
    );
  const pair = (cut: number) => {
    // The page itself always has the same size, so ending early leaves white at the bottom.
    const rows = BEFORE - (first.limit - cut);
    return [piece(cut - rows, rows, BEFORE), piece(cut, AFTER, AFTER)];
  };
  return { plain: pair(first.limit), clean: pair(first.end) };
}
