import { useEffect } from 'react';
import { nextTask } from './motion';
import { loadPictures, type Pictures } from './pictures';

/**
 * Runs `setup` once the pictures are ready, and what it returns when the component goes away.
 * `setup` must not depend on props or state: it is only read when the component appears.
 */
export function usePictures(setup: (pictures: Pictures) => (() => void) | void) {
  useEffect(() => {
    let gone = false;
    let cleanup: (() => void) | void;
    loadPictures()
      // One task for each component, so that the page stays responsive.
      .then(async (pictures) => {
        await nextTask();
        if (!gone) cleanup = setup(pictures);
      });
    return () => {
      gone = true;
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
