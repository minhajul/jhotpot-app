import { CARD } from './captures';
import { isCalm } from './motion';
import type { Pictures } from './pictures';
import { PAGE } from './recipe';
import { onThemeChange } from './theme';

const { width: W, view: V } = PAGE;
const BAR = 44; // Title bar of the captured window.

// The part of the page that is selected: left, top, width and height. The .pick style matches it.
const AREA = [369, 65, 312, 318] as const;
const format = (width: number, height: number) =>
  `${width.toLocaleString('en')} × ${height.toLocaleString('en')}`;
/** Its size, which the app shows while you drag. */
export const SELECTION = format(AREA[2], AREA[3]);

export type Mode = 'page' | 'window' | 'selection';

type Elements = {
  /** Page inside the window that is captured. */
  source: HTMLCanvasElement;
  /** Part of the preview window below its toolbar. */
  area: HTMLElement;
  /** The picture in it, without the map. */
  picture: HTMLElement;
  result: HTMLCanvasElement;
  map: HTMLCanvasElement;
  size: HTMLElement;
  /** The card of the new capture, on top of the stack. */
  card: HTMLCanvasElement;
};

/** Fills the desktop illustration. Returns `show`, which fades over to another kind of capture. */
export function startDesk(
  { source, area, picture, result, map, size, card }: Elements,
  { scale: S, view, tall }: Pictures,
) {
  const whole = tall();
  const css = getComputedStyle(result);

  /** Gives the canvas a new size and content. Returns the size in pixels at scale 1. */
  const paint = (
    el: HTMLCanvasElement,
    width: number,
    height: number,
    draw: (c: CanvasRenderingContext2D) => void,
  ) => {
    el.width = Math.round(width * S);
    el.height = Math.round(height * S);
    const c = el.getContext('2d')!;
    c.scale(S, S);
    draw(c);
    return `${format(width, height)} px`;
  };

  // The entire page is shown itself, next to the canvas for the other two. A copy would be large.
  whole.className = 'whole';
  result.after(whole);
  paint(source, W, V, (c) => c.drawImage(view(0), 0, 0, W, V));

  const results: Record<Mode, () => string> = {
    page: () => `${format(W, whole.height / S)} px`,
    window: () =>
      paint(result, W, V + BAR, (c) => {
        c.beginPath();
        c.roundRect(0, 0, W, V + BAR, 18);
        c.clip();
        c.fillStyle = css.getPropertyValue('--bar-fill');
        c.fillRect(0, 0, W, BAR);
        c.fillStyle = css.getPropertyValue('--bar-dots');
        for (const x of [26, 50, 74]) {
          c.beginPath();
          c.arc(x, BAR / 2, 7, 0, 7);
          c.fill();
        }
        c.drawImage(source, 0, BAR, W, V);
      }),
    selection: () => {
      const [x, y, w, h] = AREA;
      return paint(result, w, h, (c) =>
        c.drawImage(source, x * S, y * S, w * S, h * S, 0, 0, w, h),
      );
    },
  };

  const small = 200 / W;
  paint(map, W * small, (whole.height / S) * small, (c) =>
    c.drawImage(whole, 0, 0, W * small, (whole.height / S) * small),
  );

  /** The full width of what was captured, from its top. */
  const paintCard = (mode: Mode) => {
    const from = mode === 'page' ? whole : result;
    card.width = 300;
    card.height = Math.round(300 / CARD);
    const height = (300 * from.height) / from.width;
    const c = card.getContext('2d')!;
    c.fillStyle = css.getPropertyValue('--chrome-well');
    c.fillRect(0, 0, card.width, card.height);
    c.drawImage(from, 0, 0, 300, height);
  };

  let turn = 0;
  let shown: Mode | undefined;
  // The title bar of the captured window has the colours of the theme.
  const stopTheme = onThemeChange(() => {
    if (shown !== 'window') return;
    results.window();
    paintCard('window');
  });

  return {
    async show(mode: Mode) {
      const id = ++turn;
      if (!isCalm()) {
        const now = getComputedStyle(picture).opacity;
        const fade = picture.animate(
          { opacity: [now, '0'] },
          { duration: 160, easing: 'ease-out', fill: 'forwards' },
        );
        await fade.finished.catch(() => {});
        if (id !== turn) return;
      }
      area.classList.remove('pan');
      area.dataset.shows = mode;
      size.textContent = results[mode]();
      paintCard(mode);
      shown = mode;
      picture.getAnimations().forEach((a) => a.cancel());
      if (isCalm()) return;
      picture.animate({ opacity: [0, 1] }, { duration: 420, easing: 'ease-out' });
      area.classList.toggle('pan', mode === 'page');
    },
    stop() {
      turn++;
      stopTheme();
      picture.getAnimations().forEach((a) => a.cancel());
      whole.remove();
    },
  };
}
