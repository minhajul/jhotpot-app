import { ADDRESS } from '@/lib/address';
import { AUTHOR, DESCRIPTION, DOWNLOAD, REPO } from '@/lib/site';

/** Only what the page says too. Search engines don't want anything else in here. */
const DATA = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Jhotpot',
  description: DESCRIPTION,
  url: ADDRESS,
  sameAs: REPO,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'macOS 14 or later',
  processorRequirements: 'Apple silicon (M1 or later)',
  downloadUrl: DOWNLOAD,
  license: `${REPO}/blob/main/LICENSE`,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  author: { '@type': 'Person', ...AUTHOR },
};

/** Describes the app to search engines. Nothing to see on the page. */
export function AppData() {
  // A "<" could end the script early.
  const json = JSON.stringify(DATA).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
