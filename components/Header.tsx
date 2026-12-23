import { REPO } from '@/lib/site';
import { ThemeToggle } from './ThemeToggle';

export function Header({ links = true }: { links?: boolean }) {
  return (
    <header className="top wrap">
      <a className="brand" href="/" aria-label="Jhotpot, home">
        <img src="/favicon.svg" alt="" width={32} height={32} />
        Jhotpot
      </a>
      <div className="top-end">
        {links && (
          <nav aria-label="Main">
            <a className="wide" href="#how">
              How it works
            </a>
            <a className="wide" href="#install">
              Install
            </a>
            <a href={REPO}>GitHub</a>
          </nav>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
