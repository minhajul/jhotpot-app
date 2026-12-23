type Theme = 'light' | 'dark';

const KEY = 'theme';
/** The page background, for the browser's own toolbar. The same as --ground. */
export const GROUND: Record<Theme, string> = { light: '#f1f3f2', dark: '#121517' };

/**
 * Runs in the head, before anything is drawn, so that a saved choice never flashes. Without a
 * choice the attribute is missing and the styles follow the system.
 */
export const THEME_SCRIPT = `try{const t=localStorage.getItem('${KEY}');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}`;

// Always the same object: a listener can only be removed from the one it was added to.
let query: MediaQueryList | undefined;
const system = () => (query ??= matchMedia('(prefers-color-scheme: dark)'));
const systemTheme = (): Theme => (system().matches ? 'dark' : 'light');
const chosen = () => document.documentElement.dataset.theme as Theme | undefined;
const listeners = new Set<() => void>();

export const isDark = () => (chosen() ?? systemTheme()) === 'dark';

function changed() {
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = GROUND[chosen() ?? (meta.media.includes('dark') ? 'dark' : 'light')];
  }
  listeners.forEach((listener) => listener());
}

function apply(theme: Theme | undefined) {
  if (theme) document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  changed();
}

/** Another tab made a choice. */
function sync(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  apply(e.newValue === 'dark' || e.newValue === 'light' ? e.newValue : undefined);
}

/** Calls `listener` after every change of colours. Returns a function that stops it. */
export function onThemeChange(listener: () => void) {
  if (!listeners.size) {
    system().addEventListener('change', changed);
    addEventListener('storage', sync);
    if (chosen()) queueMicrotask(changed); // For the toolbar colour after loading.
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    system().removeEventListener('change', changed);
    removeEventListener('storage', sync);
  };
}

/** Switches between light and dark. Going back to what the system uses also follows it again. */
export function toggleTheme() {
  const theme: Theme = isDark() ? 'light' : 'dark';
  const choice = theme === systemTheme() ? undefined : theme;
  try {
    if (choice) localStorage.setItem(KEY, choice);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be turned off. The choice then lasts until the page is closed.
  }
  apply(choice);
}
