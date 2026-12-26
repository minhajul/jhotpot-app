import { Colophon } from './Colophon';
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
      <Colophon />
    </footer>
  );
}
