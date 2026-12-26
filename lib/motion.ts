export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const ease = (t: number) => 1 - (1 - t) ** 3;
/** Starts and ends without a jolt: speed and acceleration are both zero there. */
export const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** How far `v` is on its way from `a` to `b`, eased. */
export const between = (v: number, a: number, b: number) => smooth(clamp((v - a) / (b - a)));
/** A softer version of `between`, for long movements: it never gets much faster than average. */
export const glide = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * One continuous movement through `stops`, reached at the times 0, 1, 2 and so on. It starts and
 * ends at rest, and only slows down a little at the stops between.
 */
export function curve(stops: number[]) {
  const last = stops.length - 1;
  if (last < 1) return () => stops[0];
  const speed = stops.map((stop, i) =>
    i === 0 || i === last ? 0 : 0.8 * ((stops[i + 1] - stops[i - 1]) / 2),
  );
  return (time: number) => {
    const t = clamp(time, 0, last);
    const i = Math.min(Math.floor(t), last - 1);
    const u = t - i;
    // Cubic Hermite spline.
    return (
      stops[i] * (1 + 2 * u) * (1 - u) ** 2 +
      speed[i] * u * (1 - u) ** 2 +
      stops[i + 1] * u * u * (3 - 2 * u) +
      speed[i + 1] * u * u * (u - 1)
    );
  };
}

export const nextTask = () => new Promise<void>((done) => setTimeout(done));

export const CALM = '(prefers-reduced-motion: reduce)';
/** Whether the visitor asked for less motion. */
export const isCalm = () => matchMedia(CALM).matches;

/** Something that moves with the scroll position. */
export type Part = {
  /** The value that belongs to the current scroll position. */
  target: () => number;
  render: (value: number) => void;
  /** What cannot be seen does not have to catch up. */
  near?: () => boolean;
};

// How firmly it follows. Lower is softer and further behind.
const SPRING = 0.011;

/**
 * Follows the scroll position like a weight on a spring that does not bounce. A mouse wheel moves
 * the page in steps; this never changes speed at once, so they become one movement. Returns
 * `update`, to call after the layout changed, and `stop`.
 */
export function follow(part: Part) {
  let value: number | undefined;
  let speed = 0;
  let stale = false;
  let last = 0;
  let request = 0;

  const tick = (now: number) => {
    const ms = Math.min(now - last, 50);
    last = now;
    const goal = part.target();
    const seen = part.near?.() ?? true;
    const before = value;
    let settled = true;
    if (value === undefined || !seen || isCalm()) {
      value = goal;
      speed = 0;
    } else {
      // Exact for any frame rate, so it feels the same at 60 and 120 Hz.
      const away = value - goal;
      const push = speed + SPRING * away;
      const decay = Math.exp(-SPRING * ms);
      value = goal + (away + push * ms) * decay;
      speed = (speed - SPRING * push * ms) * decay;
      settled = Math.abs(value - goal) < 0.0004 && Math.abs(speed) < 0.00001;
      if (settled) [value, speed] = [goal, 0];
    }
    if (value !== before || stale) part.render(value);
    stale = false;
    request = settled ? 0 : requestAnimationFrame(tick);
  };
  const start = () => {
    if (request) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };
  const update = () => {
    stale = true;
    start();
  };

  addEventListener('scroll', start, { passive: true });
  start();
  return {
    update,
    stop() {
      removeEventListener('scroll', start);
      cancelAnimationFrame(request);
    },
  };
}
