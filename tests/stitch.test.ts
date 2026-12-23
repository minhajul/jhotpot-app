import assert from 'node:assert/strict';
import { test } from 'node:test';
import { align, signature, splitPages } from '../lib/stitch.ts';

const WIDTH = 96;
const VIEW = 300;
const HEADER = 24;
const FOOTER = 20;

type Row = (x: number) => number;

/** A picture made of grey rows. */
function picture(height: number, row: (y: number) => Row) {
  const data = new Uint8ClampedArray(WIDTH * height * 4).fill(255);
  for (let y = 0; y < height; y++) {
    const grey = row(y);
    for (let x = 0; x < WIDTH; x++) data.fill(grey(x), (y * WIDTH + x) * 4, (y * WIDTH + x) * 4 + 3);
  }
  return { width: WIDTH, height, data };
}

const white: Row = () => 255;
/** Blocks of grey that are different for every seed, and always the same for one seed. */
const noise = (seed: number): Row => (x) => {
  const n = Math.sin(seed * 127.1 + Math.floor(x / 4) * 311.7) * 43758.5453;
  return Math.floor((n - Math.floor(n)) * 256);
};
/** Lines of "text", 12 rows high with 8 plain rows between them. */
const text = (y: number): Row => (y % 20 < 12 ? noise(y) : white);

/** What a window shows of `page` at `top`, with bars that stay in place if `bars` is set. */
const view = (page: (y: number) => Row, top: number, bars = false) =>
  signature(
    picture(VIEW, (y) => {
      if (bars && y < HEADER) return noise(9000 + y);
      if (bars && y >= VIEW - FOOTER) return noise(9500 + y);
      return page(top + y);
    }),
  );

test('finds how far the page moved, to the pixel', () => {
  for (const moved of [1, 57, 140, 210]) {
    assert.equal(align(view(text, 0), view(text, moved), moved)?.offset, moved);
  }
});

test('measures the real distance when the page did not move as far as asked', () => {
  assert.equal(align(view(text, 400), view(text, 583), 200)?.offset, 183);
});

test('joins between sticky bars, so that neither is repeated', () => {
  const moved = 150;
  const match = align(view(text, 0, true), view(text, moved, true), moved);
  assert.ok(match);
  assert.equal(match.offset, moved);
  assert.ok(match.seam >= HEADER, 'the header of the new picture is left out');
  assert.ok(match.seam + moved < VIEW - FOOTER, 'the footer of the old picture is left out');
});

test('does not join through a line of text', () => {
  for (let moved = 100; moved < 120; moved++) {
    const match = align(view(text, 0), view(text, moved), moved);
    assert.ok(match);
    assert.ok((moved + match.seam) % 20 >= 12, `moved ${moved}: row ${moved + match.seam} is plain`);
  }
});

test('gives no match when the pictures share nothing', () => {
  assert.equal(align(view(text, 0), view(text, 1000), 200), null);
});

test('gives no match on a blank page', () => {
  assert.equal(align(view(() => white, 0), view(() => white, 100), 100), null);
});

test('gives no match when a single line is all there is to go by', () => {
  const rule = (y: number) => (y === 200 ? noise(1) : white);
  assert.equal(align(view(rule, 0), view(rule, 100), 100), null);
});

test('gives no match when only a small strip fits', () => {
  const moved = 100;
  // Rows 150 to 190 are the same page; everything around them has changed.
  const changed = (y: number) => (y >= 150 && y < 190 ? text(y) : text(y + 5000));
  assert.equal(align(view(text, 0), view(changed, moved), moved), null);
});

test('gives no match when several places fit equally well', () => {
  const repeating = (y: number) => text(y % 40);
  assert.equal(align(view(repeating, 0), view(repeating, 100), 100), null);
});

test('ends PDF pages between lines of text', () => {
  const pages = splitPages(picture(1000, text), 270);
  assert.equal(pages[0].start, 0);
  assert.equal(pages.at(-1)?.end, 1000);
  pages.forEach(({ start, end }, i) => {
    assert.ok(end - start <= 270);
    if (i) assert.equal(start, pages[i - 1].end, 'nothing is lost or repeated');
    if (end < 1000) assert.ok(end % 20 >= 12, `row ${end} is plain`);
  });
});

test('ends a PDF page at full height when there is no plain row', () => {
  const pages = splitPages(picture(300, noise), 141);
  assert.deepEqual(pages.map(({ end }) => end), [141, 282, 300]);
});

test('keeps a short picture on one PDF page', () => {
  assert.equal(splitPages(picture(100, text), 141).length, 1);
});
