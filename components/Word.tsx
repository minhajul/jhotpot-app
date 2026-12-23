'use client';

import { useEffect, useRef } from 'react';
import { clamp, ease, follow, isCalm } from '@/lib/motion';
import { WORD } from '@/lib/word';

/** The name in Bengali, in two colours that move together as you scroll. */
export function Word() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const { update, stop } = follow({
      target() {
        if (isCalm()) return 0.35;
        const box = el.getBoundingClientRect();
        const seen = (innerHeight - box.top) / (box.height + innerHeight * 0.25);
        return 1 - ease(clamp(seen)) * 0.65;
      },
      render: (apart) => el.style.setProperty('--apart', `${apart}`),
    });
    addEventListener('resize', update);
    return () => {
      stop();
      removeEventListener('resize', update);
    };
  }, []);

  return (
    <svg className="word" viewBox="-200 -1920 6060 2100" role="img" aria-label="ঝটপট" ref={svg}>
      <defs>
        <path id="w" d={WORD} />
      </defs>
      <use className="a" href="#w" />
      <use className="b" href="#w" />
    </svg>
  );
}
