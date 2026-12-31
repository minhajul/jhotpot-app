import { clamp, ease, isCalm, smooth } from './motion';
import { STEP, readView, type Pictures } from './pictures';
import { PAGE } from './recipe';
import { align, differing } from './stitch';
import { onThemeChange } from './theme';

const { width: W, view: V } = PAGE;

// Where the two pictures are taken: one scroll apart, or so far apart that they share nothing.
const Y = 900;
const NEAR = Y + 372;
const FAR = Y + 1150;

export type Readout = { strong?: string; text: string };

/** The tool for lining two pictures up by hand. `say` shows what it found. */
export function startBench(
  el: HTMLCanvasElement,
  slider: HTMLInputElement,
  say: (readout: Readout) => void,
  { view }: Pictures,
) {
  const c = el.getContext('2d')!;
  const css = getComputedStyle(el);
  const old = readView(Y);
  const at = (y: number) => ({ picture: view(y), sig: readView(y) });
  const near = at(NEAR);
  let far: typeof near | undefined; // Only made if someone asks for it.
  const oldPicture = view(Y);
  const most = Number(slider.max);

  let offset = Number(slider.value);
  let shown = offset; // Where the second picture is drawn. It glides towards `offset`.
  let second = near;
  let seam = 0;
  let join = 0; // 0: two loose pictures, 1: one joined picture
  let run = 0;

  function draw() {
    // The styles decide the size: the rows, and beside them the room that is left for the bars.
    const { width, height } = el.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const k = height / (V + most);
    const meter = width - W * k - 10;
    if (el.width !== Math.round(width * dpr) || el.height !== Math.round(height * dpr)) {
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, width, height);
    c.save();
    c.scale(k, k);
    const cut = V - (V - shown - seam) * join;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, cut);
    c.clip();
    c.drawImage(oldPicture, 0, 0, W, V);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(0, shown + seam * join, W, V);
    c.clip();
    c.globalCompositeOperation = 'multiply';
    c.drawImage(second.picture, 0, shown, W, V);
    c.restore();
    c.globalAlpha = 1 - join;
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = css.getPropertyValue('--green');
    c.fillRect(0, shown, W, V - shown);
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = 8;
    c.strokeStyle = css.getPropertyValue('--yellow');
    c.strokeRect(4, 4, W - 8, V - 8);
    c.strokeStyle = css.getPropertyValue('--blue');
    c.strokeRect(4, shown + 4, W - 8, V - 8);
    c.restore();

    const yes = css.getPropertyValue('--yes');
    const no = css.getPropertyValue('--no');
    const whole = Math.round(shown);
    // One bar for every five rows. It is only green if all five agree.
    let group = true;
    for (let y = 0; y < V - whole; y++) {
      const same = !differing(second.sig, y, old, y + whole);
      group &&= same;
      if (y % 5 < 4) continue;
      c.fillStyle = group ? yes : no;
      c.fillRect(width - meter, (y - 4 + shown) * k, group ? meter : meter * 0.35, 3.2 * k);
      group = true;
    }
  }

  function loose(ms = 160) {
    const [from, was] = [shown, join];
    let agree = 0;
    for (let y = 0; y < V - offset; y++) {
      if (!differing(second.sig, y, old, y + offset)) agree++;
    }
    say({ strong: `${offset} px`, text: `${agree} of ${V - offset} overlapping rows agree.` });
    animate(ms, (t) => {
      shown = from + (offset - from) * ease(t);
      join = was * (1 - ease(t));
      draw();
    });
  }

  function animate(ms: number, step: (t: number) => void): Promise<boolean> {
    const id = ++run;
    if (isCalm()) {
      step(1);
      return Promise.resolve(true);
    }
    return new Promise((done) => {
      let start: number | undefined;
      const tick = (now: number) => {
        if (id !== run) return done(false);
        start ??= now;
        const t = ms ? clamp((now - start) / ms) : 1;
        step(t);
        if (t < 1) requestAnimationFrame(tick);
        else done(true);
      };
      requestAnimationFrame(tick);
    });
  }

  function moveTo(value: number) {
    offset = Math.round(value);
    slider.value = `${offset}`;
  }

  async function find() {
    const before = performance.now();
    const match = align(old, second.sig, STEP);
    const ms = Math.max(1, Math.round(performance.now() - before));
    const least = Number(slider.min);
    const end = match ? match.offset : offset;
    say({ text: 'Comparing…' });
    // Sweep over the range so that you can see it look: up, then down to the match.
    const glide = (to: number, ms: number) => {
      const [from, was] = [shown, join];
      return animate(ms, (t) => {
        shown = from + (to - from) * smooth(t);
        join = was * (1 - smooth(clamp(t * 2)));
        moveTo(shown);
        draw();
      });
    };
    const swept = (await glide(least, 650)) && (await glide(end, 950));
    if (!swept) return;
    if (!match) {
      say({
        strong: 'No reliable match',
        text: 'The page moved so far that the pictures share nothing. Jhotpot scrolls back for a larger overlap, twice if needed. If that fails too, it stops, says so, and keeps what it has.',
      });
      return;
    }
    seam = match.seam;
    say({
      strong: `${match.offset} px`,
      text: `Joined between the menu and the cookie bar, so neither is repeated. Your browser checked ${V - 1} positions in ${ms} ms.`,
    });
    await animate(800, (t) => {
      join = smooth(t);
      draw();
    });
  }

  // Dragging is a shortcut for the mouse. On touch screens it would get in the way of scrolling.
  const drag = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || e.button) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const start = e.clientY;
    const from = offset;
    const k = el.clientHeight / (V + most);
    const move = (m: PointerEvent) => {
      moveTo(clamp(from + (m.clientY - start) / k, Number(slider.min), most));
      loose(90);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('lostpointercapture', () => el.removeEventListener('pointermove', move), {
      once: true,
    });
  };

  loose(0);
  const sizes = new ResizeObserver(draw);
  sizes.observe(el.parentElement!);
  const stopTheme = onThemeChange(draw);
  el.addEventListener('pointerdown', drag);

  return {
    find,
    /** Reads the slider. */
    slide() {
      offset = Number(slider.value);
      loose();
    },
    /** Chooses the second picture. */
    scrollTooFar(on: boolean) {
      second = on ? (far ??= at(FAR)) : near;
      loose();
    },
    stop() {
      run++;
      sizes.disconnect();
      stopTheme();
      el.removeEventListener('pointerdown', drag);
    },
  };
}
