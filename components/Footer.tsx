import { REPO } from '@/lib/site';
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
      <p className="fine">
        <a href={REPO}>Source</a> <a href={`${REPO}/blob/main/LICENSE`}>MIT license</a>{' '}
        <span>This page has no trackers and loads nothing from other sites.</span>
      </p>
    </footer>
  );
}
