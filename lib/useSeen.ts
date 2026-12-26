import { useEffect, useState, type RefObject } from 'react';

/** Whether an element has been in view, for illustrations that play once. */
export function useSeen(ref: RefObject<Element | null>, threshold = 0.5) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setSeen(true);
      },
      { threshold },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return seen;
}
