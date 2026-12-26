import { DownloadButton } from './DownloadButton';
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
            <DownloadButton />
            <a href="#install">How to install it</a>
          </p>
          <p className="fine">
            For Macs with Apple silicon (M1 or later) and macOS 14 or later. Not for Intel Macs.
          </p>
          <p className="fine">
            Free, MIT licensed, about 0.8 MB. Or <a href="#build">build it from source</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
