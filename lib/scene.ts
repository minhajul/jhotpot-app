import { CALM, between, clamp, curve, follow, glide } from './motion';
import { makeCanvas, type Pictures } from './pictures';
import { PAGE } from './recipe';

const { width: W, height: H, view: V } = PAGE;

type Elements = {
  scene: HTMLElement;
  stage: HTMLElement;
  /** Inside of the Mac window. */
  view: HTMLElement;
  /** Room for the joined image in the app's panel. */
  pile: HTMLElement;
  /** Layer for everything that flies. */
  flight: HTMLElement;
  progress: HTMLElement;
  captions: HTMLElement[];
};

const add = (parent: Element, className: string, child?: Element) => {
  const el = document.createElement('div');
  el.className = className;
  if (child) el.append(child);
  parent.append(el);
  return el;
};

/** When the scene moves. The height that is reserved in globals.css has the same conditions. */
const MOVES = '(prefers-reduced-motion: no-preference) and (min-height: 540px)';
const SHADE = 160; // Room for the shadow around a picture, as in the .shade style.

/**
 * The shadow of a flying picture. As a CSS shadow it would be blurred again on every frame, because
 * the picture changes size. This is blurred once, and small, since a blur has no detail.
 */
const makeShade = () =>
  makeCanvas(W + 2 * SHADE, V + 2 * SHADE, 0.25, (c) => {
    // Shadows ignore the scale of the canvas.
    c.shadowColor = 'rgb(10 20 30 / .45)';
    c.shadowBlur = 90 * 0.25;
    c.shadowOffsetY = 30 * 0.25;
    c.fillRect(SHADE, SHADE, W, V);
  });

/**
 * Makes the scene tall enough to scroll through, or leaves it a still picture. The rest of the page
 * moves with it, so this does not wait for the pictures.
 */
export function sizeScene(scene: HTMLElement) {
  const motion = matchMedia(MOVES);
  const setMode = () => scene.classList.toggle('live', motion.matches);
  setMode();
  motion.addEventListener('change', setMode);
  return () => motion.removeEventListener('change', setMode);
}

/** The pinned scene: a window that scrolls, and the pictures that fly off it and join. */
export function startScene(
  { scene, stage, view, pile: pileEl, flight, progress, captions }: Elements,
  { page, header, footer, shots, view: takeView }: Pictures,
) {
  // The originals, not copies: they are large, and others only read from them.
  page.className = 'scroller';
  view.replaceChildren(page, header, footer);
  const snap = add(view, 'snap');

  flight.replaceChildren();
  const rings: HTMLElement[] = [];
  const shades: HTMLElement[] = [];
  const frames = shots.map((shot) => {
    const el = add(flight, 'shot', takeView(shot.y));
    const shade = makeShade();
    shade.className = 'shade';
    el.prepend(shade);
    shades.push(shade);
    rings.push(add(el, 'ring'));
    return el;
  });
  // As in the app: the last two views in yellow and blue, and green where they were joined.
  const sheets = shots.map(() => {
    const el = add(flight, 'sheet');
    return { el, last: add(el, 'last'), now: add(el, 'now') };
  });
  const joints = shots.map(() => add(flight, 'joint'));
  const tag = add(flight, 'tag');
  const marks = shots.slice(1).map((shot) => {
    const el = add(flight, 'mark');
    el.textContent = `${shot.moved} px`;
    return el;
  });

  const motion = matchMedia(MOVES);

  // One picture takes one unit of time. It leaves the window at TAKE and lands at LAND. The rest is
  // for looking at the result.
  const TAKE = 0.18;
  const LAND = 0.8;
  const END = shots.length + 0.6;

  // The window never stops scrolling between two pictures, and the pile never stops growing.
  const scrolled = curve(shots.map((shot) => shot.y));
  const grown = curve(shots.map((shot) => shot.y + V));

  // Positions are measured only when the layout changes, not on every frame.
  const measure = () => {
    const place = (el: Element) => {
      const [a, b] = [el.getBoundingClientRect(), stage.getBoundingClientRect()];
      return { left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height };
    };
    const box = scene.getBoundingClientRect();
    return {
      top: box.top + scrollY,
      // How far the page scrolls while the stage is pinned. Both heights ignore the toolbars that
      // phones show and hide, so the picture does not jump with them.
      pinned: box.height - stage.offsetHeight,
      lead: stage.offsetHeight * 0.45,
      height: box.height,
      from: place(view),
      pile: place(pileEl),
    };
  };
  let at = measure();

  /** The moment that belongs to the current scroll position. */
  function target() {
    if (!motion.matches) return END;
    return clamp((scrollY - at.top + at.lead) / (at.lead + at.pinned)) * END;
  }

  function render(t: number) {
    const live = motion.matches;
    const { from, pile } = at;
    const flown = shots.map((_, i) => glide(t - i, TAKE, LAND));
    const y = scrolled(t - TAKE);
    const tall = grown(t - LAND);
    page.style.transform = `translate3d(0, ${(-y / H) * 100}%, 0)`;
    const now = clamp(Math.floor(t), 0, shots.length - 1);
    snap.style.opacity = `${Math.sin(clamp((t - now - TAKE + 0.12) / 0.24) * Math.PI)}`;

    // The pile shrinks as it grows, so that all of it always fits. This is a minimum of the two
    // limits with a soft corner, so that the change from one to the other cannot be seen.
    const [wide, high] = [pile.width / W, pile.height / tall];
    const k = (wide ** -10 + high ** -10) ** -0.1;
    const left = pile.left + (pile.width - W * k) / 2;
    const { top } = pile;

    let captured = 0;
    let joint = 0;
    shots.forEach((shot, i) => {
      const u = t - i;
      const p = flown[i];
      const style = frames[i].style;
      style.visibility = u > TAKE ? 'visible' : 'hidden';
      if (u <= TAKE) return;
      captured = shot.y + V;
      const k0 = from.width / W;
      const scale = k0 + (k - k0) * p;
      const x = from.left + (left - from.left) * p;
      const y1 = from.top + (top + shot.y * k - from.top) * p - Math.sin(p * Math.PI) * 30;
      style.transform = `translate3d(${x}px, ${y1}px, 0) scale(${scale})`;
      style.zIndex = u < LAND ? '1' : ''; // Above the colours of those that have landed.
      const wipe = glide(u, 0.94, 1.16);
      style.clipPath = i && wipe ? `inset(${shot.seam * wipe}px 0 0)` : 'none';
      const loose = `${glide(u, TAKE, TAKE + 0.14) * (1 - glide(u, 0.72, 0.94))}`;
      rings[i].style.opacity = loose;
      shades[i].style.opacity = loose;
      if (i && p > 0) joint = i;
    });

    // A view turns from blue to yellow when the next one lands. All colour goes at the end.
    const landed = (i: number) => glide(t - i, 0.68, 0.88);
    const done = between(t, shots.length + 0.02, shots.length + 0.3);
    shots.forEach((shot, i) => {
      const [first, second, third] = [landed(i), landed(i + 1), landed(i + 2)];
      const blue = first * (1 - second) * (1 - done);
      const yellow = second * (1 - third) * (1 - done);
      const { el, last, now } = sheets[i];
      el.style.visibility = live && blue + yellow > 0 ? 'visible' : 'hidden';
      el.style.transform = `translate3d(${left}px, ${top + shot.y * k}px, 0) scale(${k})`;
      now.style.opacity = `${blue}`;
      last.style.opacity = `${yellow}`;
      if (!i) return;
      const green = blue * 0.75;
      const height = (shots[i - 1].y + V - shot.y) * k;
      const style = joints[i].style;
      style.visibility = live && green ? 'visible' : 'hidden';
      style.opacity = `${green}`;
      style.transform = `translate3d(${left}px, ${top + shot.y * k}px, 0) scale(${(W * k) / 100}, ${height / 100})`;
    });

    // How far the page moved, on the rows that two pictures share.
    let shown = 0;
    if (joint && live) {
      const [a, b, u] = [shots[joint - 1], shots[joint], t - joint];
      const height = (a.y + V - b.y) * k;
      shown = glide(u, 0.68, 0.84) * (1 - glide(u, 1, 1.17));
      const text = `Moved ${b.moved} px`;
      if (tag.textContent !== text) tag.textContent = text;
      tag.style.transform = `translate3d(${left + (W * k) / 2}px, ${top + b.y * k + height / 2}px, 0) translate(-50%, -50%) scale(${0.9 + shown * 0.1})`;
    }
    tag.style.opacity = `${shown}`;

    marks.forEach((el, i) => {
      const shot = shots[i + 1];
      const here = between(t, shots.length + 0.05 + i * 0.04, shots.length + 0.3 + i * 0.04);
      el.style.opacity = `${here}`;
      el.style.transform = `translate3d(${left + W * k - (1 - here) * 10}px, ${top + (shot.y + shot.seam) * k}px, 0) translateY(-50%)`;
    });

    const text = captured ? `${captured.toLocaleString('en')} px\njoined` : 'Going to\nthe top…';
    if (progress.textContent !== text) progress.textContent = text;
    const caption = t < 2.2 ? 0 : t < 4.2 ? 1 : t < shots.length ? 2 : 3;
    captions.forEach((el, i) => el.classList.toggle('on', i === caption));
  }

  const near = () =>
    scrollY > at.top - innerHeight * 1.2 && scrollY < at.top + at.height + 200;
  const { update, stop } = follow({ target, render, near });
  const relayout = () => {
    at = measure();
    update();
  };

  const calm = matchMedia(CALM);
  const sizes = new ResizeObserver(relayout);
  for (const el of [document.body, stage, pileEl, view]) sizes.observe(el);
  addEventListener('resize', relayout);
  motion.addEventListener('change', relayout);
  calm.addEventListener('change', relayout);

  return () => {
    stop();
    sizes.disconnect();
    removeEventListener('resize', relayout);
    motion.removeEventListener('change', relayout);
    calm.removeEventListener('change', relayout);
    view.replaceChildren();
    flight.replaceChildren();
  };
}
