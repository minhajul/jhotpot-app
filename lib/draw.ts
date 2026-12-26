// Small drawing helpers for the made-up pages.

export type Context = CanvasRenderingContext2D;

const FONT = '"Anek", system-ui, sans-serif';
export const INK = '#23201c';
export const SOFT = '#6d665d';

export const text = (
  c: Context,
  s: string,
  x: number,
  y: number,
  size: number,
  weight = 400,
  color = INK,
  align: CanvasTextAlign = 'left',
) => {
  c.font = `${weight} ${size}px ${FONT}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(s, x, y);
};
export const lines = (
  c: Context,
  list: string[],
  x: number,
  y: number,
  size: number,
  leading: number,
  weight?: number,
  color?: string,
) =>
  list.forEach((s, i) => text(c, s, x, y + i * leading, size, weight, color));
export const box = (c: Context, x: number, y: number, w: number, h: number, color: string, r = 0) => {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
export const dot = (c: Context, x: number, y: number, r: number, color: string, ry = r, turn = 0) => {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, ry, turn, 0, Math.PI * 2);
  c.fill();
};
// The same "random" numbers every time, so that every picture of the page agrees.
export const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
