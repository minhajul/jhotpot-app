import { REPO } from '@/lib/site';
import { Commands } from './Commands';

const FACTS = [
  ['Size', 'About 0.8 MB'],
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

const INSTALL = `git clone ${REPO}.git
cd jhotpot
./build.sh
open dist/Jhotpot.app`;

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
      <div className="green" id="install">
        <div>
          <h2>Build it yourself</h2>
          <p>
            There’s no download yet. You need macOS 14 or later,{' '}
            <a href="https://rustup.rs">Rust</a>, and Apple’s Command Line Tools (
            <code>xcode-select --install</code>).
          </p>
        </div>
        <div>
          <Commands name="Install commands">{INSTALL}</Commands>
          <p>
            Then look for two overlapping squares in the menu bar; there’s no Dock icon. The first
            time, the settings open to help you with the permissions. To keep the app, move it to
            Applications.
          </p>
        </div>
      </div>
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
