import { REPO } from '@/lib/site';
import { Install } from './Install';

const FACTS = [
  ['Size', 'About 0.8 MB'],
  ['Works on', 'Macs with Apple silicon (M1 or later) and macOS 14 or later'],
  ['CPU when idle', 'Practically none'],
  ['Network', 'Never used. No analytics, no auto-update'],
  ['Made with', 'Rust and Apple’s own frameworks. No web view'],
  [
    'Permissions',
    'Screen Recording to take pictures. Accessibility to scroll entire pages, and to hide browser tabs if you turn that on',
  ],
];

const LIMITS = [
  'Pages that change size or shape while you scroll, as some product pages do, can end early. The preview tells you.',
  'What moves by itself, such as a video, may not fit exactly where two pictures were joined.',
  'A sidebar that stays in place while the page scrolls is repeated or cut.',
  'In long blank or repeating parts the height is an estimate. In rare cases, identical rows can be joined at the wrong one without a warning.',
  'The scrollbar is removed from the picture, but not always. It can stay if it lies on something colourful, or if your Mac always shows scrollbars.',
  'It only scrolls vertically, and stops at 40,000 pixels.',
];

/** A yellow frame, a blue frame, and the install steps in green where they overlap. */
export function About() {
  return (
    <section className="overlap wrap" aria-label="About the app and how to install it">
      <div className="yellow">
        <div>
          <h2>Tiny, and never online</h2>
          <p className="big">It sits in the menu bar and waits for a shortcut.</p>
        </div>
        <dl>
          {FACTS.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Install />
      <div className="blue">
        <div>
          <h2>It’s new, so expect rough edges</h2>
          <p className="big">
            Joining is tested with generated images and with pages of about 15 well-known websites
            in Chrome, but not yet with many other apps and browsers.
          </p>
          <p>
            If a page comes out wrong, <a href={`${REPO}/issues`}>please report it</a>.
          </p>
        </div>
        <div>
          <ul>
            {LIMITS.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          <p>
            <a href={`${REPO}#limitations`}>All the limitations</a>
          </p>
        </div>
      </div>
    </section>
  );
}
