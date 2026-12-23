import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Headline } from '@/components/Headline';

export const metadata: Metadata = { title: 'No match: Jhotpot' };

export default function NotFound() {
  return (
    <>
      <Header links={false} />
      <main className="hero wrap">
        <Headline one="No match" two="for this page." />
        <p className="actions pitch">
          <a className="button" href="/">
            Go to the home page
          </a>
        </p>
      </main>
    </>
  );
}
