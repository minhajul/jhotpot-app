import { isCalm } from './motion';
import type { Pictures } from './pictures';
import { PAGE } from './recipe';
import { onThemeChange } from './theme';

const { width: W, view: V } = PAGE;
const BAR = 44; // Title bar of the captured window.

export type Mode = 'page' | 'window' | 'selection';

type Elements = {
  /** Page inside the window that is captured. */
  source: HTMLCanvasElement;
  /** Area of the preview window that shows the result. */
  picture: HTMLElement;
  result: HTMLCanvasElement;
  size: HTMLElement;
};

/** Fills the desktop illustration. Returns `show`, which fades over to another kind of capture. */
export function startDesk(
  { source, picture, result, size }: Elements,
  { scale: S, view, tall }: Pictures,
) {
  const top = view(0);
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
    return `${width} × ${height} px`;
  };

  const results: Record<Mode, () => string> = {
    page: () => {
      const height = whole.height / S;
      return paint(result, W, height, (c) => c.drawImage(whole, 0, 0, W, height));
    },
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
        c.drawImage(top, 0, BAR, W, V);
      }),
    selection: () => {
      const [x, y, w, h] = [369, 65, 312, 340];
      return paint(result, w, h, (c) =>
        c.drawImage(top, x * S, y * S, w * S, h * S, 0, 0, w, h),
      );
    },
  };

  paint(source, W, V, (c) => c.drawImage(top, 0, 0, W, V));

  let turn = 0;
  let shown: Mode | undefined;
  // The title bar of the captured window has the colours of the theme.
  const stopTheme = onThemeChange(() => {
    if (shown === 'window') results.window();
  });

  return {
    async show(mode: Mode) {
      const id = ++turn;
      if (!isCalm()) {
        const now = getComputedStyle(result).opacity;
        const fade = result.animate(
          { opacity: [now, '0'] },
          { duration: 160, easing: 'ease-out', fill: 'forwards' },
        );
        await fade.finished.catch(() => {});
        if (id !== turn) return;
      }
      picture.classList.remove('pan');
      picture.dataset.shows = mode;
      size.textContent = results[mode]();
      shown = mode;
      result.getAnimations().forEach((a) => a.cancel());
      if (isCalm()) return;
      result.animate({ opacity: [0, 1] }, { duration: 420, easing: 'ease-out' });
      picture.classList.toggle('pan', mode === 'page');
    },
    stop() {
      turn++;
      stopTheme();
      result.getAnimations().forEach((a) => a.cancel());
    },
  };
}
