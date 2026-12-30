'use client';

import { useEffect, useState } from 'react';

/** How tall this page is, and how many screenshots that would take. */
export function PageLength() {
  const [size, setSize] = useState<{ height: string; shots: number }>();

  useEffect(() => {
    const measure = () => {
      const height = document.documentElement.scrollHeight;
      const shots = 1 + Math.ceil((height - innerHeight) / (innerHeight * 0.7));
      setSize({ height: height.toLocaleString('en'), shots });
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    addEventListener('resize', measure);
    return () => {
      sizes.disconnect();
      removeEventListener('resize', measure);
    };
  }, []);

  return (
    <p className="length" hidden={!size}>
      This page is {size?.height ?? '…'} pixels tall in your window. That’s about{' '}
      {size?.shots ?? '…'} ordinary screenshots, or one long one.
    </p>
  );
}
