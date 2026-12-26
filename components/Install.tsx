import { DOWNLOAD, REPO } from '@/lib/site';
import { Commands } from './Commands';

const APPLE_GUIDE =
  'https://support.apple.com/guide/mac-help/open-a-mac-app-from-an-unknown-developer-mh40616/mac';

const BREW = `brew install minhajul/tap/jhotpot
jhotpot`;

const BUILD = `git clone ${REPO}.git
cd jhotpot
./build.sh
open dist/Jhotpot.app`;

/** How to install the download, and two other ways for people who use the Terminal. Keep it in line with its README. */
export function Install() {
  return (
    <div className="green" id="install">
      <div>
        <h2>How to install it</h2>
        <p>You need a Mac with Apple silicon (M1 or later) and macOS 14 or later.</p>
        <p>
          Apple hasn’t checked Jhotpot, because registering costs money every year, and{' '}
          <a href={APPLE_GUIDE}>advises against</a> opening such apps. So only install it if you
          trust it. <a href={REPO}>The source code</a> is public, and GitHub builds the download
          from it.
        </p>
      </div>
      <div>
        <ol>
          <li>
            Download <a href={DOWNLOAD}>Jhotpot.dmg</a> and open it.
          </li>
          <li>Drag Jhotpot to the Applications folder, and open it from there.</li>
          <li>
            macOS stops it the first time. Go to{' '}
            <strong>System Settings &gt; Privacy &amp; Security</strong>, scroll down to{' '}
            <strong>Security</strong>, click <strong>Open Anyway</strong>, and confirm with your
            password. The button is only there for about an hour.
            <figure>
              <div className="anyway" aria-hidden="true">
                <i />
                <i />
                <div>
                  <span>Jhotpot was stopped</span>
                  <b>Open Anyway</b>
                </div>
              </div>
              <figcaption>A simple drawing, not the real window.</figcaption>
            </figure>
          </li>
          <li>
            Look for two overlapping squares in the menu bar; there’s no Dock icon. The settings
            open to help you with the permissions.
          </li>
        </ol>
        <p>
          <strong>To update,</strong> quit Jhotpot, download it again and replace the app.
        </p>
      </div>
      <div className="way" id="homebrew">
        <div>
          <h3>With Homebrew</h3>
          <p>
            If you use <a href="https://brew.sh">Homebrew</a>: the same app, usually without the
            warning. Apple hasn’t checked this copy either. The second line opens it, from
            Homebrew’s own folder.
          </p>
        </div>
        <div>
          <Commands name="Homebrew commands">{BREW}</Commands>
          <p>
            <strong>To update,</strong> quit Jhotpot, run <code>brew upgrade jhotpot</code> and open it
            again.
          </p>
        </div>
      </div>
      <div className="way" id="build">
        <div>
          <h3>Or build it yourself</h3>
          <p>
            You need <a href="https://rustup.rs">Rust</a> and Apple’s Command Line Tools (
            <code>xcode-select --install</code>).
          </p>
        </div>
        <Commands name="Build commands">{BUILD}</Commands>
      </div>
    </div>
  );
}
