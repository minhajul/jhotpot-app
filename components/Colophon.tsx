import { AUTHOR, REPO } from '@/lib/site';

/** The last line of every page. */
export function Colophon() {
  return (
    <div className="fine">
      <p>
        © 2026 <a href={AUTHOR.url}>{AUTHOR.name}</a>
      </p>
      <p>This page has no trackers and loads nothing from other sites.</p>
      <p className="links">
        <a href={REPO}>GitHub</a> <a href="/privacy">Privacy</a>{' '}
        <a href={`${REPO}/blob/main/LICENSE`}>MIT license</a>
      </p>
    </div>
  );
}
