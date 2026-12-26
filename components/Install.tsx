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
        <p>
          Jhotpot needs a Mac with Apple silicon (M1 or later) and macOS 14 or later. There’s no
          version for Intel Macs.
        </p>
        <h3>Why macOS stops it</h3>
        <p>
          Jhotpot isn’t registered with Apple, which costs money every year. So Apple hasn’t checked
          it, and <a href={APPLE_GUIDE}>Apple advises against</a> opening such apps.
        </p>
        <p>
          Only go on if you trust Jhotpot. <a href={REPO}>Its source code</a> is public, and GitHub
          builds the download from it. If you’d rather not, <a href="#build">build it yourself</a>:
          macOS doesn’t stop an app that was built on your own Mac.
        </p>
      </div>
      <div>
        <ol>
          <li>
            Download <a href={DOWNLOAD}>Jhotpot.dmg</a> and open it.
          </li>
          <li>Drag Jhotpot to the Applications folder, and open it from there.</li>
          <li>
            macOS stops it the first time. Go to <strong>System Settings</strong>, then{' '}
            <strong>Privacy &amp; Security</strong>. Scroll down to <strong>Security</strong>, click{' '}
            <strong>Open Anyway</strong>, and confirm with your password.
            <figure>
              <div className="anyway" aria-hidden="true">
                <i />
                <i />
                <div>
                  <span>Jhotpot was stopped</span>
                  <b>Open Anyway</b>
                </div>
              </div>
              <figcaption>
                A simple drawing of the place to look for. The button is there for about an hour
                after you tried to open Jhotpot.
              </figcaption>
            </figure>
          </li>
          <li>
            Look for two overlapping squares in the menu bar; there’s no Dock icon. The settings
            open by themselves, to help you with the two permissions.
          </li>
        </ol>
        <p>
          <strong>To update,</strong> quit Jhotpot, download it again and replace the app. It
          doesn’t look for updates by itself. If you use <a href="#homebrew">Homebrew</a>, that can
          install and update it instead.
        </p>
      </div>
      <div className="way" id="homebrew">
        <div>
          <h3>With Homebrew</h3>
          <p>
            For people who already use <a href="https://brew.sh">Homebrew</a>. This is the same app
            as the download. The second line opens it.
          </p>
          <p>
            macOS only stops apps that are marked as downloads, and Homebrew doesn’t mark this one,
            so you shouldn’t see the warning. That doesn’t make it safer: Apple hasn’t checked this
            copy either, so only go on if you trust Jhotpot.
          </p>
        </div>
        <div>
          <Commands name="Homebrew commands">{BREW}</Commands>
          <p>
            <strong>To update,</strong> quit Jhotpot, run <code>brew upgrade jhotpot</code> and open
            it again. <strong>To remove it,</strong> quit it and run{' '}
            <code>brew uninstall jhotpot</code>. Homebrew keeps the app in its own folder, not in
            Applications.
          </p>
        </div>
      </div>
      <div className="way" id="build">
        <div>
          <h3>Or build it yourself</h3>
          <p>
            You need <a href="https://rustup.rs">Rust</a> and Apple’s Command Line Tools (
            <code>xcode-select --install</code>). To keep the app, move it to Applications.
          </p>
        </div>
        <Commands name="Build commands">{BUILD}</Commands>
      </div>
    </div>
  );
}
