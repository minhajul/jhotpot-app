// A small JavaScript version of the comparison in Jhotpot's src/stitch.rs.
// It leaves out what this page does not need: sidebars, blank or repeating pages, and the second
// comparison, in which small pieces of the picture vote on the distance.

const BANDS = 24;
const FIX = 16;
const CELL_TOLERANCE = 3 * FIX;
const MIN_EVIDENCE = 5;
const MIN_RUN = 12;

/** A picture as numbers: 24 cells of brightness and texture for every row. */
export type Signature = {
  height: number;
  mean: Uint16Array;
  texture: Uint16Array;
  edges: Uint8Array;
};

/** Where two pictures fit together. Rows are counted in the new picture. */
export type Match = { offset: number; lo: number; hi: number; seam: number };

type Candidate = { offset: number; lo: number; hi: number; evidence: number };
type Pixels = Pick<ImageData, 'width' | 'height' | 'data'>;

/** Reduces every row to 24 cells of brightness and texture. */
export function signature({ width, height, data }: Pixels): Signature {
  const mean = new Uint16Array(height * BANDS);
  const texture = new Uint16Array(height * BANDS);
  const edges = new Uint8Array(height);
  for (let y = 0; y < height; y++) {
    for (let b = 0; b < BANDS; b++) {
      const x0 = Math.floor((b * width) / BANDS);
      const x1 = Math.floor(((b + 1) * width) / BANDS);
      let sum = 0;
      let diff = 0;
      let last = -1;
      for (let x = x0; x < x1; x++) {
        const i = (y * width + x) * 4;
        const luma = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
        sum += luma;
        if (last >= 0) diff += Math.abs(luma - last);
        last = luma;
      }
      mean[y * BANDS + b] = (sum * FIX) / (x1 - x0);
      texture[y * BANDS + b] = (diff * FIX) / (x1 - x0);
    }
  }
  const sig = { height, mean, texture, edges };
  for (let y = 1; y < height; y++) edges[y] = differing(sig, y, sig, y - 1) ? 1 : 0;
  return sig;
}

/** Number of cells that differ between row `ya` of `a` and row `yb` of `b`. */
export function differing(a: Signature, ya: number, b: Signature, yb: number) {
  let n = 0;
  for (let i = 0, p = ya * BANDS, q = yb * BANDS; i < BANDS; i++, p++, q++) {
    if (
      Math.abs(a.mean[p] - b.mean[q]) > CELL_TOLERANCE ||
      Math.abs(a.texture[p] - b.texture[q]) > CELL_TOLERANCE
    ) n++;
  }
  return n;
}

const hasDetail = (old: Signature, now: Signature, y: number, offset: number) =>
  now.edges[y] > 0 || old.edges[y + offset] > 0;

/** Heights of the parts that stay in place while the page scrolls. */
function sticky(old: Signature, now: Signature): [header: number, footer: number] {
  const h = old.height;
  let top = 0;
  while (top < h && !differing(now, top, old, top)) top++;
  let bottom = h;
  while (bottom > 0 && !differing(now, bottom - 1, old, bottom - 1)) bottom--;
  while (top > 0 && !hasDetail(old, now, top - 1, 0)) top--;
  while (bottom < h && !hasDetail(old, now, bottom, 0)) bottom++;
  const footer = h - bottom;
  return top + footer > h * 0.7 ? [0, 0] : [top, footer];
}

/** Best run of agreeing rows if the new picture sits `offset` rows below the old one. */
function evaluate(
  old: Signature,
  now: Signature,
  offset: number,
  hint: number,
  [header, footer]: [number, number],
): Candidate | null {
  const end = old.height - offset - footer;
  const overlap = end - header;
  if (overlap < MIN_RUN) return null;
  let score = 0;
  let start = header;
  let best = { score: 0, lo: header, hi: header };
  for (let y = header; y < end; y++) {
    const bad = differing(now, y, old, y + offset);
    score += bad === 0 ? (hasDetail(old, now, y, offset) ? 4 : 1) : bad <= 2 ? -1 : -8;
    if (score <= 0) {
      score = 0;
      start = y + 1;
    } else if (score > best.score) {
      best = { score, lo: start, hi: y + 1 };
    }
  }
  const { lo, hi } = best;
  const run = hi - lo;
  // The further from the expected distance, the more of the overlap has to agree.
  const off = Math.abs(offset - hint);
  const needed = off <= 4 ? 0.4 : off <= hint / 4 ? 0.6 : 0.9;
  if (run < MIN_RUN || run < overlap * needed) return null;
  let evidence = 0;
  let wrong = 0;
  for (let y = lo; y < hi; y++) {
    if (differing(now, y, old, y + offset)) wrong++;
    else if (hasDetail(old, now, y, offset)) evidence++;
  }
  return wrong * 20 > run ? null : { offset, lo, hi, evidence };
}

/**
 * Finds how far the page moved between two pictures. `hint` is how far it was asked to. Returns `{ offset, lo, hi, seam }`, with the
 * rows counted in the new picture, or null if there is no reliable match.
 */
export function align(old: Signature, now: Signature, hint: number): Match | null {
  const stuck = sticky(old, now);
  const candidates: Candidate[] = [];
  for (let offset = 1; offset < old.height; offset++) {
    const c = evaluate(old, now, offset, hint, stuck);
    if (c) candidates.push(c);
  }
  const strongest = Math.max(0, ...candidates.map((c) => c.evidence));
  if (strongest < MIN_EVIDENCE) return null;
  // Slivers of blank overlap always "match". Drop them, then let the finer comparison decide.
  const found = candidates
    .filter((c) => c.evidence * 2 >= strongest)
    .map((c) => ({ ...c, cost: cost(old, now, c) }))
    .sort((p, q) => p.cost - q.cost);
  const [best, rival] = found;
  const unique =
    !rival || rival.cost > best.cost * 1.3 + 0.5 || (best.cost < 0.02 && rival.cost > 0.1);
  if (!unique) return null;
  const { offset, lo, hi } = best;
  return { offset, lo, hi, seam: seam(old, now, best) };
}

/** Mean brightness difference on the rows of the run that contain detail. */
function cost(old: Signature, now: Signature, { offset, lo, hi }: Candidate) {
  let sum = 0;
  let rows = 0;
  for (let y = lo; y < hi; y++) {
    if (!hasDetail(old, now, y, offset)) continue;
    rows++;
    for (let i = 0, p = y * BANDS, q = (y + offset) * BANDS; i < BANDS; i++, p++, q++) {
      sum += Math.abs(now.mean[p] - old.mean[q]) + Math.abs(now.texture[p] - old.texture[q]);
    }
  }
  return sum / (rows * BANDS * FIX);
}

/** A plain row near the middle of the run, so that a join never goes through text. */
function seam(old: Signature, now: Signature, { offset, lo, hi }: Candidate) {
  const quarter = Math.floor((hi - lo) / 4);
  const middle = (lo + hi) / 2;
  let best = Math.floor(middle);
  let least = Infinity;
  for (let y = lo + quarter; y < hi - quarter; y++) {
    const c =
      (differing(now, y, old, y + offset) ? 2e4 : 0) +
      (hasDetail(old, now, y, offset) ? 1e4 : 0) +
      Math.abs(y - middle);
    if (c < least) [least, best] = [c, y];
  }
  return best;
}

/** Page breaks as in src/export.rs: a plain row in the last quarter of each page. */
export function splitPages({ width, height, data }: Pixels, page: number) {
  const plain = (y: number) => {
    const first = y * width * 4;
    for (let i = first + 4; i < first + width * 4; i += 4) {
      for (let c = 0; c < 3; c++) if (Math.abs(data[i + c] - data[first + c]) > 6) return false;
    }
    return true;
  };
  const pages: { start: number; end: number; limit: number }[] = [];
  let start = 0;
  while (height - start > page) {
    const limit = start + page;
    const lowest = limit - Math.floor(page / 4);
    let bottom = limit - 1;
    while (bottom >= lowest && !plain(bottom)) bottom--;
    let cut = limit;
    if (bottom >= lowest) {
      let top = bottom;
      while (top > lowest && plain(top - 1)) top--;
      cut = Math.ceil((top + bottom) / 2);
    }
    pages.push({ start, end: cut, limit });
    start = cut;
  }
  pages.push({ start, end: height, limit: start + page });
  return pages;
}
