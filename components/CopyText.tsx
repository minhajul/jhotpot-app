'use client';

import { useRef } from 'react';
import { TIMETABLE } from '@/lib/captures';
import { useSeen } from '@/lib/useSeen';
import { CapturePicture } from './CapturePicture';
import { Keys } from './Keys';
import { Stack } from './Stack';
import { Toolbar } from './Toolbar';

export function CopyText() {
  const figure = useRef<HTMLDivElement>(null);
  const seen = useSeen(figure, 0.6);

  return (
    <section className="words wrap" aria-labelledby="words-title">
      <div>
        <h2 id="words-title">Copy the text out of a picture</h2>
        <p>
          Drag over the text you want, and paste it anywhere. A simple table keeps its rows, so it
          fits into a spreadsheet.{' '}
          <span className="keys">
            <Keys>Shift Cmd C</Keys>
          </span>{' '}
          copies all the text in the picture.
        </p>
        <p>
          macOS reads the text, on your Mac. Which languages it knows depends on your version of
          macOS, and Bangla isn’t one of them. The very first time can take a minute or two.
        </p>
      </div>
      <figure>
        <div
          className={seen ? 'reading seen' : 'reading'}
          role="img"
          aria-label="Illustration: a bus timetable is marked in a picture, and pasted into a spreadsheet with its rows and columns."
          ref={figure}
        >
          <div className="window" aria-hidden="true">
            <Toolbar size="720 × 560 px" tool="read" />
            <div className="inside">
              <Stack captures={['bus', 'umbrella', 'rain', 'teacup']} />
              <div className="page">
                <CapturePicture capture="bus" width={1200} ratio={720 / 560} />
                <div className="marked" />
                <span className="toast">Copied {TIMETABLE.length} lines</span>
              </div>
            </div>
          </div>
          <div className="window sheet-window" aria-hidden="true">
            <div className="bar">
              <i />
            </div>
            <table>
              <tbody>
                {TIMETABLE.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell) => (
                      <td key={cell}>
                        <span>{cell}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>An illustration, not a screenshot of the app.</figcaption>
      </figure>
    </section>
  );
}
