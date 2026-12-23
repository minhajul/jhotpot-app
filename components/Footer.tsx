import { AUTHOR, REPO } from '@/lib/site';
import { PageLength } from './PageLength';
import { Word } from './Word';

export function Footer() {
  return (
    <footer className="wrap">
      <Word />
      <div className="end">
        <p className="big">
          <span lang="bn">ঝটপট</span>, or jhotpot, is Bengali for “quickly”.
        </p>
        <PageLength />
      </div>
      <div className="fine">
        <p>
          © 2026 <a href={AUTHOR.url}>{AUTHOR.name}</a>
        </p>
        <p>This page has no trackers and loads nothing from other sites.</p>
        <p className="links">
          <a href={REPO}>GitHub</a> <a href={`${REPO}/blob/main/LICENSE`}>MIT license</a>
        </p>
      </div>
    </footer>
  );
}
