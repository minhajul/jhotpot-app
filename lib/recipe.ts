// The long web page that the illustrations capture. It is drawn here, for this site only.

export const PAGE = { width: 720, height: 2700, view: 600, header: 58, footer: 54 };

type Context = CanvasRenderingContext2D;

const FONT = '"Anek", system-ui, sans-serif';
const INK = '#23201c';
const SOFT = '#6d665d';
const CHILI = '#c8331f';
const LEAF = '#2f6b43';

const text = (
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
const lines = (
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
const box = (c: Context, x: number, y: number, w: number, h: number, color: string, r = 0) => {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const dot = (c: Context, x: number, y: number, r: number, color: string, ry = r, turn = 0) => {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, ry, turn, 0, Math.PI * 2);
  c.fill();
};
// The same "random" numbers every time, so that every picture of the page agrees.
const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

function bowl(c: Context, x: number, y: number, r: number) {
  dot(c, x + 8, y + 12, r + 4, 'rgba(60,20,0,.22)');
  dot(c, x, y, r, '#f7f2e8');
  dot(c, x, y, r * 0.88, '#e4d9c4');
  dot(c, x, y, r * 0.84, '#eeb02c');
  const rnd = random(11);
  for (let i = 0; i < 420; i++) {
    const a = rnd() * 6.283;
    const d = Math.sqrt(rnd()) * r * 0.8;
    const shade = ['#f8d163', '#dc9216', '#fbe193', '#cf7f12'][i % 4];
    dot(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.045, shade, r * 0.02, rnd() * 3);
  }
}
function egg(c: Context, x: number, y: number, r: number, turn: number) {
  dot(c, x, y, r, '#fffdf6', r * 0.76, turn);
  dot(c, x + r * 0.1, y, r * 0.42, '#f59a16');
}
function leaf(c: Context, x: number, y: number, r: number, turn: number) {
  dot(c, x, y, r, LEAF, r * 0.42, turn);
  c.strokeStyle = '#83b58f';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - Math.cos(turn) * r * 0.8, y - Math.sin(turn) * r * 0.8);
  c.lineTo(x + Math.cos(turn) * r * 0.8, y + Math.sin(turn) * r * 0.8);
  c.stroke();
}
function chili(c: Context, x: number, y: number, size: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.fillStyle = CHILI;
  c.beginPath();
  c.moveTo(-size, 0);
  c.quadraticCurveTo(0, -size * 0.5, size, size * 0.12);
  c.quadraticCurveTo(0, size * 0.22, -size, 0);
  c.fill();
  c.strokeStyle = LEAF;
  c.lineWidth = size * 0.1;
  c.beginPath();
  c.moveTo(-size * 0.95, 0);
  c.lineTo(-size * 1.3, -size * 0.14);
  c.stroke();
  c.restore();
}

/** The part of the page that scrolls. */
export function drawPage(c: Context) {
  const { width: W, height: H, header } = PAGE;
  box(c, 0, 0, W, H, '#ffffff');

  let y = header;
  box(c, 0, y, W, 330, CHILI);
  bowl(c, 520, y + 172, 142);
  egg(c, 478, y + 142, 46, 0.5);
  egg(c, 556, y + 118, 42, -0.4);
  leaf(c, 560, y + 214, 44, 0.5);
  leaf(c, 520, y + 232, 36, -0.5);
  chili(c, 470, y + 222, 44, -0.5);
  text(c, 'Khichuri', 40, y + 138, 76, 800, '#fff');
  text(c, 'for a rainy', 42, y + 190, 40, 500, '#ffd7c9');
  text(c, 'evening', 42, y + 232, 40, 500, '#ffd7c9');
  text(c, 'Serves four, about 40 minutes', 42, y + 284, 19, 500, '#fff');

  y = 440;
  lines(c, [
    'Rice and lentils, cooked together until they are soft',
    'and yellow. It is what you make when the rain starts,',
    'the shops are shut and everybody is hungry.',
  ], 40, y, 25, 35, 400);
  lines(c, [
    'The recipe is further down. First, a word about rain, and about',
    'my grandmother, who measured everything with a teacup.',
  ], 40, y + 128, 19, 29, 400, SOFT);

  y = 660;
  box(c, 0, y, W, 214, '#28465c');
  const rnd = random(5);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W;
    const ry = y + rnd() * 160;
    c.strokeStyle = i % 3 ? '#5f8aa8' : '#a9cde2';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, ry);
    c.lineTo(x - 7, ry + 28);
    c.stroke();
  }
  box(c, 0, y + 186, W, 28, '#16303f');
  for (let i = 0; i < 9; i++) {
    const h = 34 + ((i * 37) % 60);
    box(c, 26 + i * 78, y + 190 - h, 52, h, '#16303f');
    box(c, 40 + i * 78, y + 202 - h, 10, 12, i % 2 ? '#ffce4a' : '#35566c');
  }
  text(c, 'Ten past six, and the street is already a river.', 40, y + 244, 17, 500, SOFT);

  y = 973;
  text(c, 'What goes in', 40, y, 42, 800);
  const items = [
    ['Short-grain rice', '1 cup'],
    ['Moong lentils, dry-roasted', '1 cup'],
    ['Onion, sliced thin', '1 large'],
    ['Ginger, grated', '1 tablespoon'],
    ['Turmeric', '1 teaspoon'],
    ['Cumin seeds', '1 teaspoon'],
    ['Bay leaves', '2'],
    ['Green chilies, slit', '4'],
    ['Ghee', '2 tablespoons'],
    ['Hot water', '5 cups'],
  ];
  items.forEach(([name, amount], i) => {
    const row = y + 52 + i * 39;
    box(c, 40, row - 17, 18, 18, '#efe7da', 4);
    text(c, name, 74, row, 21, 500);
    text(c, amount, W - 40, row, 21, 400, SOFT, 'right');
    box(c, 40, row + 11, W - 80, 1, '#e8e0d3');
  });

  y = 1470;
  box(c, 40, y, W - 80, 96, '#fff0c2', 10);
  text(c, 'No ghee? Use mustard oil.', 64, y + 41, 23, 700);
  text(c, 'It will taste different, and some people will tell you it is better.', 64, y + 70, 18, 400, SOFT);

  y = 1636;
  text(c, 'How to make it', 40, y, 42, 800);
  const steps: [string, string[]][] = [
    ['Roast the lentils', ['Stir them in a dry pan over medium heat until they smell', 'like nuts. Then wash them together with the rice.']],
    ['Start with the spices', ['Warm the ghee. Add cumin and bay leaves, then the onion.', 'Wait until the edges turn brown.']],
    ['Add everything else', ['Ginger, turmeric, chilies, rice, lentils and salt.', 'Stir for three minutes so that nothing sticks.']],
    ['Pour in the water', ['Cover the pot and turn the heat down low. Leave it alone', 'for 25 minutes. Lifting the lid does not help.']],
  ];
  steps.forEach(([title, body], i) => {
    const row = y + 62 + i * 128;
    const color = ['#eeb02c', CHILI, LEAF, '#28465c'][i];
    dot(c, 64, row, 24, color);
    text(c, String(i + 1), 64, row + 9, 26, 800, i ? '#fff' : INK, 'center');
    text(c, title, 108, row + 2, 25, 700);
    lines(c, body, 108, row + 34, 20, 29, 400, SOFT);
  });

  y = 2226;
  box(c, 0, y, W, 250, '#eeb02c');
  bowl(c, 176, y + 126, 100);
  egg(c, 160, y + 104, 36, 0.4);
  chili(c, 200, y + 152, 36, 0.4);
  leaf(c, 142, y + 158, 28, 0.7);
  text(c, 'Eat it hot', 320, y + 92, 48, 800);
  lines(c, ['with a fried egg, a pickle,', 'and the window open.'], 322, y + 134, 25, 34, 500);

  box(c, 0, 2476, W, H - 2476, '#23201c');
  text(c, 'Teacup Kitchen', 40, 2540, 26, 800, '#fff');
  lines(c, ['A made-up recipe site, drawn for this page.', 'The khichuri is real, though.'], 40, 2572, 18, 27, 400, '#b9b0a3');
}

/** The menu that stays at the top of the window. */
export function drawHeader(c: Context) {
  const { width: W, header: h } = PAGE;
  box(c, 0, 0, W, h, '#23201c');
  text(c, 'Teacup Kitchen', 40, 37, 23, 800, '#fff');
  ['Recipes', 'Seasons', 'About'].forEach((s, i) => text(c, s, W - 236 + i * 82, 36, 17, 500, '#e6ded1'));
}

/** The cookie bar that stays at the bottom of the window. */
export function drawFooter(c: Context) {
  const { width: W, footer: h } = PAGE;
  box(c, 0, 0, W, h, '#d9e6dc');
  text(c, 'We use cookies. Not the edible kind.', 40, 34, 18, 500);
  box(c, W - 132, 11, 92, 32, LEAF, 6);
  text(c, 'Fine', W - 86, 33, 18, 700, '#fff', 'center');
}
