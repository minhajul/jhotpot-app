import { useEffect, type RefObject } from 'react';
import { nextTask } from './motion';
import { loadPictures, type Pictures } from './pictures';

/** How far ahead of the screen an illustration is made: one and a half screens. */
const AHEAD = '150% 0px';

/**
 * Runs `setup` once the element comes near the screen and the pictures are ready, and what it
 * returns when the component goes away. The element needs its final size before that. `setup` must
 * not depend on props or state: it is only read when the component appears.
 */
export function usePictures(
  ref: RefObject<Element | null>,
  setup: (pictures: Pictures) => (() => void) | void,
) {
  useEffect(() => {
    // The entire figure, because a part of it can be cut off or hidden, and would never come near.
    const el = ref.current!.closest('figure') ?? ref.current!;
    let gone = false;
    let cleanup: (() => void) | void;
    const start = async () => {
      stopWaiting();
      const pictures = await loadPictures();
      // One task for each component, so that the page stays responsive.
      await nextTask();
      if (!gone) cleanup = setup(pictures);
    };
    const observer = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && start(),
      { rootMargin: AHEAD },
    );
    const stopWaiting = () => {
      observer.disconnect();
      el.removeEventListener('focusin', start);
    };
    observer.observe(el);
    // The Tab key can go to its buttons from far away, before the page has scrolled there.
    el.addEventListener('focusin', start);
    return () => {
      gone = true;
      stopWaiting();
      cleanup?.();
    };
  }, []);
}
