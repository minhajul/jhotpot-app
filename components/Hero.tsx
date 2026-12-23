import { REPO } from '@/lib/site';
import { Headline } from './Headline';

export function Hero() {
  return (
    <section className="hero wrap">
      <Headline one="The whole page," two="in one screenshot." />
      <div className="pitch">
        <p className="lede">
          Jhotpot is a small Mac menu bar app. It scrolls a page for you, works out where each
          picture overlaps the last, and joins them into a single tall image.
        </p>
        <div>
          <p className="actions">
            <a className="button" href="#install">
              Build it from source
            </a>
            <a href={REPO}>Read the code</a>
          </p>
          <p className="fine">For macOS 14 or later. Free, MIT licensed.</p>
        </div>
      </div>
    </section>
  );
}
