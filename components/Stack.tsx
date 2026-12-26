import type { ReactNode } from 'react';
import { CAPTURES, type Capture } from '@/lib/captures';
import { CapturePicture } from './CapturePicture';

/** A card as in the app: the top of the picture, and when it was saved. */
export function Card({ children, when, on }: { children: ReactNode; when: string; on?: boolean }) {
  return (
    <div className="card" data-on={on || undefined}>
      {children}
      <span>{when}</span>
    </div>
  );
}

/** The captures at the side of the app's window. `first` is a card on top of the others. */
export function Stack({ first, captures }: { first?: ReactNode; captures: Capture[] }) {
  return (
    <div className="stack">
      <div>
        {first}
        {captures.map((capture, i) => (
          <Card key={capture} when={CAPTURES[capture].when} on={!first && !i}>
            <CapturePicture capture={capture} />
          </Card>
        ))}
      </div>
    </div>
  );
}
