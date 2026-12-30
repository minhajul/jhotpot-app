import type { Metadata } from 'next';
import { Colophon } from '@/components/Colophon';
import { Commands } from '@/components/Commands';
import { Header } from '@/components/Header';
import { Headline } from '@/components/Headline';
import { PRIVACY_UPDATED, REPO } from '@/lib/site';

const title = 'Privacy policy: Jhotpot';
const description = 'Jhotpot collects nothing and sends nothing. What you capture stays on your Mac.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/privacy' },
  openGraph: {
    title,
    description,
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
};

const updated = new Date(PRIVACY_UPDATED).toLocaleDateString('en-GB', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

const REMOVE = `tccutil reset ScreenCapture com.jhotpot.app
tccutil reset Accessibility com.jhotpot.app
defaults delete com.jhotpot.app`;

/** The app's part describes its source code. Check it there before you change a promise. */
export default function Privacy() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main className="policy hero wrap" id="main">
        <Headline one="What you capture" two="stays on your Mac." />
        <div className="pitch">
          <p className="lede">
            Jhotpot collects nothing and sends nothing. There are no accounts, no analytics, no ads,
            no crash reports and no update checks. It has no code that uses the network.
          </p>
          <p className="fine">
            Privacy policy
            <br />
            Last updated <time dateTime={PRIVACY_UPDATED}>{updated}</time>
          </p>
        </div>

        <section>
          <h2>What you allow it to do</h2>
          <div>
            <p>macOS asks you before Jhotpot gets either of these.</p>
            <ul>
              <li>
                <strong>Screen Recording</strong> is for the pictures you ask for, and nothing else.
                For an entire page, Jhotpot takes several and joins them on your Mac. It never
                records sound.
              </li>
              <li>
                <strong>Accessibility</strong> is for finding the part of a window that scrolls,
                scrolling it, and leaving out browser tabs if you turn that on. Jhotpot looks at
                what kind of parts a window has, where they are and how large. It doesn’t read their
                text, and it doesn’t watch what you type.
              </li>
            </ul>
            <p>
              Some browsers and other apps only describe their windows when asked. Jhotpot then turns
              on that app’s own setting for assistive apps, and turns it off again after about a
              minute. If you quit Jhotpot before that, the setting can stay on until you restart the
              other app.
            </p>
          </div>
        </section>

        <section>
          <h2>Your pictures</h2>
          <div>
            <p>
              A capture is only in memory until you save it, copy it or drag it somewhere. If you
              close the window without doing that, it’s gone. Jhotpot asks first if you have changed
              it, or if there are several. In Settings you can have every capture saved or copied
              right away instead.
            </p>
            <p>
              Saved pictures are ordinary PNG or PDF files, in the folder you pick or the one in
              Settings. A PNG says that
              Jhotpot made it. A PDF has the time and your version of macOS in it, which macOS adds.
              The suggested file name has the date and time. Jhotpot doesn’t add your name, or which
              app or web page you captured.
            </p>
            <p>
              Dragging a capture that isn’t saved into another app puts a temporary file on your
              Mac. Jhotpot removes old ones when it starts, or when you drag again later.
            </p>
            <p>
              The black box really removes what is under it from the picture you copy or save. If you
              saved the picture before, that older file still shows it. Jhotpot offers to move it to
              the Trash.
            </p>
          </div>
        </section>

        <section>
          <h2>What it remembers</h2>
          <div>
            <p>
              Jhotpot keeps your settings and shortcuts, and the names of up to 20 folders you saved
              to. They are in its preferences on your Mac, where macOS also keeps things like the
              size of the save window.
            </p>
            <p>
              The Captures window has no list or copies of your pictures. It looks for them each
              time, in those folders and with Spotlight. To tell its own pictures from others in a
              folder, it reads the first few kilobytes of the PNG files there.
            </p>
          </div>
        </section>

        <section>
          <h2>Text and the clipboard</h2>
          <div>
            <p>When you copy the text in a picture, macOS recognizes it, on your Mac.</p>
            <p>
              Jhotpot puts something on the clipboard when you copy, or after each capture if you
              chose that in Settings. It doesn’t look at what is there, unless you paste into a text
              you’re drawing.
            </p>
          </div>
        </section>

        <section>
          <h2>When something does leave your Mac</h2>
          <div>
            <p>That’s up to you and macOS, and outside Jhotpot’s control:</p>
            <ul>
              <li>
                A folder that syncs, such as iCloud Drive, sends the pictures you save there to that
                service.
              </li>
              <li>An app that you paste or drag a picture into gets that picture.</li>
              <li>
                Apple’s Universal Clipboard can pass on what you copy to your other Apple devices.
              </li>
              <li>
                If Jhotpot crashes, macOS can make its own report. Apple only gets it if you allowed
                that in System Settings.
              </li>
              <li>Links in Jhotpot open in your browser, and only when you click them.</li>
            </ul>
          </div>
        </section>

        <section>
          <h2>Removing everything</h2>
          <div>
            <p>
              Turn off <strong>Open at login</strong> in the settings if you use it, and quit
              Jhotpot. Then move it to the Trash, or run <code>brew uninstall jhotpot</code> if you
              installed it with Homebrew. To remove its permissions and settings too, run this in
              Terminal:
            </p>
            <Commands name="Commands that remove permissions and settings">{REMOVE}</Commands>
            <p>The pictures you saved stay until you delete them.</p>
          </div>
        </section>

        <section>
          <h2>This website</h2>
          <div>
            <p>
              This is about the site you’re reading, not the app. It has no trackers and no cookies,
              and it loads nothing from other sites. If you choose light or dark with the button at
              the top, your browser remembers that choice. It isn’t sent anywhere.
            </p>
            <p>
              The site is hosted by Vercel. Like any host, it sees the requests your browser makes,
              including your IP address and the kind of browser you use. Its{' '}
              <a href="https://vercel.com/legal/privacy-policy">privacy policy</a> says what it does
              with them.
            </p>
            <p>
              The download comes from GitHub, so GitHub sees that request in the same way. It has{' '}
              <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
                its own privacy statement
              </a>
              . Homebrew gets the app from there too. It also collects its own{' '}
              <a href="https://docs.brew.sh/Analytics">anonymous usage statistics</a>, which you can
              turn off. Jhotpot has nothing to do with those.
            </p>
          </div>
        </section>

        <section>
          <h2>Questions</h2>
          <div>
            <p>
              Ask them <a href={`${REPO}/issues`}>on GitHub</a>. Everyone can read what is written
              there, so leave out private things and pictures.
            </p>
            <p>
              You don’t have to take this page’s word for it: <a href={REPO}>the source code</a> is
              open. If something here changes, so does the date at the top.
            </p>
          </div>
        </section>
      </main>
      <footer className="wrap">
        <Colophon />
      </footer>
    </>
  );
}
